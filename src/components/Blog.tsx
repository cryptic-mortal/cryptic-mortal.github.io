import type { CSSProperties } from 'react'
import { art } from '../art'
import { blog } from '../data/blog'

/** One cut-out letter: box in the 1440px design, tilt, paper, ink, typeface, edge colour. */
type Cut = [x: number, y: number, w: number, h: number, tilt: number, paper: string, ink: string, face: string, edge: string]
const K = '#0D0D0D', W = '#FFFFFF', P = '#FF2E88', Y = '#F5E400', R = '#D91E18'
const cuts: Cut[] = [
  [76, 41, 140, 148, -1.7, K, W, 'anton', P],
  [240, 39, 130, 158, -4.3, Y, K, 'fat', K],
  [382, 36, 114, 156, 4.3, W, K, 'type', K],
  [506, 39, 140, 148, 4.6, P, K, 'type', K],
  [658, 36, 122, 162, 4.4, R, W, 'sans', K],
  [85, 238, 62, 92, 4.1, W, K, 'anton', K],
  [158, 242, 66, 92, -6.4, K, Y, 'marker', K],
  [236, 246, 62, 96, 1.4, P, K, 'fat', K],
  [308, 248, 84, 100, 4.6, W, R, 'anton', K],
  [402, 248, 76, 100, 2.7, Y, K, 'sans', K],
  [479, 238, 76, 104, 4.7, K, W, 'anton', P],
  [566, 247, 72, 102, -2, R, W, 'tech', K],
  [722, 237, 64, 102, -4, K, Y, 'type', K],
  [800, 243, 72, 96, -2.4, P, K, 'fat', K],
  [882, 236, 76, 100, -0.7, W, R, 'anton', K],
  [962, 246, 74, 104, 1.3, Y, K, 'sans', K],
  [1042, 248, 56, 100, -3.3, K, W, 'tech', P],
  [1113, 232, 76, 96, -1.4, R, W, 'sans', K],
]

export default function Blog() {
  const words = blog.heading.split(' ')
  let n = 0
  return (
    <section id="blog" className="blog" aria-labelledby="blog-heading" style={{ backgroundImage: `url("${art('blog-wear')}")` }}>
      <div className="stage">
        <h2 id="blog-heading" className="cutout">
          <span className="visually-hidden">{blog.heading}</span>
          <span aria-hidden="true">
            {words.map((word) => (
              <span key={word} className="cut-word">
                {[...word].map((letter, i) => {
                  const [x, y, w, h, tilt, paper, ink, face, edge] = cuts[n++]
                  const style = { '--x': x, '--y': y, '--w': w, '--h': h, '--tilt': `${tilt}deg`, '--paper': paper, '--ink': ink, '--edge': edge }
                  return (
                    <span key={i} className={`cut face-${face}`} style={style as CSSProperties}>
                      {letter}
                    </span>
                  )
                })}
              </span>
            ))}
          </span>
        </h2>
        <p className="slip">{blog.intro}</p>
        <img className="underline" src={art('blog-underline')} alt="" />
        <ul className="flyers">
          {blog.posts.map((post) => (
            <li key={post.title}>
              <article className="flyer">
                <img src={art(post.picture)} alt="" width="374" height="170" loading="lazy" />
                <h3>{post.title}</h3>
                <p>{post.summary}</p>
                <p className="soon">{blog.upcoming}</p>
              </article>
            </li>
          ))}
        </ul>
      </div>
      <div className="toner" style={{ backgroundImage: `url("${art('blog-strip')}")` }} aria-hidden="true" />
    </section>
  )
}
