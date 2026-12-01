import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback(this.state.error);
      }
      return (
        <div className="flex items-center justify-center min-h-[200px] p-4">
          <div className="text-center">
            <p className="text-red-400 text-sm font-mono mb-2">⚠️ Modul zlyhal</p>
            <button
              onClick={() => this.setState({ hasError: false, error: null })}
              className="text-xs text-cyan-400 hover:text-cyan-300 underline"
            >
              Skúsiť znova
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}