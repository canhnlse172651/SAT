import { screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '../test/render';
import { ErrorFallback } from './ErrorBoundary';

const chunkError = () =>
  new TypeError(
    'Failed to fetch dynamically imported module: http://localhost/assets/RankPage-abc.js',
  );

function setOnline(value: boolean) {
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(value);
}

describe('ErrorFallback', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('shows the generic error for an ordinary failure', () => {
    renderWithProviders(<ErrorFallback error={new Error('boom')} />);
    expect(screen.getByRole('heading', { name: 'Đã xảy ra lỗi' })).toBeInTheDocument();
  });

  it('shows "Không có kết nối mạng" with "Thử lại" when a screen cannot load offline (025 AC-5.6)', async () => {
    setOnline(false);
    renderWithProviders(<ErrorFallback error={chunkError()} />);
    expect(
      await screen.findByRole('heading', { name: 'Không có kết nối mạng' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Kiểm tra Wi-Fi hoặc dữ liệu di động rồi thử lại.'),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Thử lại' })).toBeInTheDocument();
    expect(screen.queryByText('Đã xảy ra lỗi')).not.toBeInTheDocument();
  });

  it('treats an unreachable server like no network (025 AC-5.6)', async () => {
    setOnline(true);
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    renderWithProviders(<ErrorFallback error={chunkError()} />);
    expect(
      await screen.findByRole('heading', { name: 'Không có kết nối mạng' }),
    ).toBeInTheDocument();
  });
  it('offers "Tải lại" when the server answers but the old file is gone: a new release (025 AC-7.3)', async () => {
    setOnline(true);
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ status: 'ok' }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    );
    renderWithProviders(<ErrorFallback error={chunkError()} />);
    expect(
      await screen.findByRole('heading', { name: 'Đã có phiên bản mới của SAT.' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Tải lại' })).toBeInTheDocument();
    expect(screen.queryByText('Không có kết nối mạng')).not.toBeInTheDocument();
  });
});
