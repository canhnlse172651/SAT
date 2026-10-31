import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Pagination } from './Pagination';

describe('Pagination', () => {
  it('is a labelled nav marking the current page', () => {
    render(<Pagination page={2} pageCount={5} onChange={() => {}} />);
    expect(screen.getByRole('navigation', { name: 'Phân trang' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Trang 2' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: 'Trang 3' })).not.toHaveAttribute('aria-current');
  });

  it('collapses distant pages into an ellipsis but keeps first and last', () => {
    render(<Pagination page={10} pageCount={20} onChange={() => {}} />);
    const names = screen.getAllByRole('button').map((b) => b.getAttribute('aria-label'));
    expect(names).toEqual([
      'Trang trước',
      'Trang 1',
      'Trang 9',
      'Trang 10',
      'Trang 11',
      'Trang 20',
      'Trang sau',
    ]);
  });

  it('goes to previous, next and a chosen page; disables the ends', async () => {
    const onChange = vi.fn();
    const { rerender } = render(<Pagination page={1} pageCount={3} onChange={onChange} />);
    expect(screen.getByRole('button', { name: 'Trang trước' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Trang sau' }));
    expect(onChange).toHaveBeenLastCalledWith(2);
    await userEvent.click(screen.getByRole('button', { name: 'Trang 3' }));
    expect(onChange).toHaveBeenLastCalledWith(3);
    rerender(<Pagination page={3} pageCount={3} onChange={onChange} />);
    expect(screen.getByRole('button', { name: 'Trang sau' })).toBeDisabled();
  });

  it('renders nothing for a single page', () => {
    const { container } = render(<Pagination page={1} pageCount={1} onChange={() => {}} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('does not move focus after a page change by default', async () => {
    function Plain() {
      const [page, setPage] = useState(1);
      return <Pagination page={page} pageCount={2} onChange={setPage} />;
    }
    render(<Plain />);
    screen.getByRole('button', { name: 'Trang sau' }).focus();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: 'Trang sau' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Trang 2' })).not.toHaveFocus();
  });

  describe('keyboard focus with keepFocus (003 NFR-6)', () => {
    function Harness({ count }: { count: number }) {
      const [page, setPage] = useState(1);
      return <Pagination page={page} pageCount={count} onChange={setPage} keepFocus />;
    }

    it('stays on "Trang sau" while it is still usable', async () => {
      render(<Harness count={3} />);
      screen.getByRole('button', { name: 'Trang sau' }).focus();
      await userEvent.keyboard('{Enter}');
      expect(screen.getByRole('button', { name: 'Trang 2' })).toHaveAttribute(
        'aria-current',
        'page',
      );
      expect(screen.getByRole('button', { name: 'Trang sau' })).toHaveFocus();
    });

    it('moves to the current page number when the used button becomes disabled', async () => {
      render(<Harness count={2} />);
      screen.getByRole('button', { name: 'Trang sau' }).focus();
      await userEvent.keyboard('{Enter}');
      expect(screen.getByRole('button', { name: 'Trang sau' })).toBeDisabled();
      expect(screen.getByRole('button', { name: 'Trang 2' })).toHaveFocus();
      await userEvent.keyboard('{Enter}');
      await userEvent.click(screen.getByRole('button', { name: 'Trang trước' }));
      expect(screen.getByRole('button', { name: 'Trang trước' })).toBeDisabled();
      expect(screen.getByRole('button', { name: 'Trang 1' })).toHaveFocus();
    });

    it('keeps focus inside the pager when the used page number disappears', async () => {
      render(<Harness count={20} />);
      await userEvent.click(screen.getByRole('button', { name: 'Trang 2' }));
      await userEvent.click(screen.getByRole('button', { name: 'Trang 3' }));
      await userEvent.click(screen.getByRole('button', { name: 'Trang 20' }));
      expect(screen.getByRole('button', { name: 'Trang 20' })).toHaveFocus();
      await userEvent.click(screen.getByRole('button', { name: 'Trang 1' }));
      expect(
        screen.getByRole('navigation', { name: 'Phân trang' }).contains(document.activeElement),
      ).toBe(true);
    });
  });
});
