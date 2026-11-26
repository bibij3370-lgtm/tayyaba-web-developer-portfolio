import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let readable = error.message || 'An unexpected error occurred.';
    try {
      const parsed = JSON.parse(readable);
      if (parsed && typeof parsed.error === 'string') {
        readable = parsed.error;
      }
    } catch {
      // Plain error message
    }
    return { hasError: true, message: readable };
  }

  override componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Application ErrorBoundary:', error, info.componentStack);
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F5F0E8] text-[#262921] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#FBF8F3] border border-[#282B23]/15 p-8 text-center shadow-sm">
            <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-[#6B705F]">
              Application Notice
            </p>
            <h1 className="mt-2 font-serif-display text-3xl text-[#262921]">
              Something went wrong
            </h1>
            <p className="mt-3 text-sm text-[#585C50] leading-relaxed">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 px-6 py-2.5 bg-[#4E5344] text-[#F5F0E8] text-xs font-medium tracking-[0.14em] uppercase hover:bg-[#3B3F33] transition-colors cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
