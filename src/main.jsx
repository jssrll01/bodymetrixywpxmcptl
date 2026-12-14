import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/inter'
import '@fontsource-variable/manrope'
import './styles/tokens.css'
import './styles/base.css'
import './styles/animations.css'
import './styles/components.css'
import './styles/components2.css'
import './styles/pages.css'
import App from './App'
import ErrorBoundary from './components/layout/ErrorBoundary'
import { StoreProvider } from './store/StoreContext'
import { ToastProvider } from './components/ui/Toast'
import { initPwa } from './pwa/pwa'

initPwa()

createRoot(document.getElementById('root')).render(
  <ErrorBoundary>
    <StoreProvider>
      <ToastProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </ToastProvider>
    </StoreProvider>
  </ErrorBoundary>
)
