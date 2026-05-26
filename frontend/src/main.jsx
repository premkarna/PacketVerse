import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import App from './App';
import { StartupSplash } from './components/ui/LoadingExperience';
import './styles/globals.css';
import './styles/branding.css';

/**
 * PacketVerse Frontend — Entry Point
 * Mounts the React app with BrowserRouter for client-side routing.
 * Shows a startup splash animation on first load.
 */
function Root() {
  const [showSplash, setShowSplash] = useState(() => {
    // Only show splash on first visit
    return !localStorage.getItem('pv-splash-seen');
  });

  const handleSplashComplete = () => {
    localStorage.setItem('pv-splash-seen', 'true');
    setShowSplash(false);
  };

  return (
    <React.StrictMode>
      <AnimatePresence>
        {showSplash && (
          <StartupSplash onComplete={handleSplashComplete} />
        )}
      </AnimatePresence>
      {!showSplash && (
        <BrowserRouter>
          <App />
        </BrowserRouter>
      )}
    </React.StrictMode>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<Root />);
