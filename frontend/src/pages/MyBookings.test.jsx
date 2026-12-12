import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ToastProvider } from '../context/Toast';

const { apiMock } = vi.hoisted(() => ({ apiMock: vi.fn() }));
vi.mock('../api', () => ({ api: apiMock }));

import MyBookings from './MyBookings';

const futureDate = '2099-06-15T19:00:00.000Z';

const booking = (id, name, { status = 'confirmed', date = futureDate, deleted = false } = {}) => ({
  _id: id,
  tickets: 1,
  totalPrice: 500,
  status,
  createdAt: '2026-01-01T00:00:00.000Z',
  event: { name, venue: 'Arena One', category: 'concert', date, deleted },
});

describe('MyBookings cancellation availability', () => {
  beforeEach(() => {
    apiMock.mockReset();
  });

  it('shows Cancel only for confirmed bookings with an active event that has not started', async () => {
    apiMock.mockResolvedValue([
      booking('bookable', 'Bookable Gig'),
      booking('cancelled', 'Cancelled Gig', { status: 'cancelled' }),
      booking('started', 'Started Gig', { date: '2000-01-01T00:00:00.000Z' }),
      booking('deleted', 'Deleted Gig', { deleted: true }),
    ]);

    render(
      <MemoryRouter>
        <ToastProvider>
          <MyBookings />
        </ToastProvider>
      </MemoryRouter>
    );

    const bookableCard = await screen.findByText('Bookable Gig');
    expect(within(bookableCard.closest('article')).getByRole('button', { name: 'Cancel' })).toBeInTheDocument();

    for (const name of ['Cancelled Gig', 'Started Gig', 'Deleted Gig']) {
      const cardTitle = screen.getByText(name);
      expect(within(cardTitle.closest('article')).queryByRole('button', { name: 'Cancel' })).not.toBeInTheDocument();
    }
  });
});
