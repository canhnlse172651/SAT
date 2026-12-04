import { Component, type ErrorInfo, type ReactNode } from 'react';
import { LoadFailure } from '../features/pwa/LoadFailure';
import { ApiError } from '../lib/api-client';
import { isChunkLoadError } from '../lib/chunk-error';
import { NotFoundPage } from '../pages/NotFoundPage';

export function ErrorFallback({ error }: { error: unknown }) {
  // Another workspace's data and missing items look the same: A05.
  if (error instanceof ApiError && error.status === 404) return <NotFoundPage />;
  // 025: a screen whose code cannot be downloaded — no network (AC-5.6) or replaced by a new release (AC-7.3).
  if (isChunkLoadError(error)) return <LoadFailure />;
  const requestId = error instanceof ApiError ? error.requestId : undefined;
  return (
    <main role="alert" className="error-fallback">
      <h1>Đã xảy ra lỗi</h1>
      <p>Vui lòng thử lại. Nếu lỗi vẫn còn, hãy báo cho quản trị viên.</p>
      {requestId ? <p>Mã yêu cầu: {requestId}</p> : null}
      <button type="button" onClick={() => window.location.reload()}>
        Tải lại trang
      </button>
    </main>
  );
}

interface State {
  error: unknown;
  failed: boolean;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  override state: State = { error: null, failed: false };

  static getDerivedStateFromError(error: unknown): State {
    return { error, failed: true };
  }

  override componentDidCatch(error: unknown, info: ErrorInfo) {
    console.error('Unhandled UI error', error, info.componentStack);
  }

  override render() {
    return this.state.failed ? <ErrorFallback error={this.state.error} /> : this.props.children;
  }
}
