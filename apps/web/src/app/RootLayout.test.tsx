import { afterEach, describe, expect, it, vi } from 'vitest';
import { park, releaseParked, take } from '../lib/scene-keeper';
import { renderRoutes } from '../test/render';
import { RootLayout } from './RootLayout';

/** V26-99 P1-1 (ADR-0014): the root layout tells the scene keeper about every route, so a parked map is freed on leaving. */
describe('RootLayout and the scene keeper', () => {
  afterEach(() => {
    releaseParked();
    vi.unstubAllGlobals();
  });

  const routes = [
    {
      element: <RootLayout />,
      children: [
        { path: '/giai-tri/chua', element: <p>chùa</p> },
        { path: '/hv', element: <p>S01</p> },
      ],
    },
  ];

  it('keeps a parked value on a route its owner keeps', async () => {
    const value = { dispose: vi.fn() };
    park('map', value, { keep: (p) => p.startsWith('/giai-tri') });
    const { findByText } = renderRoutes(routes, { route: '/giai-tri/chua' });
    await findByText('chùa');
    expect(value.dispose).not.toHaveBeenCalled();
    expect(take('map')).toBe(value);
  });

  it('disposes a parked value once the route leaves', async () => {
    const value = { dispose: vi.fn() };
    park('map', value, { keep: (p) => p.startsWith('/giai-tri') });
    const { findByText } = renderRoutes(routes, { route: '/hv' });
    await findByText('S01');
    expect(value.dispose).toHaveBeenCalledTimes(1);
  });
});
