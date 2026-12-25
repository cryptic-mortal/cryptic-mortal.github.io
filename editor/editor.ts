type Kind = 'writing' | 'cp'
type Fields = Record<'title' | 'summary' | 'status' | 'date' | 'tags' | 'slug' | 'project' | 'problem' | 'rating' | 'body', string>
interface Listed { collection: Kind; slug: string; title: string; status: string; date: string; tags: string[]; error?: string }
interface Post { collection: Kind; slug: string; meta: Omit<Fields, 'tags' | 'slug' | 'body'> & { tags: string[] }; body: string; version: string; live?: boolean }

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T
const form = $<HTMLFormElement>('form')
const frame = $<HTMLIFrameElement>('frame')
const field = (name: keyof Fields) => form.elements.namedItem(name) as HTMLInputElement
const body = form.elements.namedItem('body') as HTMLTextAreaElement
const names: (keyof Fields)[] = ['title', 'summary', 'status', 'date', 'tags', 'slug', 'project', 'problem', 'rating', 'body']

let posts: Listed[] = []
let kind: Kind = 'writing'
let version = '' // '' until the post is a file
let saved = '' // the fields as they are on disk
let slugTouched = false
let live = false // on the site now, as last pushed

async function call<T>(path: string, data?: unknown): Promise<T> {
  const init = data === undefined ? {} : { method: 'POST', body: data instanceof Blob ? data : JSON.stringify(data) }
  let res: Response
  try { res = await fetch('/__blog/' + path, init) } catch { throw new Error('The editor has stopped. Run npm run blog again; your text is kept in this browser.') }
  const out = await res.json()
  if (!res.ok) throw new Error(out.error)
  return out
}

