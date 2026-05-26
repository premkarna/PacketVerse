/** Tests for ProductionLoader component. */
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import ProductionLoader from '../../src/components/ProductionLoader';

describe('ProductionLoader', () => {
  it('renders the loading screen', () => {
    render(<ProductionLoader />);
    expect(screen.getByText(/packetverse/i)).toBeInTheDocument();
  });

  it('shows loading progress', () => {
    render(<ProductionLoader />);
    // Should show a progress indicator
    const progressBar = document.querySelector('[role="progressbar"]');
    expect(progressBar).toBeTruthy();
  });

  it('renders with custom message', () => {
    render(<ProductionLoader message="Initializing network engine..." />);
    expect(screen.getByText(/initializing network engine/i)).toBeInTheDocument();
  });

  it('renders with progress percentage', () => {
    render(<ProductionLoader progress={45} />);
    expect(screen.getByText(/45/i)).toBeInTheDocument();
  });

  it('renders without crashing when no props provided', () => {
    const { container } = render(<ProductionLoader />);
    expect(container.firstChild).toBeTruthy();
  });
});
