import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderRoutes } from '../test/render';
import { ShellHeaderExtra } from './shell-header';
import { StudentShell } from './StudentShell';

const page = (
  <>
    <ShellHeaderExtra>
      <span>Kiểm tra Bài 1</span>
    </ShellHeaderExtra>
    <p>Nội dung trang</p>
  </>
);

describe('ShellHeaderExtra (V26-3)', () => {
  it('puts the page’s header content into the HV shell header, after the screen name', async () => {
    renderRoutes([{ element: <StudentShell />, children: [{ path: '*', element: page }] }], {
      route: '/hv/bai-thi/x',
      session: { role: 'HV' },
    });
    const header = await screen.findByRole('banner');
    expect(within(header).getByText('Kiểm tra Bài 1')).toBeInTheDocument();
    expect(within(screen.getByRole('main')).queryByText('Kiểm tra Bài 1')).toBeNull();
    expect(within(screen.getByRole('main')).getByText('Nội dung trang')).toBeInTheDocument();
  });

  it('renders the content in place when there is no HV shell', () => {
    renderRoutes([{ path: '*', element: page }], { route: '/x', session: { role: 'HV' } });
    expect(screen.getByText('Kiểm tra Bài 1')).toBeInTheDocument();
    expect(screen.queryByRole('banner')).toBeNull();
  });
});
