import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { GradientButton } from '@/components/ui/GradientButton';

interface Props {
  children: React.ReactNode;
  resetKey?: string;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidUpdate(prevProps: Props) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg-canvas)] p-6 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-600">
            <AlertTriangle className="h-7 w-7" />
          </div>
          <h1 className="font-heading text-2xl font-extrabold text-[var(--text-primary)]">
            Something went wrong
          </h1>
          <p className="mt-2 max-w-md text-sm text-[var(--text-muted)]">
            An unexpected rendering error occurred. Reload to restore your workspace.
          </p>
          <GradientButton
            className="mt-5"
            onClick={() => window.location.reload()}
          >
            <RotateCcw className="h-4 w-4" />
            Reload Dashboard
          </GradientButton>
        </div>
      );
    }
    return this.props.children;
  }
}