const read = () => Object.fromEntries(names.map((n) => [n, field(n).value])) as Fields
const write = (f: Fields) => { for (const n of names) field(n).value = f[n] ?? '' }
const dirty = () => JSON.stringify(read()) !== saved
const state = (text: string) => { $('state').textContent = text }
const slugify = (s: string) => s.normalize('NFKD').toLowerCase().replace(/[’'\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const tagsNow = () => field('tags').value.split(',').map((t) => t.trim()).filter(Boolean)

/* Every keystroke is also kept in this browser until it is saved to a file. */
const backupKey = () => `blog:${kind}/${version ? field('slug').value : ''}`
function backup() {
  try {
    if (dirty()) localStorage.setItem(backupKey(), JSON.stringify(read()))
    else localStorage.removeItem(backupKey())
  } catch { /* storage is full or off */ }
}

/* Preview */
let timer = 0
let turn = 0
async function preview() {
  const mine = ++turn
  const { body: text, slug, ...meta } = read()
  try {
    const out = await call<{ html: string; problems: string[] }>('render', { collection: kind, slug, meta, body: text })
    if (mine !== turn) return
    const main = frame.contentDocument?.getElementById('main')
    if (main) {
      const open = [...main.querySelectorAll('details')].map((d) => d.open)
      main.innerHTML = out.html
      main.querySelectorAll('details').forEach((d, i) => { d.open = open[i] ?? false })
    }
    $('problems').hidden = !out.problems.length || (!version && !dirty())
    $('problems').textContent = out.problems.join(' ')
  } catch (e) { state((e as Error).message) }
}
function framed() {
  // Links to other pages would replace the preview, so only links to headings work in here.
  frame.contentDocument!.addEventListener('click', (e) => { if (/^[^#]/.test((e.target as Element).closest('a')?.getAttribute('href') ?? '')) e.preventDefault() })
  frame.contentDocument!.addEventListener('keydown', shortcut)
  preview()
}
frame.addEventListener('load', framed)
if (frame.contentDocument?.getElementById('main') && frame.contentDocument.readyState === 'complete') framed()

body.addEventListener('scroll', () => {
  const page = frame.contentDocument?.scrollingElement
  const range = body.scrollHeight - body.clientHeight
  if (page && range > 0) page.scrollTop = (body.scrollTop / range) * (page.scrollHeight - page.clientHeight)
})

/* The button publishes anything that is, or should be, on the site. Cmd+S only ever saves the file. */
const goesOut = () => live || field('status').value !== 'draft'
function label() {
  $('save').textContent = !goesOut() ? 'Save' : field('status').value === 'draft' ? 'Take down' : live ? 'Publish changes' : 'Publish'
}
function changed() {
  label()
  if (!version && !slugTouched) field('slug').value = slugify(field('title').value)
  backup()
  state(dirty() ? 'Not saved' : version ? 'Saved' : '')
  picks()
  clearTimeout(timer)
  timer = window.setTimeout(preview, 150)
}
form.addEventListener('input', (e) => {
  if (e.target === field('slug')) slugTouched = field('slug').value !== ''
  changed()
})

/* Tags already used, as one-click toggles */
function picks() {
  const now = tagsNow()
  const known = [...new Set(posts.flatMap((p) => p.tags))].sort()
  $('tag-picks').replaceChildren(...known.map((tag) => {
    const b = document.createElement('button')
    b.type = 'button'
    b.textContent = tag
    b.setAttribute('aria-pressed', String(now.includes(tag)))
    b.onclick = () => {
      field('tags').value = (now.includes(tag) ? now.filter((t) => t !== tag) : [...now, tag]).join(', ')
      changed()
    }
    return b
  }))
}

/* List of posts */
function drawList() {
  const q = $<HTMLInputElement>('search').value.trim().toLowerCase()
  const groups: [Kind, string][] = [['writing', 'Essays'], ['cp', 'Competitive programming']]
  $('list').replaceChildren(...groups.flatMap(([id, name]) => {
    const found = posts
      .filter((p) => p.collection === id && `${p.title} ${p.tags.join(' ')}`.toLowerCase().includes(q))
      .sort((a, b) => b.date.localeCompare(a.date))
    if (!found.length) return []
    const h = document.createElement('h2')
    h.textContent = name
    return [h, ...found.map((p) => {
      const b = document.createElement('button')
      b.type = 'button'
      b.textContent = p.title || p.slug
      const small = document.createElement('small')
      small.textContent = p.error ?? [p.status, p.date].filter(Boolean).join(', ')
      b.append(small)
      if (version && p.collection === kind && p.slug === field('slug').value) b.setAttribute('aria-current', 'true')
      b.onclick = () => { if (leave()) open(p.collection, p.slug) }
      return b
    })]
  }))
}
$('search').addEventListener('input', drawList)
async function refresh() {
  const out = await call<{ posts: Listed[]; projects: Record<string, string> }>('list')
  posts = out.posts
  const project = form.elements.namedItem('project') as HTMLSelectElement
  if (!project.options.length) project.append(new Option('None', ''), ...Object.entries(out.projects).map(([id, name]) => new Option(name, id)))
}

/* Opening */
const leave = () => !dirty() || confirm('This post has unsaved changes. They stay in this browser, and you can restore them when you come back. Leave it for now?')
function load(k: Kind, f: Fields, v: string, onSite = false) {
  live = onSite
  kind = k
  version = v
  slugTouched = false
  write(f)
  saved = JSON.stringify(read())
  field('slug').disabled = !!v // the name is the post's URL, so it stays put
  $('delete').hidden = !v
  form.querySelectorAll<HTMLElement>('[data-for]').forEach((el) => { el.hidden = el.dataset.for !== k })
  let old: string | null = null
  try { old = localStorage.getItem(backupKey()) } catch { /* storage is off */ }
  $('backup').hidden = !old || old === saved
  state(v ? 'Saved' : '')
  label()
  history.replaceState(null, '', v ? `#${k}/${f.slug}` : `#new/${k}`)
  picks()
  drawList()
  preview()
}
function blank(k: Kind) {
  const d = new Date()
  const today = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-')
  load(k, { title: '', summary: '', status: 'draft', date: today, tags: '', slug: '', project: '', problem: '', rating: '', body: '' }, '')
  field('title').focus()
}
const flat = (p: Post): Fields => ({ ...p.meta, tags: p.meta.tags.join(', '), slug: p.slug, body: p.body })
async function open(k: Kind, slug: string) {
  try {
    const p = await call<Post>(`post?collection=${k}&slug=${encodeURIComponent(slug)}`)
    load(k, flat(p), p.version, p.live)
  } catch (e) { state((e as Error).message) }
}
document.querySelectorAll<HTMLElement>('[data-new]').forEach((b) => { b.onclick = () => { if (leave()) blank(b.dataset.new as Kind) } })
$('restore').onclick = () => {
  const slug = field('slug').value
  const old = JSON.parse(localStorage.getItem(backupKey())!) as Fields
  write(version ? { ...old, slug } : old)
  slugTouched = !version && old.slug !== slugify(old.title)
  $('backup').hidden = true
  changed()
}
$('discard').onclick = () => { localStorage.removeItem(backupKey()); $('backup').hidden = true }

/* Saving */
let saving = false
async function save(publish = false) {
  if (saving) return
  saving = true
  const sent = read()
  const { body: text, slug, ...meta } = sent
  const key = backupKey()
  const k = kind
  try {
    const p = await call<Post>('save', { collection: k, slug, meta, body: text, version })
    localStorage.removeItem(key)
    version = p.version
    field('slug').disabled = true
    $('delete').hidden = false
    $('backup').hidden = true
    if (JSON.stringify(read()) === JSON.stringify(sent)) {
      // Show the tidied version, such as lowercased tags, without moving the cursor.
      field('tags').value = p.meta.tags.join(', ')
      saved = JSON.stringify(read())
    } else saved = JSON.stringify(sent) // typed while saving
    history.replaceState(null, '', `#${k}/${slug}`)
    await refresh()
    drawList()
    changed()
    if (!publish || !goesOut()) {
      if (!dirty()) state(goesOut() ? 'Saved on this laptop only' : `Saved to content/${k}/${slug}.md`)
      return
    }
    state('Publishing')
    try {
      const { pushed } = await call<{ pushed: boolean }>('publish', { collection: k, slug })
      live = p.meta.status !== 'draft'
      label()
      state(!pushed ? 'Already up to date on GitHub' : live ? 'Pushed. The site updates in about a minute' : 'Pushed. It leaves the site in about a minute')
    } catch (e) { state(`Saved, but not published. ${(e as Error).message}`) }
  } catch (e) { state((e as Error).message) } finally { saving = false }
}
form.addEventListener('submit', (e) => { e.preventDefault(); save(true) })
function shortcut(e: KeyboardEvent) { if ((e.metaKey || e.ctrlKey) && e.key === 's') { e.preventDefault(); save() } }
document.addEventListener('keydown', shortcut)
window.addEventListener('beforeunload', (e) => { if (dirty()) e.preventDefault() })
$('delete').onclick = async () => {
  if (!confirm(`Delete "${field('title').value}"? The file moves to content/.trash, so you can get it back.${live ? ' It also comes off the site.' : ''}`)) return
  try {
    await call('delete', { collection: kind, slug: field('slug').value })
    localStorage.removeItem(backupKey())
    const gone = { collection: kind, slug: field('slug').value }
    const wasLive = live
    await refresh()
    blank(kind)
    if (wasLive) {
      state('Taking it off the site')
      await call('publish', gone)
      state('Deleted. It leaves the site in about a minute')
    }
  } catch (e) { state((e as Error).message) }
}

/* Inserting. execCommand keeps undo working in a textarea. */
function insert(text: string) { body.focus(); document.execCommand('insertText', false, text) }
document.querySelectorAll<HTMLElement>('[data-insert]').forEach((b) => {
  b.onclick = () => {
    const [before, after] = b.dataset.insert!.split('|')
    const from = body.selectionStart
    const picked = body.value.slice(from, body.selectionEnd)
    insert(before + picked + after)
    body.setSelectionRange(from + before.length, from + before.length + picked.length)
  }
})
body.addEventListener('keydown', (e) => {
  // Tab indents. Press Escape first to move out of the box with Tab.
  if (e.key === 'Escape') body.blur()
  if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); insert('    ') }
})
/** Handwriting on a dark page: mostly dark edges with light strokes. Returns it on true black, or null for any other image. */
async function asInk(file: File): Promise<Blob | null> {
  if (file.type === 'image/svg+xml' || file.type === 'image/gif') return null
  const bitmap = await createImageBitmap(file).catch(() => null)
  if (!bitmap) return null
  const { width: w, height: h } = bitmap
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const draw = canvas.getContext('2d', { willReadFrequently: true })!
  draw.fillRect(0, 0, w, h) // see-through pages count as black
  draw.drawImage(bitmap, 0, 0)
  const image = draw.getImageData(0, 0, w, h)
  const px = image.data

  const edge: number[] = []
  for (let x = 0; x < w; x++) edge.push(x, (h - 1) * w + x)
  for (let y = 0; y < h; y++) edge.push(y * w, y * w + w - 1)
  const paper = [0, 1, 2].map((c) => edge.map((i) => px[i * 4 + c]).sort((a, b) => a - b)[edge.length >> 1])
  if (Math.max(...paper) > 60) return null
  const near = edge.filter((i) => paper.every((v, c) => Math.abs(px[i * 4 + c] - v) < 16)).length
  if (near < edge.length * 0.8) return null

  // Move the paper colour, plus a little noise, down to black.
  let strokes = false
  for (let i = 0; i < px.length; i += 4) {
    for (let c = 0; c < 3; c++) px[i + c] = ((px[i + c] - paper[c] - 6) * 255) / (249 - paper[c])
    if (Math.max(px[i], px[i + 1], px[i + 2]) > 120) strokes = true
  }
  if (!strokes) return null
  draw.putImageData(image, 0, 0)
  return new Promise((done) => canvas.toBlob(done, 'image/png'))
}

async function upload(file: File) {
  state('Adding image')
  try {
    const ink = await asInk(file)
    const name = ink ? file.name.replace(/(\.[^.]*)?$/, '.png') : file.name
    const saved = await call<{ path: string }>(`image?name=${encodeURIComponent(name)}`, ink ?? file)
    const path = saved.path + (ink ? '#ink' : '') // post.css blends #ink images into the page
    // A blank line first, so the image doesn't join the text or table above it.
    const before = body.value.slice(0, body.selectionStart)
    const gap = !before || before.endsWith('\n\n') ? '' : before.endsWith('\n') ? '\n' : '\n\n'
    insert(`${gap}![](${path})\n`)
  } catch (e) { state((e as Error).message) }
}
const images = (d: DataTransfer | null) => [...(d?.files ?? [])].filter((f) => f.type.startsWith('image/'))
for (const type of ['paste', 'drop'] as const)
  body.addEventListener(type, async (e) => {
    const found = images(e instanceof ClipboardEvent ? e.clipboardData : (e as DragEvent).dataTransfer)
    if (!found.length) return
    e.preventDefault()
    for (const f of found) await upload(f)
  })
$('image').onclick = () => $('file').click()
$('file').addEventListener('change', async () => {
  const input = $<HTMLInputElement>('file')
  const file = input.files?.[0]
  if (file) await upload(file)
  input.value = ''
})

/* Start where the address says, so a reload keeps the post open. */
const [a, b] = location.hash.slice(1).split('/')
refresh().then(async () => {
  if ((a === 'writing' || a === 'cp') && b) await open(a, b)
  if (!version) blank(a === 'new' && b === 'cp' ? 'cp' : 'writing')
}, (e) => state(e.message))
