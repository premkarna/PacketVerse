/** Tests for Loader component. */
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import Loader from '../../src/components/Loader';

describe('Loader', () => {
  it('renders loading indicator', () => {
    render(<Loader />);
    const loaderElement = screen.getByRole('status');
    expect(loaderElement).toBeInTheDocument();
  });

  it('renders with default message', () => {
    render(<Loader />);
    expect(screen.getByText(/loading/i)).toBeInTheDocument();
  });

  it('renders with custom message', () => {
    render(<Loader message="Loading network data..." />);
    expect(screen.getByText('Loading network data...')).toBeInTheDocument();
  });

  it('renders with full screen prop', () => {
    const { container } = render(<Loader fullScreen />);
    expect(container.firstChild).toHaveClass('min-h-screen');
  });
});
