import React, { useState } from 'react';
import './HomeScreen.css';
import { useLanguage } from '../i18n';
// Ses efektleri
import exitSound from '../assets/giris cıkıs ses/cıkıs.mp3';
import enterSound from '../assets/giris cıkıs ses/giris.mp3';

const importAll = (r) => r.keys().map((k) => ({ key: k, src: r(k) }));

const loadPuzzleImages = () => {
  try {
    const ctx = require.context('../assets/puzzle', false, /\.(png|jpe?g|webp)$/i);
    const list = importAll(ctx)
      .map(({ key, src }) => ({
        name: key.replace('./', ''),
        src
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
    // puzzle1'i ilk sıraya al
    const idx = list.findIndex((i) => /puzzle1/i.test(i.name));
    if (idx > 0) {
      const [item] = list.splice(idx, 1);
      list.unshift(item);
    }
    return list;
  } catch (e) {
    return [];
  }
};

const PuzzleSelect = ({ onBack, onSelect, muted = false, volume = 0.7 }) => {
  const { t } = useLanguage();
  const images = loadPuzzleImages();
  const [hoveredIndex, setHoveredIndex] = useState(null);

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

  // Puzzle zorluk seviyesini hesapla
  const getDifficultyLevel = (imageName) => {
    const num = imageName.match(/\d+/);
    if (!num) return t('easy');
    const index = parseInt(num[0]);
    if (index <= 3) return t('easy');
    if (index <= 6) return t('medium');
    return t('hard');
  };

  const getDifficultyColor = (level) => {
    if (level === t('easy')) return '#4CAF50';
    if (level === t('medium')) return '#FF9800';
    if (level === t('hard')) return '#F44336';
    return '#9C27B0';
  };

  return (
    <div className="puzzle-select-container">
      <div className="puzzle-header">
        <div className="puzzle-title">
          <h1>🧩 {t('puzzleSelect')}</h1>
          <p>{t('choosePuzzle')}</p>
        </div>
        <button className="puzzle-close-btn" onClick={handleBack} title={t('back')}>
          <span>✕</span>
        </button>
      </div>
      
      <div className="puzzle-grid" role="list">
        {images.map((img, i) => {
          const difficulty = getDifficultyLevel(img.name);
          const isHovered = hoveredIndex === i;
          
          return (
            <div 
              key={img.name + i} 
              className={`puzzle-card ${isHovered ? 'hovered' : ''}`}
              onMouseEnter={() => setHoveredIndex(i)}
              onMouseLeave={() => setHoveredIndex(null)}
              onClick={() => {
                playEnterSound();
                onSelect && onSelect(img.src);
              }}
              role="listitem"
            >
              <div className="puzzle-card-inner">
                <div className="puzzle-image-container">
                  <img 
                    className="puzzle-image" 
                    src={img.src} 
                    alt={img.name} 
                    loading="lazy" 
                  />
                  <div className="puzzle-overlay">
                    <div className="puzzle-play-icon">▶</div>
                  </div>
                </div>
                
                <div className="puzzle-info">
                  <div className="puzzle-number">#{i + 1}</div>
                  <div 
                    className="puzzle-difficulty"
                    style={{ color: getDifficultyColor(difficulty) }}
                  >
                    {difficulty}
                  </div>
                </div>
                
                <div className="puzzle-glow"></div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default PuzzleSelect;


