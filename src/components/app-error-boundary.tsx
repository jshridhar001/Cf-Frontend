import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { BRAND_LOGO_SRC } from '@/lib/brand';

type AppErrorBoundaryProps = {
  children: ReactNode;
};

type AppErrorBoundaryState = {
  error: Error | null;
};

export class AppErrorBoundary extends Component<AppErrorBoundaryProps, AppErrorBoundaryState> {
  state: AppErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): AppErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Unhandled application error', error, info.componentStack);
  }

  private handleRetry = () => {
    this.setState({ error: null });
  };

  render() {
    if (!this.state.error) {
      return this.props.children;
    }

    return (
      <div className="flex min-h-dvh w-full flex-col items-center justify-center bg-background px-4 py-8">
        <div className="flex w-full max-w-sm flex-col items-center gap-6 text-center">
          <img
            src={BRAND_LOGO_SRC}
            alt="Bhatti Agritech Contract Farming"
            className="size-16 shrink-0 rounded-md sm:size-20"
          />
          <div className="flex flex-col items-center gap-2">
            <h1 className="scroll-m-20 text-2xl font-semibold tracking-tight">
              Something went wrong
            </h1>
            <p className="text-sm text-muted-foreground">
              An unexpected error occurred. Try again, or reload the page.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button type="button" onClick={this.handleRetry}>
              Try again
            </Button>
            <Button type="button" variant="outline" onClick={() => window.location.assign('/')}>
              Reload
            </Button>
          </div>
        </div>
      </div>
    );
  }
}
