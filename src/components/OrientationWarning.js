import React, { useEffect, useState } from 'react';
import './OrientationWarning.css';
import { useLanguage } from '../i18n';

const OrientationWarning = ({ onComplete }) => {
  const { t } = useLanguage();
  const [isLandscape, setIsLandscape] = useState(false);

  useEffect(() => {
    const checkOrientation = () => {
      const isCurrentlyLandscape = window.innerWidth > window.innerHeight;
      setIsLandscape(isCurrentlyLandscape);
      
      // If in landscape, proceed immediately
      if (isCurrentlyLandscape) {
        onComplete();
      }
    };

    // Initial check
    checkOrientation();

    // Listen to orientation changes
    window.addEventListener('resize', checkOrientation);
    window.addEventListener('orientationchange', checkOrientation);

    return () => {
      window.removeEventListener('resize', checkOrientation);
      window.removeEventListener('orientationchange', checkOrientation);
    };
  }, [onComplete]);

  // Only show when in portrait (not landscape)
  if (isLandscape) {
    return null;
  }

  return (
    <div className="orientation-warning">
      <div className="phone-animation">
        <div className="phone-rotate">
          <div className="phone-body">
            <div className="phone-screen"></div>
          </div>
        </div>
      </div>
      
      <div className="message">
        {t('orientationWarning')}
      </div>
    </div>
  );
};

export default OrientationWarning;
