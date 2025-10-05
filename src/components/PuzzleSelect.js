import React, { useState, useMemo } from 'react';
import './HomeScreen.css';
import { useLanguage } from '../i18n';
// Ses efektleri
import exitSound from '../assets/giris cıkıs ses/cıkıs.mp3';
import enterSound from '../assets/giris cıkıs ses/giris.mp3';

const importAll = (r) => r.keys().map((k) => ({ key: k, src: r(k) }));

// ⚡ Component dışında cache'lendi - sadece bir kez yüklenir
let cachedPuzzleImages = null;

const loadPuzzleImages = () => {
  // Cache varsa onu kullan, performans için
  if (cachedPuzzleImages) {
    return cachedPuzzleImages;
  }
  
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
    
    // Cache'e kaydet
    cachedPuzzleImages = list;
    return list;
  } catch (e) {
    return [];
  }
};

const PuzzleSelect = ({ onBack, onSelect, muted = false, volume = 0.7 }) => {
  const { t } = useLanguage();
  
  // ⚡ useMemo ile optimize edildi - sadece ilk render'da yüklenir
  const images = useMemo(() => loadPuzzleImages(), []);
  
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

  // ⚡ Zorluk seviyesi hesaplama - useMemo ile optimize edildi
  const puzzleData = useMemo(() => {
    return images.map((img, i) => {
      const num = img.name.match(/\d+/);
      const index = num ? parseInt(num[0]) : i + 1;
      let difficulty, color;
      
      if (index <= 3) {
        difficulty = t('easy');
        color = '#4CAF50';
      } else if (index <= 6) {
        difficulty = t('medium');
        color = '#FF9800';
      } else {
        difficulty = t('hard');
        color = '#F44336';
      }
      
      return {
        ...img,
        difficulty,
        color
      };
    });
  }, [images, t]);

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
        {puzzleData.map((puzzle, i) => {
          const isHovered = hoveredIndex === i;
          
          return (
            <div 
              key={puzzle.name + i} 
              className={`puzzle-card ${isHovered ? 'hovered' : ''}`}
              onMouseEnter={() => setHoveredIndex(i)}
              onMouseLeave={() => setHoveredIndex(null)}
              onClick={() => {
                playEnterSound();
                onSelect && onSelect(puzzle.src);
              }}
              role="listitem"
            >
              <div className="puzzle-card-inner">
                <div className="puzzle-image-container">
                  <img 
                    className="puzzle-image" 
                    src={puzzle.src} 
                    alt={puzzle.name} 
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="puzzle-overlay">
                    <div className="puzzle-play-icon">▶</div>
                  </div>
                </div>
                
                <div className="puzzle-info">
                  <div className="puzzle-number">#{i + 1}</div>
                  <div 
                    className="puzzle-difficulty"
                    style={{ color: puzzle.color }}
                  >
                    {puzzle.difficulty}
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


