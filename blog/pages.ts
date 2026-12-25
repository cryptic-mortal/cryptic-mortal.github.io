import { escapeHtml as esc, renderMarkdown } from './render.ts'
import type { Post } from './store.ts'

const site = 'https://cryptic-mortal.github.io/'
const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const longDate = (d: string) => `${Number(d.slice(8))} ${months[Number(d.slice(5, 7)) - 1]} ${d.slice(0, 4)}`

export type Projects = Record<string, string>
/** Project ids and names, read from the Work section of index.html. */
export const findProjects = (html: string): Projects =>
  Object.fromEntries([...html.matchAll(/id="work\/([\w-]+)"[\s\S]*?<h4>(.*?)<\/h4>/g)].map((m) => [m[1], m[2]]))

const tagLinks = (post: Post, root: string) =>
  post.meta.tags.length
    ? `<ul class="tags" aria-label="Tags">${post.meta.tags.map((t) => `<li><a href="${root}#writing/tag/${encodeURIComponent(t)}">${esc(t)}</a></li>`).join('')}</ul>`
    : ''
const from = (post: Post, projects: Projects, root: string) => {
  const { project } = post.meta
  return project ? `from <a href="${root}#work/${esc(project)}">${projects[project] ?? esc(project)}</a>` : ''
}
const join = (parts: string[]) => {
  const s = parts.filter(Boolean).join(', ')
  return s && s[0].toUpperCase() + s.slice(1)
}

/** The inside of <main> on a post's page. The editor's preview shows exactly this. */
export async function article(post: Post, projects: Projects, root: string): Promise<string> {
  const { meta } = post
  const details = join([
    meta.status === 'published' ? '' : meta.status,
    meta.date && `<time datetime="${esc(meta.date)}">${/^\d{4}-\d\d-\d\d$/.test(meta.date) ? longDate(meta.date) : esc(meta.date)}</time>`,
    meta.rating && `rated ${esc(meta.rating)}`,
    from(post, projects, root),
  ])
  const problem = /^https?:\/\//.test(meta.problem) ? `<a href="${esc(meta.problem)}">Open the problem</a>` : ''
  return `<article class="post">
  <header>
    <h1 class="title">${esc(meta.title || 'Untitled')}</h1>
    ${meta.summary ? `<p class="lead">${esc(meta.summary)}</p>` : ''}
    <p class="post-meta">${[details && `<span>${details}</span>`, problem].filter(Boolean).join(' ')}</p>
    ${tagLinks(post, root)}
  </header>
  <div class="post-body">
${await renderMarkdown(post.body, root)}
  </div>
</article>`
}

/** A whole post page. `head` carries the stylesheet and script tags, which differ between dev and build. */
export function shell(post: Post, content: string, root: string, head: string): string {
  const { meta } = post
  const title = esc(meta.title || 'Untitled')
  const about = esc(meta.summary || meta.title)
  return `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}, Manthan Bagade</title>
<meta name="description" content="${about}">
<meta name="color-scheme" content="dark light">
<link rel="icon" type="image/svg+xml" href="${root}favicon.svg">
<link rel="canonical" href="${site}${post.collection}/${post.slug}/">
<meta property="og:type" content="article">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${about}">
<meta property="og:url" content="${site}${post.collection}/${post.slug}/">
<script>
  document.documentElement.classList.add('js');
  try { if (localStorage.getItem('theme') === 'light') document.documentElement.dataset.theme = 'light'; } catch (e) {}
</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Familjen+Grotesk:wght@400..700&family=Literata:opsz,wght@7..72,400..600&display=swap" rel="stylesheet">
${head}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<div class="frame">
  <header class="side">
    <p class="name"><a href="${root}#about">Manthan Bagade</a></p>
    <nav class="nav" aria-label="Main">
      <ul>
        <li><a href="${root}#about">About</a></li>
        <li><a href="${root}#work">Work</a></li>
        <li><a href="${root}#resume">Resume</a></li>
        <li><a href="${root}#writing${post.collection === 'cp' ? '/cp' : ''}" aria-current="true">Writing</a></li>
        <li><a href="${root}#contact">Contact</a></li>
      </ul>
    </nav>
    <button class="theme needs-js" type="button" id="theme">Use light theme</button>
  </header>
  <div class="page">
    <main id="main" tabindex="-1">
${content}
    </main>
  </div>
</div>
</body>
</html>
`
}

const heading = (post: Post) => {
  const title = esc(post.meta.title)
  return `<h4>${post.meta.status === 'published' ? `<a href="./${post.collection}/${post.slug}/">${title}</a>` : title}</h4>`
}
const attrs = (post: Post) => `data-tags="${esc(post.meta.tags.join(' '))}"`

/** Both lists for the Writing section. Drafts never reach here. */
export function lists(writing: Post[], cp: Post[], projects: Projects): string {
  const row = (p: Post) => {
    const line = join([p.meta.status === 'upcoming' ? 'upcoming' : longDate(p.meta.date), from(p, projects, '')])
    return `<li ${attrs(p)}>${heading(p)}<div>${p.meta.summary ? `<p>${esc(p.meta.summary)}</p>` : ''}<p class="from">${line}</p>${tagLinks(p, '')}</div></li>`
  }
  const cpRow = (p: Post) =>
    `<li ${attrs(p)}>${heading(p)}${tagLinks(p, '') || '<span></span>'}<p class="from">${join([p.meta.rating && `rated ${esc(p.meta.rating)}`, p.meta.status === 'upcoming' ? 'upcoming' : longDate(p.meta.date)])}</p></li>`
  const panel = (id: string, name: string, cls: string, rows: string[], none: string) =>
    `<div class="panel" data-panel="${id}"><h3 class="sub">${name}</h3>${rows.length ? `<ul class="${cls}">${rows.join('\n')}</ul>` : `<p class="lead">${none}</p>`}</div>`
  return `<nav class="tabs needs-js" aria-label="Kinds of writing"><a href="#writing">Essays</a><a href="#writing/cp">Competitive programming</a></nav>
<p class="tagged" id="tagged" hidden>Tagged <strong></strong> <a href="#writing">Show everything</a></p>
${panel('writing', 'Essays', 'posts', writing.map(row), 'Nothing here yet.')}
${panel('cp', 'Competitive programming', 'posts cp-posts', cp.map(cpRow), 'No posts yet. The first one is on its way.')}`
}
