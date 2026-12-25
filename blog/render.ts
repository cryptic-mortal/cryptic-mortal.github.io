import MarkdownIt from 'markdown-it'
import container from 'markdown-it-container'
import katexPlugin from '@vscode/markdown-it-katex'
import { bundledLanguages, createHighlighter } from 'shiki'

const themes = { light: 'github-light-high-contrast', dark: 'github-dark-high-contrast' } as const
const highlighter = await createHighlighter({ themes: Object.values(themes), langs: [] })

export const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

// Raw HTML stays off, so `vector<int>` in a sentence is shown instead of swallowed.
const md = new MarkdownIt({ html: false, linkify: true })

md.renderer.rules.fence = (tokens, i) => {
  const { content, info } = tokens[i]
  const name = info.trim().split(/\s+/)[0].toLowerCase()
  const lang = highlighter.getLoadedLanguages().includes(name) ? name : 'text'
  const code = highlighter.codeToHtml(content.replace(/\n$/, ''), { lang, themes, defaultColor: false })
  return `<div class="code"><button class="copy" type="button">Copy</button>${code}</div>\n`
}

// The package is CommonJS, so the plugin can arrive wrapped in a default export.
const katex = (katexPlugin as any).default ?? katexPlugin
// KaTeX lacks these two, so they are built from what it has. A fresh copy each time, as KaTeX can add to it.
const macros = () => ({ '\\textsuperscript': '{}^{\\text{#1}}', '\\textsubscript': '{}_{\\text{#1}}' })
md.use(katex, { throwOnError: false, get macros() { return macros() } })

// LaTeX text commands in ordinary sentences, such as i\textsuperscript{th}.
const textCommands: Record<string, string> = {
  textsuperscript: 'sup', textsubscript: 'sub', textbf: 'strong', textit: 'em', emph: 'em', underline: 'u', texttt: 'code',
}
md.inline.ruler.before('escape', 'latex-text', (state, silent) => {
  const m = /^\\([a-z]+)\{/.exec(state.src.slice(state.pos, state.posMax))
  const tag = m && Object.hasOwn(textCommands, m[1]) ? textCommands[m[1]] : ''
  if (!m || !tag) return false
  const start = state.pos + m[0].length
  let end = start
  for (let depth = 1; end < state.posMax; end++) {
    if (state.src[end] === '\\') end++
    else if (state.src[end] === '{') depth++
    else if (state.src[end] === '}' && --depth === 0) break
  }
  if (end >= state.posMax) return false // no closing brace
  if (!silent) {
    const max = state.posMax
    state.push('latex_open', tag, 1)
    state.pos = start
    state.posMax = end
    state.md.inline.tokenize(state)
    state.push('latex_close', tag, -1)
    state.posMax = max
  }
  state.pos = end + 1
  return true
})

// ::: hint, ::: solution, ::: failed and ::: details, each with an optional title. Any other text is the title itself.
const foldNames: Record<string, string> = { hint: 'Hint', solution: 'Solution', failed: 'Failed attempt', details: 'Details' }
md.use(container, 'fold', {
  validate: (info: string) => info.trim() !== '',
  render(tokens: { info: string; nesting: number }[], i: number) {
    if (tokens[i].nesting !== 1) return '</div></details>\n'
    const info = tokens[i].info.trim()
    const [name] = info.split(/\s+/)
    const known = Object.hasOwn(foldNames, name.toLowerCase()) ? foldNames[name.toLowerCase()] : ''
    const title = known ? info.slice(name.length).trim() || known : info[0].toUpperCase() + info.slice(1)
    return `<details class="fold"><summary>${escapeHtml(title)}</summary><div>\n`
  },
})

md.renderer.rules.table_open = () => '<div class="table"><table>\n'
md.renderer.rules.table_close = () => '</table></div>\n'

// "/blog/x.png" means the top of the site, wherever the site is hosted.
const slug = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '')
md.core.ruler.push('site-links', (state) => {
  // Headings get ids. A link to one is matched loosely, so #Attempt---1 and #attempt-1 both find "Attempt - 1".
  const ids = new Set(['main', 'theme']) // used by the page itself
  state.tokens.forEach((token, i) => {
    if (token.type !== 'heading_open') return
    const base = slug((state.tokens[i + 1].children ?? []).map((t) => t.content).join('')) || 'section'
    let id = base
    for (let n = 2; ids.has(id); n++) id = `${base}-${n}`
    ids.add(id)
    token.attrSet('id', id)
  })
  for (const block of state.tokens)
    for (const token of block.children ?? [])
      for (const name of ['href', 'src']) {
        const value = String(token.attrGet(name) ?? '')
        if (name === 'href' && value[0] === '#') {
          let target = value.slice(1)
          try { target = decodeURIComponent(target) } catch { /* keep it as written */ }
          if (ids.has(slug(target))) token.attrSet('href', '#' + slug(target))
        }
        if (/^\/(?!\/)/.test(value)) token.attrSet(name, state.env.root + value.slice(1))
      }
})

/** `root` is the path from the page back to the top of the site, such as "../../". */
export async function renderMarkdown(source: string, root: string): Promise<string> {
  const env = { root }
  const names = md.parse(source, { ...env }).filter((t) => t.type === 'fence').map((t) => t.info.trim().split(/\s+/)[0].toLowerCase())
  for (const name of new Set(names)) if (name in bundledLanguages) await highlighter.loadLanguage(name as keyof typeof bundledLanguages)
  return md.render(source, env)
}
