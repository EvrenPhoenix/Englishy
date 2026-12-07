import { Component, type ReactNode } from "react";
import { TriangleAlert } from "lucide-react";
import { translate } from "../i18n/provider";

/**
 * Catches render errors in a page so the rest of the app keeps working. A failed
 * chunk download (offline or after a new release) gets its own message.
 */
export class ErrorBoundary extends Component<
  { children: ReactNode },
  { error: Error | null }
> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  componentDidCatch(error: Error) {
    console.error("View error:", error.name);
  }
  render() {
    if (!this.state.error) return this.props.children;
    const chunkFailed =
      /Loading chunk|dynamically imported module|Failed to fetch/i.test(
        this.state.error.message,
      );
    return (
      <div className="mx-auto max-w-lg py-16 text-center" role="alert">
        <span
          className="mx-auto mb-4 grid size-12 place-items-center rounded-full bg-danger-soft text-danger"
          aria-hidden
        >
          <TriangleAlert className="size-6" />
        </span>
        <h1 className="text-xl font-semibold">{translate("error.title")}</h1>
        <p className="mt-2 text-muted">
          {translate(chunkFailed ? "error.chunk" : "error.body")}
        </p>
        <div className="mt-6 flex justify-center gap-2">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="h-11 rounded-xl bg-primary px-4 font-medium text-on-primary"
          >
            {translate("error.reload")}
          </button>
          <a
            href="/home"
            className="inline-flex h-11 items-center rounded-xl border border-border-strong px-4 font-medium"
          >
            {translate("error.home")}
          </a>
        </div>
      </div>
    );
  }
}
