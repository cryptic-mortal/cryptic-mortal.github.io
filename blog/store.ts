import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { parse, stringify } from 'yaml'

export const collections = ['writing', 'cp'] as const
export type Collection = (typeof collections)[number]
export const statuses = ['draft', 'upcoming', 'published'] as const

export interface Meta {
  title: string
  summary: string
  status: (typeof statuses)[number]
  date: string
  tags: string[]
  project: string
  problem: string
  rating: string
}
export interface Post { collection: Collection; slug: string; meta: Meta; body: string; version: string }

const slugPattern = /^[a-z0-9]+(-[a-z0-9]+)*$/
const text = (v: unknown) => (v == null ? '' : String(v).trim())
const hash = (s: string) => createHash('sha1').update(s).digest('hex')
export const normalTag = (s: string) => s.trim().replace(/^#/, '').toLowerCase().replace(/\s+/g, '-')

export function toMeta(raw: Record<string, unknown>): Meta {
  const tags = Array.isArray(raw.tags) ? raw.tags : text(raw.tags).split(',')
  return {
    title: text(raw.title),
    summary: text(raw.summary),
    status: (text(raw.status) || 'draft') as Meta['status'],
    date: text(raw.date),
    tags: [...new Set(tags.map((t) => normalTag(text(t))).filter(Boolean))],
    project: text(raw.project),
    problem: text(raw.problem),
    rating: text(raw.rating),
  }
}

/** What stops a post from going on the site, in words. Drafts only need a title. */
export function problems(meta: Meta): string[] {
  const out: string[] = []
  if (!meta.title) out.push('Add a title.')
  if (!statuses.includes(meta.status)) out.push(`Status must be one of ${statuses.join(', ')}.`)
  if (meta.problem && !/^https?:\/\/\S+$/.test(meta.problem)) out.push('The problem link must start with http:// or https://.')
  if (meta.rating && !/^\d+$/.test(meta.rating)) out.push('The rating must be a number.')
  const realDate = /^\d{4}-\d\d-\d\d$/.test(meta.date) && new Date(meta.date + 'T00:00:00Z').toJSON()?.startsWith(meta.date)
  if (meta.date && !realDate) out.push('The date must be a real day, like 2026-01-31.')
  if (meta.status === 'published' && !meta.date) out.push('Add a date before publishing.')
  return out
}

function split(file: string) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)([\s\S]*)$/.exec(file)
  if (!m) throw new Error('The file must start with its details between two --- lines.')
  return { raw: (parse(m[1]) ?? {}) as Record<string, unknown>, body: m[2].replace(/^\r?\n/, '') }
}

export function parsePost(file: string) {
  const { raw, body } = split(file)
  return { meta: toMeta(raw), body }
}

export class Store {
  private dir: string
  constructor(dir: string) { this.dir = dir }

  private path(collection: string, slug: string) {
    if (!collections.includes(collection as Collection)) throw new Error('Unknown kind of post.')
    if (!slugPattern.test(slug)) throw new Error('The URL name can only use lowercase letters, numbers and single hyphens.')
    return join(this.dir, collection, slug + '.md')
  }

  read(collection: string, slug: string): Post {
    const path = this.path(collection, slug)
    const file = readFileSync(path, 'utf8')
    try {
      return { collection: collection as Collection, slug, ...parsePost(file), version: hash(file) }
    } catch (e) {
      throw new Error(`${collection}/${slug}.md: ${(e as Error).message}`)
    }
  }

  has(collection: string, slug: string) { return existsSync(this.path(collection, slug)) }

  slugs(collection: Collection): string[] {
    const dir = join(this.dir, collection)
    return existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.md')).map((f) => f.slice(0, -3)) : []
  }

  /** Newest first, then upcoming posts, which have no date yet. */
  list(collection: Collection): Post[] {
    return this.slugs(collection)
      .map((slug) => this.read(collection, slug))
      .sort((a, b) => b.meta.date.localeCompare(a.meta.date) || a.slug.localeCompare(b.slug))
  }

  /** `version` is what the editor loaded, or '' for a new post. A mismatch means the file changed since. */
  save(collection: string, slug: string, rawMeta: Record<string, unknown>, body: string, version: string): Post {
    const path = this.path(collection, slug)
    const meta = toMeta(rawMeta)
    const wrong = problems(meta)
    if (wrong.length) throw new Error(wrong.join(' '))
    const old = existsSync(path) ? readFileSync(path, 'utf8') : ''
    if (old && !version) throw new Error('A post with this URL name already exists. Pick another.')
    if ((old ? hash(old) : '') !== version)
      throw new Error('This file changed outside the editor, so it was not overwritten. Copy your text, then reload the page.')

    // Keep any details the editor doesn't know about.
    const details: Record<string, unknown> = old ? split(old).raw : {}
    for (const [key, value] of Object.entries(meta)) {
      if (value.length) details[key] = key === 'rating' ? Number(value) : value
      else delete details[key]
    }
    mkdirSync(join(this.dir, collection), { recursive: true })
    writeFileSync(path + '.tmp', `---\n${stringify(details, { lineWidth: 0 })}---\n\n${body.replace(/\r\n/g, '\n').trimEnd()}\n`)
    renameSync(path + '.tmp', path)
    return this.read(collection, slug)
  }

  /** Moves the file to content/.trash, so a mistaken delete can be undone. */
  remove(collection: string, slug: string) {
    const path = this.path(collection, slug)
    const trash = join(this.dir, '.trash')
    mkdirSync(trash, { recursive: true })
    renameSync(path, join(trash, `${collection}-${slug}-${Date.now()}.md`))
  }
}
