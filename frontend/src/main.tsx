import { StrictMode, Component, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { ToastProvider } from './context/ToastContext.tsx'

class ErrorBoundary extends Component<{children: ReactNode}, {hasError: boolean, error: any}> {
  constructor(props: {children: ReactNode}) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: any) {
    return { hasError: true, error };
  }

  componentDidCatch(error: any, errorInfo: any) {
    console.error("ErrorBoundary caught an error", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '20px', color: 'white', background: '#1c1917', minHeight: '100vh', fontFamily: 'sans-serif' }}>
          <h1 style={{ color: '#ca8a04' }}>Cinema System Error</h1>
          <p>The app crashed. This might be due to a missing dependency or API error.</p>
          <pre style={{ background: '#0c0a09', padding: '10px', borderRadius: '5px', overflow: 'auto' }}>
            {this.state.error?.toString()}
          </pre>
          <button onClick={() => window.location.reload()} style={{ padding: '10px 20px', background: '#ca8a04', border: 'none', borderRadius: '5px', cursor: 'pointer', color: 'black', fontWeight: 'bold' }}>
            Reload System
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

console.log("Starting MoodFlick Frontend...");

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <ToastProvider>
        <App />
      </ToastProvider>
    </ErrorBoundary>
  </StrictMode>,
)
