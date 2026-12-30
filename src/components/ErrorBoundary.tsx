import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    let displayMsg = error.message || 'An unexpected error occurred.';
    try {
      const parsed = JSON.parse(displayMsg);
      if (parsed && typeof parsed.error === 'string') {
        displayMsg = parsed.error;
      }
    } catch {
      // Keep raw error string
    }
    return { hasError: true, message: displayMsg };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught application error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FFFDF6] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#E6D9C5] rounded-2xl p-8 text-center">
            <h1 className="font-display text-3xl font-bold text-[#245B3A] mb-3">
              Something went wrong
            </h1>
            <p className="text-sm text-[#5C6B61] mb-6 leading-relaxed">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.hash = '#/';
                window.location.reload();
              }}
              className="px-6 py-2.5 bg-[#245B3A] text-[#FFFDF6] text-sm font-medium rounded-lg hover:bg-[#194229] transition-colors cursor-pointer"
            >
              Reload Storefront
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
