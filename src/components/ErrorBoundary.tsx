import { Component, type ReactNode } from "react";

const RELOADED = "reloadedForNewVersion";

// After an update, an open tab can ask for a page file that no longer exists. Reload once to get the new one.
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() { return { failed: true }; }

  componentDidCatch(error: Error) {
    console.error(error);
    if (!/dynamically imported module|Importing a module|Failed to fetch/i.test(error.message)) return;
    try {
      if (Date.now() - Number(sessionStorage.getItem(RELOADED) || 0) < 60000) return;
      sessionStorage.setItem(RELOADED, String(Date.now()));
      window.location.reload();
    } catch { /* storage is blocked: the button below still works */ }
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-center p-8">
        <h1 className="text-2xl font-bold">This page could not be shown</h1>
        <p className="text-muted-foreground">Please reload. If it keeps happening, tell the clinic.</p>
        <button onClick={() => window.location.reload()} className="bg-primary text-primary-foreground rounded-xl px-5 py-2.5 font-semibold">Reload</button>
      </div>
    );
  }
}
