import { Component, type ErrorInfo, type ReactNode } from 'react';

type State = { error: Error | null };

/**
 * Last line of defence: if anything throws while rendering, show a calm recovery
 * screen instead of a blank page, and let the user save their data before resetting.
 */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Cadence crashed', error, info.componentStack);
  }

  private download = () => {
    const raw = localStorage.getItem('cadence') ?? '{}';
    const url = URL.createObjectURL(new Blob([raw], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cadence-raw-data.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  private reset = () => {
    if (!window.confirm('Delete all Cadence data in this browser and start over?')) return;
    localStorage.removeItem('cadence');
    localStorage.removeItem('cadence-timer');
    window.location.hash = '#/';
    window.location.reload();
  };

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div role="alert" className="flex min-h-screen items-center justify-center p-6">
        <div className="glass w-full max-w-md rounded-card p-6 text-center">
          <h1 className="text-xl font-semibold">Something went wrong</h1>
          <p className="mt-2 text-sm text-muted">
            Cadence hit an unexpected error. Your data is still saved in this browser. Try
            reloading. If it keeps happening, download your data first, then reset.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              className="rounded-input bg-accent px-4 py-2 text-sm font-medium text-white"
              onClick={() => window.location.reload()}
            >
              Reload
            </button>
            <button
              type="button"
              className="rounded-input border border-border px-4 py-2 text-sm"
              onClick={this.download}
            >
              Download my data
            </button>
            <button
              type="button"
              className="rounded-input border border-danger/40 px-4 py-2 text-sm text-danger"
              onClick={this.reset}
            >
              Reset
            </button>
          </div>
        </div>
      </div>
    );
  }
}
