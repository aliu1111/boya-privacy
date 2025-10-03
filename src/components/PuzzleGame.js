import React, { useEffect, useState, useMemo, useCallback } from 'react';
import './HomeScreen.css';
import LoadingTransition from './LoadingTransition';
import { useLanguage } from '../i18n';
import AdMobService from '../services/AdMobService';
// Ses efektleri
import exitSound from '../assets/giris cıkıs ses/cıkıs.mp3';
import enterSound from '../assets/giris cıkıs ses/giris.mp3';
import confettiSound from '../assets/konfeti/konfetises.wav';

function shuffle(array) {
  const a = array.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const getDefaultPuzzle = () => {
  try {
    const ctx = require.context('../assets/puzzle', false, /\.(png|jpe?g|webp)$/i);
    const keys = ctx.keys();
    const firstPuzzle = keys.find((k) => /puzzle1/i.test(k)) || keys[0];
    return firstPuzzle ? ctx(firstPuzzle) : '';
  } catch (e) {
    return '';
  }
};

const PuzzleGame = ({ onBack, imageSrc, onNextPuzzle, muted = false, volume = 0.7 }) => {
  const { t } = useLanguage();
  const [gridSize, setGridSize] = useState(2);
  const [order, setOrder] = useState([]);
  const [selected, setSelected] = useState(null);
  const [boardSize, setBoardSize] = useState(580);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [showConfetti, setShowConfetti] = useState(false);
  const [confettiParticles, setConfettiParticles] = useState([]);
  const [isLoadingNext, setIsLoadingNext] = useState(false);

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

  // Konfeti sesi çalma fonksiyonu
  const playConfettiSound = () => {
    if (muted) return;
    const audio = new Audio(confettiSound);
    audio.volume = Math.min(1, Math.max(0, volume));
    audio.play().catch(() => {}); // Hata durumunda sessiz geç
  };

  // Konfeti parçacıkları oluşturma fonksiyonu - optimize edildi
  const createConfettiParticles = useCallback(() => {
    const particles = [];
    const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57', '#ff9ff3'];
    
    // Parçacık sayısını azalttık (50 -> 30)
    for (let i = 0; i < 30; i++) {
      particles.push({
        id: i,
        x: Math.random() * 100,
        y: -10,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.random() * 8 + 4,
        speedX: (Math.random() - 0.5) * 3,
        speedY: Math.random() * 2.5 + 1.5,
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 8
      });
    }
    return particles;
  }, []);

  // Konfeti efektini başlatma fonksiyonu - optimize edildi
  const triggerConfetti = useCallback(() => {
    playConfettiSound();
    const particles = createConfettiParticles();
    setConfettiParticles(particles);
    setShowConfetti(true);
    
    // 2.5 saniye sonra konfeti efektini temizle
    setTimeout(() => {
      setShowConfetti(false);
      setConfettiParticles([]);
    }, 2500);
    
    // Reklam gösterimini tamamen asenkron yap - UI'dan bağımsız
    // Konfeti bittikten SONRA ve kullanıcı next'e tıklarsa göster
    setTimeout(() => {
      // Sessizce reklam hazırla, gösterme
      if (Math.random() < 0.25) { // %25 ihtimal
        AdMobService.showInterstitialRandomly(1.0).catch(() => {});
      }
    }, 5000); // 5 saniye sonra
  }, [createConfettiParticles, playConfettiSound]);

  // Sonraki puzzle için loading animasyonu
  const handleNextPuzzle = useCallback(() => {
    if (!onNextPuzzle) return;
    
    playEnterSound();
    setIsLoadingNext(true);
    
    // Loading animasyonunu göster, sonra yeni puzzle'ı yükle
    setTimeout(() => {
      onNextPuzzle();
      // Yeni puzzle yüklendikten sonra loading'i kapat
      setTimeout(() => {
        setIsLoadingNext(false);
      }, 500);
    }, 1500); // 1.5 saniye loading göster
  }, [onNextPuzzle, playEnterSound]);

  // Geri butonu için ses efektli wrapper
  const handleBack = () => {
    playExitSound();
    onBack();
  };
  const [isInteracting, setIsInteracting] = useState(false);

  const src = imageSrc || getDefaultPuzzle();
  const tileSize = useMemo(() => boardSize / gridSize, [boardSize, gridSize]);

  const resetShuffled = (gs) => {
    const total = gs * gs;
    const seed = Array.from({ length: total }, (_, i) => i);
    let shuffled = shuffle(seed);
    // Avoid solved state on start
    let guard = 0;
    while (shuffled.every((v, i) => v === i) && guard < 5) {
      shuffled = shuffle(seed);
      guard++;
    }
    setOrder(shuffled);
    setSelected(null);
    setTimeElapsed(0); // Reset timer when shuffling
    setIsInteracting(false);
  };

  useEffect(() => {
    resetShuffled(gridSize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, gridSize]);

  const isSolved = useMemo(() => 
    order.length && order.every((v, i) => v === i), 
    [order]
  );

  // Konfeti efekti - puzzle tamamlandığında
  useEffect(() => {
    if (isSolved && order.length > 0) {
      // Hemen konfeti efektini başlat
      setTimeout(() => {
        triggerConfetti();
      }, 50);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSolved]);

  // Timer effect
  useEffect(() => {
    if (isSolved) return; // Don't run timer if puzzle is solved
    
    const timer = setInterval(() => {
      setTimeElapsed(prev => prev + 1);
    }, 1000);
    
    return () => clearInterval(timer);
  }, [isSolved]);

  useEffect(() => {
    const computeSize = () => {
      const headerReserve = 80; // back button row
      const sidebarReserve = 150; // slightly reduced for more width
      const availH = Math.max(360, window.innerHeight - headerReserve);
      const availW = Math.max(400, window.innerWidth - sidebarReserve); // slightly wider
      const size = Math.min(650, Math.min(availH, availW)); // slightly increased width
      setBoardSize(size);
    };
    computeSize();
    window.addEventListener('resize', computeSize);
    return () => window.removeEventListener('resize', computeSize);
  }, []);

  const handleSwap = useCallback((a, b) => {
    if (a === b || isInteracting || isSolved) return;
    setIsInteracting(true);
    setOrder((prev) => {
      const next = prev.slice();
      [next[a], next[b]] = [next[b], next[a]];
      return next;
    });
    // unlock shortly after the CSS transition ends
    window.clearTimeout(handleSwap._t);
    handleSwap._t = window.setTimeout(() => setIsInteracting(false), 420);
  }, [isInteracting, isSolved]);

  const handleTileClick = useCallback((idx) => {
    if (isSolved || isInteracting) return;
    if (selected === null) setSelected(idx);
    else if (selected === idx) setSelected(null);
    else {
      handleSwap(selected, idx);
      setSelected(null);
    }
  }, [isSolved, isInteracting, selected, handleSwap]);

  // Drag & drop fonksiyonları kaldırıldı - performans için

  // Format time as MM:SS
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="coloring-select">
      <div className="select-header" style={{ justifyContent: 'flex-start' }}>
        <button className="back-fab" onClick={handleBack} title={t('back')}>✕</button>
      </div>

      <div style={{ padding: 20, display: 'flex', flexDirection: 'row', alignItems: 'flex-start', gap: 30, overflow: 'hidden' }}>
        {/* Left Controls - Compact Modern */}
        <div className="puzzle-controls-panel" style={{ marginTop: '60px', marginLeft: '20px' }}>
          <button className="puzzle-shuffle-btn" onClick={() => resetShuffled(gridSize)}>
            <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/>
              <path d="M21 3v5h-5"/>
              <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/>
              <path d="M3 21v-5h5"/>
            </svg>
            <span className="btn-text">Karıştır</span>
          </button>
          
          <div className="difficulty-buttons">
            <button 
              className={`difficulty-btn ${gridSize === 2 ? 'active' : ''}`}
              onClick={() => setGridSize(2)} 
              disabled={gridSize === 2}
            >
              <svg className="difficulty-icon" viewBox="0 0 24 24" fill="currentColor">
                <rect x="3" y="3" width="8" height="8" rx="2"/>
                <rect x="13" y="3" width="8" height="8" rx="2"/>
                <rect x="3" y="13" width="8" height="8" rx="2"/>
                <rect x="13" y="13" width="8" height="8" rx="2"/>
              </svg>
              <div className="btn-labels">
                <span className="difficulty-number">2×2</span>
                <span className="difficulty-label">{t('easy')}</span>
              </div>
            </button>
            <button 
              className={`difficulty-btn ${gridSize === 3 ? 'active' : ''}`}
              onClick={() => setGridSize(3)} 
              disabled={gridSize === 3}
            >
              <svg className="difficulty-icon" viewBox="0 0 24 24" fill="currentColor">
                <rect x="2" y="2" width="6" height="6" rx="1"/>
                <rect x="9" y="2" width="6" height="6" rx="1"/>
                <rect x="16" y="2" width="6" height="6" rx="1"/>
                <rect x="2" y="9" width="6" height="6" rx="1"/>
                <rect x="9" y="9" width="6" height="6" rx="1"/>
                <rect x="16" y="9" width="6" height="6" rx="1"/>
                <rect x="2" y="16" width="6" height="6" rx="1"/>
                <rect x="9" y="16" width="6" height="6" rx="1"/>
                <rect x="16" y="16" width="6" height="6" rx="1"/>
              </svg>
              <div className="btn-labels">
                <span className="difficulty-number">3×3</span>
                <span className="difficulty-label">{t('medium')}</span>
              </div>
            </button>
            <button 
              className={`difficulty-btn ${gridSize === 4 ? 'active' : ''}`}
              onClick={() => setGridSize(4)} 
              disabled={gridSize === 4}
            >
              <svg className="difficulty-icon" viewBox="0 0 24 24" fill="currentColor">
                <rect x="2" y="2" width="4" height="4" rx="0.5"/>
                <rect x="7" y="2" width="4" height="4" rx="0.5"/>
                <rect x="12" y="2" width="4" height="4" rx="0.5"/>
                <rect x="17" y="2" width="4" height="4" rx="0.5"/>
                <rect x="2" y="7" width="4" height="4" rx="0.5"/>
                <rect x="7" y="7" width="4" height="4" rx="0.5"/>
                <rect x="12" y="7" width="4" height="4" rx="0.5"/>
                <rect x="17" y="7" width="4" height="4" rx="0.5"/>
                <rect x="2" y="12" width="4" height="4" rx="0.5"/>
                <rect x="7" y="12" width="4" height="4" rx="0.5"/>
                <rect x="12" y="12" width="4" height="4" rx="0.5"/>
                <rect x="17" y="12" width="4" height="4" rx="0.5"/>
                <rect x="2" y="17" width="4" height="4" rx="0.5"/>
                <rect x="7" y="17" width="4" height="4" rx="0.5"/>
                <rect x="12" y="17" width="4" height="4" rx="0.5"/>
                <rect x="17" y="17" width="4" height="4" rx="0.5"/>
              </svg>
              <div className="btn-labels">
                <span className="difficulty-number">4×4</span>
                <span className="difficulty-label">{t('hard')}</span>
              </div>
            </button>
          </div>
        </div>

        {/* Board */}
        <div style={{ position: 'relative', width: boardSize, height: boardSize, borderRadius: 20, overflow: 'hidden', boxShadow: '0 15px 40px rgba(0,0,0,.3)', background: '#fff', marginLeft: 0, marginTop: -35 }}>
          {order.map((tileIndex, i) => {
            const x = i % gridSize;
            const y = Math.floor(i / gridSize);
            const bx = tileIndex % gridSize;
            const by = Math.floor(tileIndex / gridSize);
            const bgX = (-bx * tileSize) + 'px';
            const bgY = (-by * tileSize) + 'px';
            return (
              <div
                key={i}
                onClick={() => handleTileClick(i)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleTileClick(i); } }}
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  width: tileSize,
                  height: tileSize,
                  background: 'transparent',
                  border: 'none',
                  padding: 0,
                  transform: `translate(${x * tileSize}px, ${y * tileSize}px)`,
                  transformOrigin: 'top left',
                  zIndex: selected === i ? 100 : 1,
                  transition: 'transform 0.35s cubic-bezier(0.25, 0.8, 0.25, 1)',
                  willChange: 'transform',
                  cursor: 'pointer',
                  outline: 'none',
                  WebkitTapHighlightColor: 'transparent',
                  appearance: 'none'
                }}
                aria-label={`Parça ${i + 1}`}
              >
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    backgroundImage: `url(${src})`,
                    backgroundSize: `${boardSize}px ${boardSize}px`,
                    backgroundPosition: `${bgX} ${bgY}`,
                    border: `2px solid ${selected === i ? '#ff6b6b' : 'rgba(0,0,0,0.1)'}`,
                    boxShadow: selected === i ? '0 0 20px rgba(255, 107, 107, 0.6), inset 0 0 20px rgba(255, 107, 107, 0.3)' : '0 2px 4px rgba(0,0,0,0.1)',
                    boxSizing: 'border-box',
                    transform: selected === i ? 'scale(1.15)' : 'scale(1)',
                    transformOrigin: 'center',
                    transition: 'transform 0.25s ease, box-shadow 0.25s ease, border-color 0.2s ease',
                  }}
                />
              </div>
            );
          })}
        </div>

        {/* Timer Panel - Right Side */}
        <div className="timer-panel">
          <div className="timer-section">
            <div className="timer-icon">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <circle cx="12" cy="12" r="10"/>
                <polyline points="12,6 12,12 16,14"/>
              </svg>
            </div>
            <div className="timer-content">
              <div className="timer-label">{t('time')}</div>
              <div className="timer-display">{formatTime(timeElapsed)}</div>
            </div>
          </div>
          
          {isSolved && (
            <div className="completion-badge">
              <div className="badge-icon">🎉</div>
              <div className="badge-text">{t('puzzleCompleted')}</div>
            </div>
          )}
          
          {isSolved && onNextPuzzle && (
            <button 
              className="next-puzzle-btn"
              onClick={handleNextPuzzle}
              title={t('nextTemplate')}
              disabled={isLoadingNext}
            >
              <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 18l6-6-6-6"/>
              </svg>
              <span className="btn-text">{t('next')}</span>
            </button>
          )}
        </div>

        {/* Bottom status removed for a cleaner board */}
      </div>

      {/* Konfeti Efekti */}
      {showConfetti && (
        <div className="confetti-container">
          {confettiParticles.map(particle => (
            <div
              key={particle.id}
              className="confetti-particle"
              style={{
                left: `${particle.x}%`,
                backgroundColor: particle.color,
                width: `${particle.size}px`,
                height: `${particle.size}px`,
                transform: `rotate(${particle.rotation}deg)`,
                animationDelay: `${particle.id * 0.02}s`,
                animationDuration: '2s'
              }}
            />
          ))}
        </div>
      )}

      {/* Loading Transition */}
      <LoadingTransition 
        isVisible={isLoadingNext} 
        message="Loading new puzzle..." 
      />
    </div>
  );
};

export default PuzzleGame;


