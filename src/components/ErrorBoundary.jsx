import React from 'react';
import { AlertOctagon, ArrowLeft, RefreshCw } from 'lucide-react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    // Error capturado de forma segura para evitar pantalla en blanco
  }

  handleRetry = () => {
    this.setState({ hasError: false });
    if (typeof this.props.onRetry === 'function') {
      this.props.onRetry();
    } else {
      window.location.reload();
    }
  };

  handleHome = () => {
    this.setState({ hasError: false });
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[100dvh] bg-[#FAFAFA] text-[#111111] flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-2xl bg-white border border-[#E5E5E5] p-6 text-center space-y-4">
            <AlertOctagon className="w-9 h-9 text-amber-600 mx-auto" />
            <h1 className="text-lg font-extrabold">Ocurrió un inconveniente al cargar</h1>
            <p className="text-sm text-[#525252]">
              No te preocupes, puedes reintentar o volver al inicio sin perder tus datos.
            </p>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={this.handleRetry}
                className="h-11 px-5 rounded-xl text-sm font-extrabold bg-[#111111] text-white inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Reintentar</span>
              </button>
              <button
                type="button"
                onClick={this.handleHome}
                className="h-11 px-5 rounded-xl text-sm font-bold bg-[#F5F5F5] border border-[#E5E5E5] text-[#111111] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Ir al inicio</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
