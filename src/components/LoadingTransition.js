import React, { useEffect, useRef, useState } from 'react';
import './LoadingTransition.css';

import { useLanguage } from '../i18n';

const LoadingTransition = ({ isVisible, message }) => {
  const { t } = useLanguage();
  const displayMessage = message || t('loading');
  const [shouldRender, setShouldRender] = useState(isVisible);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const timeoutRef = useRef(null);

  useEffect(() => {
    if (isVisible) {
      // Göster: hemen render et ve varsa çıkış animasyonunu sıfırla
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      setIsFadingOut(false);
      setShouldRender(true);
    } else if (shouldRender) {
      // Gizle: önce fade-out, sonra DOM'dan kaldır
      setIsFadingOut(true);
      timeoutRef.current = setTimeout(() => {
        setShouldRender(false);
        setIsFadingOut(false);
      }, 350); // CSS fadeOut süresi ile aynı
    }

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [isVisible, shouldRender]);

  if (!shouldRender) return null;

  return (
    <div className={`loading-transition-overlay ${isFadingOut ? 'fade-out' : ''}`}>
      {/* 🌈 Basit Arka Plan */}
      <div className="simple-background">
        <div className="color-splash splash-1"></div>
        <div className="color-splash splash-2"></div>
        <div className="color-splash splash-3"></div>
      </div>

      {/* 📝 Basit Mesaj */}
      <div className="simple-message">
        <div className="message-text">{displayMessage}</div>
        <div className="loading-dots">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
    </div>
  );
};

export default LoadingTransition;
