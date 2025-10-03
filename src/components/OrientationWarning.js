import React, { useEffect, useState } from 'react';
import './OrientationWarning.css';

const OrientationWarning = ({ onComplete }) => {
  const [isPortrait, setIsPortrait] = useState(true);

  useEffect(() => {
    const checkOrientation = () => {
      const isCurrentlyPortrait = window.innerHeight > window.innerWidth;
      setIsPortrait(isCurrentlyPortrait);
      
      // Eğer yatay konuma geçtiyse hemen devam et
      if (!isCurrentlyPortrait) {
        onComplete();
      }
    };

    // İlk kontrol
    checkOrientation();

    // Orientation değişikliklerini dinle
    window.addEventListener('resize', checkOrientation);
    window.addEventListener('orientationchange', checkOrientation);

    // 3 saniye sonra her durumda geç (sadece uyarı amaçlı)
    const timer = setTimeout(() => {
      onComplete();
    }, 3000);

    return () => {
      window.removeEventListener('resize', checkOrientation);
      window.removeEventListener('orientationchange', checkOrientation);
      clearTimeout(timer);
    };
  }, [onComplete]);

  // Sadece dikey konumdayken göster
  if (!isPortrait) {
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
        Telefonu yatay çevirin
      </div>
    </div>
  );
};

export default OrientationWarning;
