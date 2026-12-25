import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import type { IncomingMessage } from 'node:http'
import { fileURLToPath } from 'node:url'
import type { Plugin, Rollup } from 'vite'
import { article, findProjects, lists, shell } from './pages.ts'
import { filesOf, isLive, publish } from './publish.ts'
import { collections, problems, Store, toMeta, type Post } from './store.ts'

const at = (path: string) => fileURLToPath(new URL('../' + path, import.meta.url))
const store = new Store(at('content'))
const projects = () => findProjects(readFileSync(at('index.html'), 'utf8'))
const onSite = (posts: Post[]) => posts.filter((p) => p.meta.status !== 'draft')

const devHead = `<script type="module" src="/@vite/client"></script>
<link rel="stylesheet" href="/src/styles/site.css">
<link rel="stylesheet" href="/src/styles/post.css">
<script type="module" src="/src/post.ts"></script>`

async function readBody(req: IncomingMessage): Promise<Buffer> {
  const parts: Buffer[] = []
  let size = 0
  for await (const part of req) {
    size += part.length
    if (size > 20e6) throw new Error('That is over 20 MB.')
    parts.push(part)
  }
  return Buffer.concat(parts)
}

/** The editor can write files, so only pages served by this machine may call it. */
function isLocal(req: IncomingMessage) {
  const host = req.headers.host ?? ''
  if (!/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host)) return false
  return !req.headers.origin || req.headers.origin === `http://${host}`
}

function saveImage(name: string, data: Buffer) {
  const m = /^(.*)\.(png|jpe?g|gif|webp|avif|svg)$/i.exec(name)
  if (!m) throw new Error('Use a PNG, JPG, GIF, WebP, AVIF or SVG image.')
  const base = m[1].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'image'
  const ext = m[2].toLowerCase()
  mkdirSync(at('public/blog'), { recursive: true })
  let file = `${base}.${ext}`
  for (let n = 2; existsSync(at('public/blog/' + file)); n++) file = `${base}-${n}.${ext}`
  writeFileSync(at('public/blog/' + file), data)
  return { path: '/blog/' + file }
}

async function api(action: string, req: IncomingMessage, query: URLSearchParams): Promise<unknown> {
  if (action === 'list') {
    const posts = collections.flatMap((c) =>
      store.slugs(c).map((slug) => {
        try {
          const { meta } = store.read(c, slug)
          return { collection: c, slug, title: meta.title, status: meta.status, date: meta.date, tags: meta.tags }
        } catch (e) {
          return { collection: c, slug, title: slug, status: 'broken', date: '', tags: [], error: (e as Error).message }
        }
      }),
    )
    return { posts, projects: projects() }
  }
  if (action === 'post') {
    const post = store.read(query.get('collection') ?? '', query.get('slug') ?? '')
    return { ...post, live: await isLive(at(''), post.collection, post.slug) }
  }
  if (req.method !== 'POST') throw new Error('Unknown request.')
  const data = await readBody(req)
  if (action === 'image') return saveImage(query.get('name') ?? '', data)
  const input = JSON.parse(data.toString('utf8'))
  if (action === 'render') {
    const meta = toMeta(input.meta)
    return { html: await article({ ...input, meta }, projects(), '/'), problems: problems(meta) }
  }
  if (action === 'save') return store.save(input.collection, input.slug, input.meta, input.body, input.version)
  if (action === 'publish') {
    const { collection, slug } = input
    const live = await isLive(at(''), collection, slug)
    if (!store.has(collection, slug)) return publish(at(''), filesOf({ collection, slug, body: '' }), `Delete post: ${slug}`)
    const post = store.read(collection, slug)
    const verb = post.meta.status === 'draft' ? 'Take down' : live ? 'Update' : 'Publish'
    return publish(at(''), filesOf(post), `${verb} post: ${post.meta.title}`)
  }
  if (action === 'delete') return store.remove(input.collection, input.slug), {}
  throw new Error('Unknown request.')
}

/** Turns content/*.md into pages and lists, and serves the editor's file access while developing. */
export function blog(): Plugin {
  return {
    name: 'blog',
    config: () => ({ build: { rollupOptions: { input: { main: at('index.html'), post: at('src/post.ts') } } } }),

    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        if (ctx.path !== '/index.html') return
        return html.replace('<!-- posts -->', () => lists(onSite(store.list('writing')), onSite(store.list('cp')), findProjects(html)))
      },
    },

    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url ?? '/', 'http://localhost')
        const call = /^\/__blog\/(\w+)$/.exec(url.pathname)
        const page = /^\/(writing|cp)\/([a-z0-9-]+)(\/?)$/.exec(url.pathname)
        if (!call && !page) return next()
        const send = (status: number, type: string, body: string) => {
          res.statusCode = status
          res.setHeader('Content-Type', type + '; charset=utf-8')
          res.setHeader('Cache-Control', 'no-store')
          res.end(body)
        }
        try {
          if (call?.[1] === 'frame') {
            const empty = { collection: 'writing', slug: 'preview', meta: toMeta({ title: 'Preview' }), body: '', version: '' } as Post
            return send(200, 'text/html', shell(empty, '', '/', devHead))
          }
          if (call) {
            if (!isLocal(req)) return send(403, 'application/json', '{"error":"Only this computer can use the editor."}')
            return send(200, 'application/json', JSON.stringify(await api(call[1], req, url.searchParams)))
          }
          if (!page![3]) {
            res.statusCode = 302
            res.setHeader('Location', url.pathname + '/')
            return res.end()
          }
          if (!store.slugs(page![1] as Post['collection']).includes(page![2])) return next()
          const post = store.read(page![1], page![2])
          send(200, 'text/html', shell(post, await article(post, projects(), '../../'), '../../', devHead))
        } catch (e) {
          const { message } = e as Error
          if (call) send(400, 'application/json', JSON.stringify({ error: message }))
          else send(500, 'text/plain', message)
        }
      })
    },

    generateBundle: {
      order: 'post',
      async handler(_, bundle) {
        const chunks = Object.values(bundle).filter((f): f is Rollup.OutputChunk => f.type === 'chunk')
        const entry = chunks.find((c) => c.name === 'post' && c.isEntry)
        if (!entry) this.error('The post script is missing from the build.')
        // Shared chunks first, so post.css can build on site.css.
        const css = new Set<string>()
        const visit = (chunk: Rollup.OutputChunk, seen = new Set<string>()) => {
          if (seen.has(chunk.fileName)) return
          seen.add(chunk.fileName)
          for (const name of chunk.imports) if (bundle[name]?.type === 'chunk') visit(bundle[name] as Rollup.OutputChunk, seen)
          chunk.viteMetadata?.importedCss.forEach((f) => css.add(f))
        }
        visit(entry)
        const root = '../../'
        const head = [...css].map((f) => `<link rel="stylesheet" href="${root}${f}">`).join('\n') +
          `\n<script type="module" src="${root}${entry.fileName}"></script>`
        const names = projects()
        for (const post of collections.flatMap((c) => store.list(c))) {
          const wrong = problems(post.meta)
          if (post.meta.status !== 'draft' && wrong.length) this.error(`content/${post.collection}/${post.slug}.md: ${wrong.join(' ')}`)
          if (post.meta.status !== 'published') continue
          this.emitFile({
            type: 'asset',
            fileName: `${post.collection}/${post.slug}/index.html`,
            source: shell(post, await article(post, names, root), root, head),
          })
        }
      },
    },
  }
}
