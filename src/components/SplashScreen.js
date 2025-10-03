import React, { useState, useEffect } from 'react';
import './SplashScreen.css';
import loadingImage from '../assets/loading ekranı/loadıng.png.jpg';
import { useLanguage } from '../i18n';

const SplashScreen = ({ onComplete }) => {
  const { t } = useLanguage();
  const [progress, setProgress] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [isMounted, setIsMounted] = useState(true);

  useEffect(() => {
    // Loading progress animasyonu
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          setIsCompleted(true);

          // Yumuşak geçiş için fade-out başlat
          setTimeout(() => {
            setIsFadingOut(true);
            // Fade-out başladıktan sonra loading ekranını başlat
            setTimeout(() => {
              onComplete();
              // Fade-out bitince tamamen kaldır
              setTimeout(() => {
                setIsMounted(false);
              }, 500); // Fade-out süresinin geri kalanı
            }, 200); // Fade-out başladıktan 200ms sonra
          }, 300); // %100'e ulaştıktan 300ms sonra

          return 100;
        }
        return prev + 1.5; // her 50ms'de %1.5 artış
      });
    }, 50);

    return () => clearInterval(progressInterval);
  }, [onComplete]);

  if (!isMounted) return null;

  return (
    <div className={`splash-screen ${isFadingOut ? 'fade-out' : ''}`}>
      {/* Büyük arka plan resmi */}
      <div className="splash-background-image">
        <img 
          src={loadingImage} 
          alt="Loading Background" 
          className="background-image"
          onError={(e) => {
            e.target.style.display = 'none';
          }}
        />
        <div className="image-overlay"></div>
      </div>

      {/* Sadece Loading bar */}
      <div className="splash-content">
        <div className={`loading-container ${isCompleted ? 'completed' : ''}`}>
          <div className="loading-bar-background">
            <div 
              className={`loading-bar-fill ${isCompleted ? 'completed' : ''}`}
              style={{ width: `${progress}%` }}
            ></div>
            <div className="loading-bar-shine"></div>
          </div>
          <div className="loading-text">
            {t('loadingProgress')} {Math.round(progress)}%
          </div>
        </div>
      </div>
    </div>
  );
};

export default SplashScreen;
