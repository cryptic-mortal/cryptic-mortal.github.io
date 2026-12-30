import './styles/site.css'
import './styles/post.css'

const root = document.documentElement
const theme = document.getElementById('theme')!
const label = () => { theme.textContent = root.dataset.theme === 'light' ? 'Use dark theme' : 'Use light theme' }
theme.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light'
  try { localStorage.setItem('theme', root.dataset.theme) } catch { /* private window */ }
  label()
})
label()

document.addEventListener('click', async (e) => {
  const button = (e.target as Element).closest<HTMLButtonElement>('.copy')
  if (!button) return
  try {
    await navigator.clipboard.writeText(button.parentElement!.querySelector('pre')!.innerText)
    button.textContent = 'Copied'
  } catch {
    button.textContent = 'Copying is blocked'
  }
  setTimeout(() => { button.textContent = 'Copy' }, 1600)
})

// GoatCounter records the visit and gives back the count. The editor and dev server are left out.
const counter = 'https://cryptic-mortal.goatcounter.com'
async function showViews() {
  const script = document.createElement('script')
  script.async = true
  script.src = 'https://gc.zgo.at/count.js'
  script.dataset.goatcounter = counter + '/count'
  document.head.append(script)

  const path = new URL(document.querySelector<HTMLLinkElement>('link[rel=canonical]')!.href).pathname
  const res = await fetch(`${counter}/counter/${encodeURIComponent(path)}.json`)
  if (!res.ok) return // no views yet
  const { count } = await res.json()
  const views = document.createElement('span')
  views.textContent = `${count} ${count === '1' ? 'view' : 'views'}`
  document.querySelector('.post-meta')!.append(views)
}
if (import.meta.env.PROD) showViews().catch(() => { /* blocked or offline */ })
