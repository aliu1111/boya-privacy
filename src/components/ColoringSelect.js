import React from 'react';
import './ColoringScreen.css';
import { useLanguage } from '../i18n';
// Ses efektleri
import exitSound from '../assets/giris cıkıs ses/cıkıs.mp3';
import enterSound from '../assets/giris cıkıs ses/giris.mp3';

// Klasörden dinamik resim yükleyici (CRA/Webpack)
const importAllFrom = (r) => r.keys().map((key) => ({ key, src: r(key) }));
const imported = importAllFrom(require.context('../assets/boyama', false, /\.(png|jpe?g|webp)$/i));
const autoImages = imported.map(({ key, src }, index) => {
  const base = key.replace('./', '');
  const id = base.replace(/\.[^.]+$/g, '').replace(/\W+/g, '-');
  return { id: id || `img-${index}`, name: base, src };
});

const ColoringSelect = ({ onBack, onSelect, images, muted = false, volume = 0.7 }) => {
  const { t } = useLanguage();
  const list = images && images.length ? images : autoImages;
  
  // Çıkış sesi çalma fonksiyonu
  const playExitSound = () => {
    if (muted) return;
    const audio = new Audio(exitSound);
    audio.volume = Math.min(1, Math.max(0, volume));
    audio.play().catch(() => {}); // Hata durumunda sessiz geç
  };

  // Giriş sesi çalma fonksiyonu
  const playEnterSound = () => {
    if (muted) return;
    const audio = new Audio(enterSound);
    audio.volume = Math.min(1, Math.max(0, volume));
    audio.play().catch(() => {}); // Hata durumunda sessiz geç
  };

  // Geri butonu için ses efektli wrapper
  const handleBack = () => {
    playExitSound();
    onBack();
  };
  return (
    <div className="coloring-select">
      <button className="floating-close-btn" onClick={handleBack} title={t('back')}>✕</button>
      

      <div className="thumb-grid" role="list">
        {list.map((img) => (
          <button
            key={img.id}
            className="thumb-card"
            onClick={() => {
              playEnterSound();
              onSelect(img.src);
            }}
            role="listitem"
            aria-label={`${img.name || t('artwork')}`}
          >
            <div className="thumb-inner minimal" title={img.name}>
              <span className="pin-dot" />
              <img className="thumb-image" src={img.src} alt={img.name} loading="lazy" />
              <span className="corner-badge">↘</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default ColoringSelect;
