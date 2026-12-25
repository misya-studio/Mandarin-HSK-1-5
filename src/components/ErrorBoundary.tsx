import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'Terjadi gangguan tak terduga.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('App ErrorBoundary:', error, info);
  }

  handleReload = () => {
    window.location.reload();
  };

  handleResetLocal = () => {
    this.setState({ hasError: false, message: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F3F7FA] p-6">
          <div className="max-w-md w-full bg-white border border-[#FECDD3] rounded-2xl p-6 shadow-sm space-y-4 text-center">
            <div className="w-12 h-12 rounded-2xl bg-[#FFF1F2] text-[#BE123C] flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-lg font-bold text-[#0F172A]">Ada Gangguan Sementara</h1>
              <p className="text-sm text-[#475569]">
                Aplikasi mengalami kendala saat memuat data. Progres belajar Anda tetap aman di
                browser atau akun Gmail.
              </p>
            </div>
            {this.state.message && (
              <p className="text-xs font-mono text-[#64748B] bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3 text-left break-words max-h-28 overflow-auto">
                {this.state.message}
              </p>
            )}
            <div className="flex items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={this.handleResetLocal}
                className="px-4 py-2 text-xs font-semibold text-[#334155] bg-white border border-[#CBD5E1] rounded-xl hover:bg-[#F8FAFC]"
              >
                Coba Lagi
              </button>
              <button
                type="button"
                onClick={this.handleReload}
                className="btn-tactile inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-[#0D9488] border-b-[3px] border-[#0F766E] rounded-xl hover:bg-[#0F766E]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Muat Ulang
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
