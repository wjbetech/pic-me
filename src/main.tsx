import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/baloo-2'
import '@fontsource-variable/fredoka'
import '@fontsource-variable/nunito'
import './index.css'
import './components/home/home.css'
import './components/common/games.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
