import { Component, type ErrorInfo, type ReactNode } from 'react';

interface State {
  error: Error | null;
}

/**
 * Last-resort safety net: if rendering crashes, show a friendly message with
 * the phone number instead of a blank page. Also recovers from failed lazy
 * chunk loads after a new deploy by offering a reload.
 */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Hook a logging service in here (e.g. Sentry) when one is chosen.
    console.error('Render error', error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: '2rem', background: '#0d1626', color: '#fff', textAlign: 'center' }}>
        <div style={{ maxWidth: 480 }}>
          <h1 style={{ fontSize: '2rem', marginBottom: '1rem' }}>Sorry — something went wrong.</h1>
          <p style={{ color: '#a9b3c6', marginBottom: '1.5rem' }}>
            Please reload the page. If it keeps happening, call us on <a href="tel:+447538243251" style={{ color: '#e4b858' }}>+44 (0)7538 243251</a>.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{ minHeight: 48, padding: '0 1.5rem', borderRadius: 6, border: 0, background: '#d4a23a', color: '#070d18', fontWeight: 800 }}
          >
            Reload page
          </button>
        </div>
      </div>
    );
  }
}
