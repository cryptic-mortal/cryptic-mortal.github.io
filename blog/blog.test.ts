import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { article } from './pages.ts'
import { filesOf, isLive, publish } from './publish.ts'
import { renderMarkdown } from './render.ts'
import { problems, Store, toMeta } from './store.ts'

const temp = () => { const dir = mkdtempSync(join(tmpdir(), 'blog-')); return { dir, store: new Store(dir) } }

test('renders math, highlighted code, folds and site links', async () => {
  const html = await renderMarkdown('Cost $O(n \\log n)$ with `vector<int>` and vector<int>.\n\n$$\n\\begin{cases} 1 & x \\\\ 2 & y \\end{cases}\n$$\n\n::: hint Try <this>\nSort $a_i$.\n:::\n\n```cpp\nint main() {}\n```\n\n```nolang\nx < y\n```\n\n![d](/blog/a.png) [n](/#work/nashcore)', '../../')
  assert.equal(html.match(/class="katex"/g)?.length, 3)
  assert.doesNotMatch(html, /katex-error/)
  assert.match(html, /katex-display/)
  assert.match(html, /vector&lt;int&gt;\./)
  assert.match(html, /<summary>Try &lt;this&gt;<\/summary>/)
  assert.match(html, /--shiki-dark:/)
  assert.match(html, /x &#x3C; y|x &lt; y/)
  assert.match(html, /src="\.\.\/\.\.\/blog\/a\.png"/)
  assert.match(html, /href="\.\.\/\.\.\/#work\/nashcore"/)
})

test('LaTeX text commands work in sentences and in math', async () => {
  const plain = await renderMarkdown('Consider i\\textsuperscript{th} plan, \\textbf{big \\emph{$x_{1}$}}, `\\textbf{x}`, \\textbf{open', '')
  assert.match(plain, /Consider i<sup>th<\/sup> plan, <strong>big <em>.*katex.*<\/em><\/strong>/)
  assert.match(plain, /<code>\\textbf\{x\}<\/code>, \\textbf\{open/)
  for (let i = 0; i < 2; i++) {
    const math = await renderMarkdown('Consider $i\\textsuperscript{th}$ and $x\\textsubscript{max}$ plan', '')
    assert.doesNotMatch(math, /katex-error|cc0000/)
    assert.match(math, /<msup>/)
    assert.match(math, /<msub>/)
  }
})

test('fold names and custom titles', async () => {
  const html = await renderMarkdown('::: failed\n\nGreedy.\n\n:::\n\n::: failed Greedy by size\nx\n:::\n\n::: why this breaks\ny\n:::\n\nafter', '')
  assert.deepEqual([...html.matchAll(/<summary>(.*?)<\/summary>/g)].map((m) => m[1]), ['Failed attempt', 'Greedy by size', 'Why this breaks'])
  assert.match(html, /<\/details>\n<p>after<\/p>/)
})

test('links reach headings', async () => {
  const html = await renderMarkdown('### Attempt - 1\n\n[a](#Attempt---1) [b](#attempt-1) [c](#nope)\n\n## Main\n\n### Attempt 1', '')
  assert.deepEqual([...html.matchAll(/ id="(.*?)"/g)].map((m) => m[1]), ['attempt-1', 'main-2', 'attempt-1-2'])
  assert.deepEqual([...html.matchAll(/href="(.*?)"/g)].map((m) => m[1]), ['#attempt-1', '#attempt-1', '#nope'])
})

test('publishing pushes one post and nothing else', async () => {
  const top = mkdtempSync(join(tmpdir(), 'publish-'))
  const root = join(top, 'site')
  const git = (...args: string[]) => execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: 'pipe' }).trim()
  execFileSync('git', ['init', '-q', '--bare', '-b', 'main', join(top, 'remote')])
  mkdirSync(join(root, 'blog'), { recursive: true })
  mkdirSync(join(root, 'public/blog'), { recursive: true })
  git('init', '-q', '-b', 'main')
  for (const [k, v] of [['user.name', 'T'], ['user.email', 't@example.com'], ['commit.gpgsign', 'false']]) git('config', k, v)
  git('remote', 'add', 'origin', join(top, 'remote'))
  writeFileSync(join(root, 'code.ts'), '1')
  git('add', '.'); git('commit', '-qm', 'one'); git('push', '-q', 'origin', 'main')

  const store = new Store(join(root, 'content'))
  const meta = { title: 'A', status: 'published', date: '2026-01-02' }
  const post = store.save('cp', 'a', meta, '![](/blog/x.png#ink)', '')
  writeFileSync(join(root, 'public/blog/x.png'), 'x')
  writeFileSync(join(root, 'public/blog/unused.png'), 'x')
  await assert.rejects(publish(root, filesOf(post), 'm'), /blog code/)
  writeFileSync(join(root, 'blog/plugin.ts'), '1')
  git('add', 'blog'); git('commit', '-qm', 'two')
  git('push', '-q', 'origin', 'main')

  writeFileSync(join(root, 'code.ts'), '2')
  git('add', 'code.ts')
  assert.deepEqual(await publish(root, filesOf(post), 'Publish post: A'), { pushed: true })
  assert.equal(git('show', '--format=%s', '--name-only', 'origin/main'), 'Publish post: A\n\ncontent/cp/a.md\npublic/blog/x.png')
  assert.equal(git('diff', '--cached', '--name-only'), 'code.ts')
  assert.equal(await isLive(root, 'cp', 'a'), true)
  assert.deepEqual(await publish(root, filesOf(post), 'again'), { pushed: false })

  store.remove('cp', 'a')
  await publish(root, filesOf({ ...post, body: '' }), 'Delete post: a')
  assert.equal(await isLive(root, 'cp', 'a'), false)

  git('commit', '-qm', 'my own work')
  await assert.rejects(publish(root, filesOf(post), 'm'), /other commits/)
})

