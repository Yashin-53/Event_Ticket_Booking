import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import EventCard from './EventCard';

const eventWith = (overrides = {}) => ({
  _id: 'event-1',
  name: 'Rock Night',
  venue: 'Arena One',
  category: 'concert',
  date: '2099-06-15T19:00:00.000Z',
  price: 500,
  seatsAvailable: 10,
  totalSeats: 10,
  ...overrides,
});

describe('EventCard booking availability', () => {
  it.each([
    ['Sold out', { seatsAvailable: 0 }],
    ['Event started', { date: '2000-01-01T00:00:00.000Z' }],
  ])('disables the %s button', (buttonLabel, overrides) => {
    const onBook = vi.fn();
    render(<EventCard event={eventWith(overrides)} onBook={onBook} />);

    const button = screen.getByRole('button', { name: buttonLabel });
    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(onBook).not.toHaveBeenCalled();
  });
});
