import { createRoot } from 'react-dom/client'
import '@fontsource/instrument-serif/latin-400.css'
import '@fontsource/instrument-serif/latin-400-italic.css'
import '@fontsource-variable/instrument-sans/wght.css'
import '@fontsource/kalam/latin-400.css'
import '@fontsource/mrs-saint-delafield/latin-400.css'
import './styles/index.css'
import App from './App'

createRoot(document.getElementById('root')!).render(<App />)
