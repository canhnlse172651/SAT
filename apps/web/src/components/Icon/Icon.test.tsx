import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Icon } from './Icon';
import { ICON_PATHS } from './icon-paths';

describe('Icon', () => {
  it('draws the prototype path, hidden from assistive technology', () => {
    const { container } = render(<Icon name="mail" size={16} />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveAttribute('width', '16');
    expect(container.querySelector('path')).toHaveAttribute('d', ICON_PATHS.mail);
  });

  it('has the curriculum icons of the prototype (002: grip, more, copy, up, down, archive, image, text)', () => {
    for (const name of [
      'grip',
      'more',
      'copy',
      'up',
      'down',
      'archive',
      'image',
      'text',
    ] as const) {
      const { container } = render(<Icon name={name} />);
      expect(container.querySelector('path')?.getAttribute('d')).toBe(ICON_PATHS[name]);
    }
  });

  it('has the step block icons of the prototype (004: file, video, audio, cards, pen, list, clock)', () => {
    for (const name of ['file', 'video', 'audio', 'cards', 'pen', 'list', 'clock'] as const) {
      const { container } = render(<Icon name={name} />);
      expect(container.querySelector('path')?.getAttribute('d')).toBe(ICON_PATHS[name]);
    }
  });

  it('[017:AC-17.1] has the cart icon of the HV header', () => {
    const { container } = render(<Icon name="cart" />);
    expect(container.querySelector('path')?.getAttribute('d')).toBe(ICON_PATHS.cart);
  });

  it('[020:AC-4.1] has the chat (speech bubble) icon of the round chat buttons', () => {
    const { container } = render(<Icon name="chat" />);
    expect(container.querySelector('path')?.getAttribute('d')).toBe(ICON_PATHS.chat);
    expect(ICON_PATHS.chat).toMatch(/^M/);
  });

  it('[019:AC-1.1] has the map icon of the HV tab "Giải trí"', () => {
    const { container } = render(<Icon name="map" />);
    expect(container.querySelector('path')?.getAttribute('d')).toBe(ICON_PATHS.map);
    expect(ICON_PATHS.map).toMatch(/^M/);
  });
});
