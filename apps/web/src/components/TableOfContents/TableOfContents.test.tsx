import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TableOfContents } from './TableOfContents';

const items = [
  { id: 'a', label: 'Chào hỏi' },
  { id: 'b', label: 'Số đếm', badge: 'Nháp' },
  { id: 'c', label: 'Gia đình' },
];

describe('TableOfContents', () => {
  it('[004:AC-14.10] is a "Mục lục" navigation listing "{x}. {name}" in order with a visible title', () => {
    render(<TableOfContents items={items} current="a" onSelect={() => {}} />);
    const nav = screen.getByRole('navigation', { name: 'Mục lục' });
    expect(within(nav).getByText('Mục lục')).toBeVisible();
    expect(
      within(nav)
        .getAllByRole('button')
        .map((b) => b.textContent),
    ).toEqual(['1. Chào hỏi', '2. Số đếmNháp', '3. Gia đình']);
  });

  it('[004:AC-14.13] marks exactly the current item for screen readers', () => {
    const { rerender } = render(<TableOfContents items={items} current="b" onSelect={() => {}} />);
    const current = () =>
      screen.getAllByRole('button').filter((b) => b.hasAttribute('aria-current'));
    expect(current()).toHaveLength(1);
    expect(current()[0]).toHaveAttribute('aria-current', 'location');
    expect(current()[0]).toHaveTextContent('2. Số đếm');
    rerender(<TableOfContents items={items} current={null} onSelect={() => {}} />);
    expect(current()).toHaveLength(0);
  });

  it('[004:AC-14.12] [004:NFR-7] selects an item by click or keyboard', async () => {
    const onSelect = vi.fn();
    render(<TableOfContents items={items} current="a" onSelect={onSelect} />);
    await userEvent.click(screen.getByRole('button', { name: '3. Gia đình' }));
    expect(onSelect).toHaveBeenLastCalledWith('c');
    await userEvent.tab({ shift: true });
    await userEvent.tab({ shift: true });
    expect(screen.getByRole('button', { name: '1. Chào hỏi' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(onSelect).toHaveBeenLastCalledWith('a');
  });

  it('[004:AC-7.6] shows a badge and can hide its title (a sheet already has one)', () => {
    render(<TableOfContents items={items} current={null} onSelect={() => {}} showTitle={false} />);
    expect(screen.getByText('Nháp')).toBeVisible();
    expect(screen.queryByText('Mục lục')).not.toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Mục lục' })).toBeInTheDocument();
  });
});
