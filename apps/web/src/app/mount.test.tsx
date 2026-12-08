import { describe, expect, it, vi } from 'vitest';

const render = vi.fn();
const createRoot = vi.fn((_el: Element) => ({ render }));
vi.mock('react-dom/client', () => ({ createRoot: (el: Element) => createRoot(el) }));
vi.mock('../App', () => ({ App: () => null }));

/** The React tree is mounted in its own boot task, after the services started. */
describe('mountApp', () => {
  it('renders the app in strict mode into the given element', async () => {
    const { mountApp } = await import('./mount');
    const { App } = await import('../App');
    const { StrictMode } = await import('react');
    const el = document.createElement('div');
    mountApp(el);
    expect(createRoot).toHaveBeenCalledWith(el);
    const tree = render.mock.calls[0]?.[0] as {
      type: unknown;
      props: { children: { type: unknown } };
    };
    expect(tree.type).toBe(StrictMode);
    expect(tree.props.children.type).toBe(App);
  });
});
