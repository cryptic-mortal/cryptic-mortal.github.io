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
