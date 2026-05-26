/** Tests for Navbar component. */
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Navbar from '../../src/components/Navbar';

describe('Navbar', () => {
  const renderNavbar = () => {
    return render(
      <MemoryRouter>
        <Navbar />
      </MemoryRouter>
    );
  };

  it('renders the logo/title', () => {
    renderNavbar();
    const logoElement = screen.getByText(/packetverse/i);
    expect(logoElement).toBeInTheDocument();
  });

  it('renders navigation links', () => {
    renderNavbar();
    expect(screen.getByText(/home/i)).toBeInTheDocument();
    expect(screen.getByText(/analysis/i)).toBeInTheDocument();
    expect(screen.getByText(/learn/i)).toBeInTheDocument();
    expect(screen.getByText(/about/i)).toBeInTheDocument();
  });

  it('renders links for all major sections', () => {
    renderNavbar();
    const sections = ['Physical', 'Data Link', 'Network', 'Routing', 'Transport', 'Application'];
    for (const section of sections) {
      const link = screen.queryByText(new RegExp(section, 'i'));
      // Some sections may be in a dropdown or submenu
      expect(link).toBeTruthy();
    }
  });
});
