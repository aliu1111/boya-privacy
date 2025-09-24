import React from 'react';
import './LoadingTransition.css';

const LoadingTransition = ({ isVisible, message = "Yükleniyor..." }) => {
  if (!isVisible) return null;

  return (
    <div className="loading-transition-overlay">
      {/* 🌈 Basit Arka Plan */}
      <div className="simple-background">
        <div className="color-splash splash-1"></div>
        <div className="color-splash splash-2"></div>
        <div className="color-splash splash-3"></div>
      </div>

      {/* 📝 Basit Mesaj */}
      <div className="simple-message">
        <div className="message-text">{message}</div>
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
