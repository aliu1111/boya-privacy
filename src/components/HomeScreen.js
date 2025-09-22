import React, { useEffect, useRef, useState } from 'react';
import './HomeScreen.css';
import characterImage from '../assets/character/character.png.png';
import homeBackgroundImage from '../assets/homebackgorund/home.png.jpg';
import bubbleImage from '../assets/homebackgorund/bulut.png.png';
import leafImage from '../assets/homebackgorund/leaf.png.png';
import greenTeaImage from '../assets/homebackgorund/green-tea.png.png';
import mapleLeafImage from '../assets/homebackgorund/maple-leaf.png.png';
import sunImage from '../assets/homebackgorund/sun.png.png';
import settingsIcon from '../assets/button/icon_0_1.png';
import SettingsModal from './SettingsModal';
import homeMusic from '../assets/homeses/homeses.mp3';
// Balonları dinamik çekmek için require.context
const importAllBalloons = () => {
  try {
    const ctx = require.context('../assets/balon', false, /\.(png|jpe?g|webp)$/i);
    return ctx.keys().map((k) => ctx(k));
  } catch (e) {
    return [];
  }
};
const balloonImages = importAllBalloons();

const HomeScreen = ({ onStartFreeMode, onSelectTemplate, onStartColoring, onStartFairyTaleColoring, onStartPuzzle, volume = 0.7, muted = false, onChangeVolume, onToggleMute }) => {
  const [hoveredButton, setHoveredButton] = useState(null);
  const audioRef = useRef(null);

  // Farklı yaprak türleri
  const leafTypes = [
    { image: leafImage, name: 'leaf' },
    { image: greenTeaImage, name: 'green-tea' },
    { image: mapleLeafImage, name: 'maple-leaf' },
    { image: leafImage, name: 'leaf' },
    { image: greenTeaImage, name: 'green-tea' }
  ];

  // Ana butonlar - sağ tarafta 4 tane kare
  const gameTypes = [
    {
      id: 'freemode',
      name: 'Serbest Boyama',
      icon: '🎨',
      color: '#FF6B9D',
      description: 'Çiz ve boya!',
      action: onStartFreeMode
    },
    {
      id: 'button2',
      name: 'Boyama',
      icon: '🌸',
      color: '#87CEEB',
      description: 'Çiçeği boya!',
      action: onStartColoring
    },
    {
      id: 'button3',
      name: 'Masal Boyama',
      icon: '📖',
      color: '#98FB98',
      description: 'Masal resimlerini boya!',
      action: onStartFairyTaleColoring
    },
    {
      id: 'button4',
      name: 'Puzzle',
      icon: '🧩',
      color: '#FFD700',
      description: 'Parçaları birleştir!',
      action: onStartPuzzle
    }
  ];

  const [showSettings, setShowSettings] = useState(false);

  // Ev müziğini başlat/durdur ve sesini uygula
  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio(homeMusic);
      audioRef.current.loop = true;
    }
    const audio = audioRef.current;
    audio.volume = muted ? 0 : Math.min(1, Math.max(0, volume));
    const tryPlay = async () => {
      try { await audio.play(); } catch (_) { /* autoplay engellenirse sessiz geç */ }
    };
    tryPlay();
    return () => {
      // HomeScreen unmount olsa bile müzik sadece bu ekranda çalsın
      try { audio.pause(); } catch {}
    };
  }, [volume, muted]);

  return (
    <div 
      className="home-screen"
      style={{
        backgroundImage: `url(${homeBackgroundImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      {/* Settings FAB */}
      <button className="settings-fab" onClick={() => setShowSettings(true)} title="Ayarlar">
        <img src={settingsIcon} alt="Ayarlar" />
      </button>
      {/* Background Scene */}
      <div className="background-scene">
        <div className="sun-container">
          <div className="sun-glow"></div>
          <div className="sun-rays"></div>
          <img src={sunImage} alt="Güneş" className="sun-image" />
        </div>
        
        {/* Falling Leaves Animation */}
        <div className="falling-leaves">
          {leafTypes.map((leafType, index) => (
            <img
              key={index}
              src={leafType.image}
              alt={`Düşen ${leafType.name}`}
              className={`falling-leaf leaf-${index + 1}`}
              style={{
                left: `${10 + (index * 20)}%`
              }}
            />
          ))}
        </div>

      </div>

      {/* Main Content */}
      <div className="main-content">
        {/* Header removed - no mascot */}

        {/* Main Content Layout */}
        <div className="main-layout">
          {/* Left Side - Character */}
          <div className="left-section">
            <div className="character-container">
              <img 
                src={characterImage} 
                alt="Boyama Karakteri" 
                className="main-character"
              />
              {/* Konuşma Bulutu */}
              <div className="speech-bubble" aria-label="karşılama">
                <img src={bubbleImage} alt="Konuşma Bulutu" className="bubble-img" />
                <div className="bubble-text">Boyama oyununa hoş geldin!</div>
              </div>
            </div>
          </div>
          
          {/* Right Side - 4 Square Buttons */}
          <div className="right-section">
            <div className="buttons-grid">
              {gameTypes.map((gameType) => (
                <button
                  key={gameType.id}
                  className={`square-btn ${hoveredButton === gameType.id ? 'hovered' : ''}`}
                  style={{ backgroundColor: gameType.color }}
                  onClick={gameType.action || (() => {})}
                  onMouseEnter={() => setHoveredButton(gameType.id)}
                  onMouseLeave={() => setHoveredButton(null)}
                >
                  <div className="square-icon">{gameType.icon}</div>
                  <div className="square-text">
                    <h3>{gameType.name}</h3>
                    <p>{gameType.description}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Floating balloons from bottom to top, occasionally */}
      {balloonImages.length > 0 && (
        <div className="balloons-float" aria-hidden="true">
          {Array.from({ length: Math.min(2, balloonImages.length) }).map((_, i) => (
            <img key={i} src={balloonImages[i % balloonImages.length]} alt="Balon" className={`balloon-float bf-${i + 1}`} />
          ))}
        </div>
      )}

      {/* Animated Butterflies overlay (above content) */}
      <div className="butterflies" aria-hidden="true">
        {Array.from({ length: 2 }).map((_, i) => (
          <span key={i} className={`butterfly b-${i + 1}`}>
            <span className="butterfly-inner">🦋</span>
          </span>
        ))}
      </div>

      {showSettings && (
        <SettingsModal 
          onClose={() => setShowSettings(false)} 
          volume={Math.round((muted ? 0 : volume) * 100)}
          muted={muted}
          onChangeVolume={(v) => onChangeVolume && onChangeVolume(v / 100)}
          onToggleMute={(m) => onToggleMute && onToggleMute(m)}
        />
      )}
    </div>
  );
};

export default HomeScreen;