test('bad math shows an error instead of failing', async () => {
  assert.match(await renderMarkdown('$\\frac{1$', ''), /katex-error|#cc0000/)
})

test('tags are tidied and checks explain themselves', () => {
  assert.deepEqual(toMeta({ tags: 'DP, dp, #Binary Search,' }).tags, ['dp', 'binary-search'])
  assert.deepEqual(problems(toMeta({ title: 'x', status: 'published' })), ['Add a date before publishing.'])
  assert.equal(problems(toMeta({ title: 'x', date: '2026-02-31', problem: 'javascript:alert(1)', rating: 'hard' })).length, 3)
})

test('saving round-trips, keeps unknown details and never overwrites newer files', () => {
  const { dir, store } = temp()
  const meta = { title: 'A: "quoted" #1', status: 'draft', date: '2026-01-02', tags: 'dp', rating: '1900' }
  const first = store.save('cp', 'a', meta, 'Hi\n\n---\n\nthere', '')
  assert.equal(first.meta.title, meta.title)
  assert.equal(first.meta.date, '2026-01-02')
  assert.equal(first.body, 'Hi\n\n---\n\nthere\n')
  assert.throws(() => store.save('cp', 'a', meta, 'other', ''), /already exists/)

  const path = join(dir, 'cp/a.md')
  writeFileSync(path, readFileSync(path, 'utf8').replace('---\n', '---\nextra: kept\n'))
  assert.throws(() => store.save('cp', 'a', meta, 'other', first.version), /changed outside/)
  store.save('cp', 'a', meta, 'other', store.read('cp', 'a').version)
  assert.match(readFileSync(path, 'utf8'), /extra: kept/)

  store.remove('cp', 'a')
  assert.equal(store.slugs('cp').length, 0)
  assert.equal(readdirSync(join(dir, '.trash')).length, 1)
})

test('paths outside the content folder are refused', () => {
  const { store } = temp()
  assert.throws(() => store.read('cp', '../../package'), /URL name/)
  assert.throws(() => store.save('..', 'x', { title: 'x' }, '', ''), /Unknown kind/)
})

test('post details are escaped', async () => {
  const post = { collection: 'cp' as const, slug: 'x', meta: toMeta({ title: '<b>&', problem: 'javascript:x', tags: 'c++' }), body: '', version: '' }
  const html = await article(post, {}, '/')
  assert.match(html, /&lt;b&gt;&amp;/)
  assert.doesNotMatch(html, /javascript:/)
  assert.match(html, /tag\/c%2B%2B/)
})
