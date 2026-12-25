import { execFile } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { parsePost, type Post } from './store.ts'

const run = (root: string, ...args: string[]) =>
  new Promise<string>((done, fail) => {
    // Without a terminal, git must fail rather than wait for a password.
    execFile('git', args, { cwd: root, timeout: 60_000, env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } }, (error, out, err) =>
      error ? fail(new Error(err.trim() || error.message)) : done(out.trim()))
  })
const lines = (s: string) => s.split('\n').filter(Boolean)
const isPostFile = (path: string) => path.startsWith('content/') || path.startsWith('public/blog/')

/** Whether the pushed version of a post shows on the site, as published or upcoming. */
export async function isLive(root: string, collection: string, slug: string): Promise<boolean> {
  try {
    return parsePost(await run(root, 'show', `origin/main:content/${collection}/${slug}.md`)).meta.status !== 'draft'
  } catch {
    return false
  }
}

/** The post's file and the images it uses. */
export const filesOf = (post: Pick<Post, 'collection' | 'slug' | 'body'>) => [
  `content/${post.collection}/${post.slug}.md`,
  ...new Set([...post.body.matchAll(/\/blog\/([\w-][\w.-]*\.\w+)/g)].map((m) => `public/blog/${m[1]}`)),
]

/** Commits only these files, leaving anything else staged as it was, then pushes. Every check comes before the commit. */
export async function publish(root: string, files: string[], message: string): Promise<{ pushed: boolean }> {
  const git = (...args: string[]) => run(root, ...args)
  if ((await git('branch', '--show-current')) !== 'main') throw new Error('Switch to the main branch first.')
  try { await git('fetch', '--quiet', 'origin', 'main') } catch { throw new Error('GitHub could not be reached. Try again when you are online.') }
  try { await git('cat-file', '-e', 'origin/main:blog/plugin.ts') } catch { throw new Error('Commit and push the blog code once yourself first. Without it the site cannot show posts.') }
  if ((await git('rev-list', '--count', 'HEAD..origin/main')) !== '0') throw new Error('GitHub has newer commits. Run git pull, then publish again.')
  const waiting = lines(await git('log', '--format=', '--name-only', 'origin/main..HEAD'))
  if (waiting.some((f) => !isPostFile(f))) throw new Error('You have other commits that are not pushed. Push them yourself, then publish again.')

  const tracked = lines(await git('ls-files', '--', ...files))
  const known = files.filter((f) => tracked.includes(f) || existsSync(join(root, f)))
  if (known.length) {
    await git('add', '-A', '--', ...known)
    const changed = lines(await git('diff', '--cached', '--name-only', '--no-renames', 'HEAD', '--', ...known))
    if (changed.length) await git('commit', '--quiet', '--only', '-m', message, '--', ...changed)
  }
  if ((await git('rev-list', '--count', 'origin/main..HEAD')) === '0') return { pushed: false }
  try { await git('push', '--quiet', 'origin', 'main') } catch (e) { throw new Error(`It is committed, but the push failed: ${(e as Error).message}`) }
  return { pushed: true }
}
