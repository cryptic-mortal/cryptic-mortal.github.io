import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles/tokens.css'
import './styles/base.css'
import './styles/nav.css'
import './styles/about.css'
import './styles/resume.css'
import './styles/projects.css'
import './styles/blog.css'
import './styles/contact.css'
import './styles/footer.css'
import './styles/jump.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)

// The sections render after the browser has already looked for the #hash target.
if (location.hash) requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView())
