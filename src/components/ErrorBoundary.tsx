import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = { hasError: false, message: '' };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('LOvESFF ErrorBoundary:', error, info);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <main className="min-h-screen w-full flex items-center justify-center p-6 bg-[#FFF4F8] text-[#3B1E2B]">
          <div className="max-w-sm w-full rounded-3xl bg-white border border-pink-200 p-6 text-center shadow-lg flex flex-col gap-3">
            <h1 className="text-lg font-semibold text-pink-600">เกิดข้อผิดพลาดชั่วคราว</h1>
            <p className="text-xs text-[#7C5266] leading-relaxed">
              ไม่สามารถโหลดข้อมูลได้ในขณะนี้ กรุณาลองรีเฟรชหน้าเว็บใหม่อีกครั้งนะคะ
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="h-10 px-5 rounded-full bg-pink-500 text-white text-sm font-semibold cursor-pointer"
            >
              รีเฟรชหน้าเว็บ
            </button>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}
