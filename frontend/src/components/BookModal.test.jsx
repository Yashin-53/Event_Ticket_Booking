import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import BookModal from './BookModal';
import { ToastProvider } from '../context/Toast';

describe('BookModal ticket stepper', () => {
  it('does not allow tickets to exceed the seats available', async () => {
    const user = userEvent.setup();
    const event = {
      _id: 'event-1',
      name: 'Rock Night',
      venue: 'Arena One',
      date: '2099-06-15T19:00:00.000Z',
      price: 500,
      seatsAvailable: 2,
    };

    render(
      <ToastProvider>
        <BookModal event={event} onClose={vi.fn()} onBooked={vi.fn()} />
      </ToastProvider>
    );

    const moreTickets = screen.getByRole('button', { name: 'More tickets' });
    await user.click(moreTickets);
    expect(screen.getByText('2 × ₹500')).toBeInTheDocument();
    expect(moreTickets).toBeDisabled();

    await user.click(moreTickets);
    expect(screen.getByText('2 × ₹500')).toBeInTheDocument();
  });
});
