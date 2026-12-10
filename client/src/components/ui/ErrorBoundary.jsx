import { Component } from 'react';

/**
 * Safety net: if something fails while rendering, show a friendly message with a
 * reload button instead of a blank screen. Also covers "old version" errors after a
 * deploy (a lazily loaded file that no longer exists): reloading fixes it.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error) {
    // After a deploy, old chunks disappear: reload once automatically.
    const msg = String(error?.message || '');
    if (/dynamically imported module|Loading chunk|Importing a module script failed/i.test(msg)) {
      try {
        if (!sessionStorage.getItem('cuncuna-reloaded')) {
          sessionStorage.setItem('cuncuna-reloaded', '1');
          window.location.reload();
        }
      } catch {
        /* ignore */
      }
    }
    console.error(error);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-cuncuna-cream px-6 text-center">
        <p className="text-4xl" aria-hidden="true">
          🎶
        </p>
        <h1 className="text-2xl font-bold">Algo no cargó bien</h1>
        <p className="max-w-sm text-cuncuna-gray-dark/80">Probá recargar la página. Si sigue pasando, avisanos por WhatsApp.</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded-full bg-cuncuna-pink px-6 py-3 font-semibold text-cuncuna-gray-dark shadow-bubble"
        >
          Recargar
        </button>
      </div>
    );
  }
}
