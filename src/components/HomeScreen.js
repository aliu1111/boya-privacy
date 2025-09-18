import React, { useState } from 'react';
import './HomeScreen.css';
import characterImage from '../assets/character/character.png.png';
import homeBackgroundImage from '../assets/homebackgorund/home.png.jpg';
import leafImage from '../assets/homebackgorund/leaf.png.png';
import greenTeaImage from '../assets/homebackgorund/green-tea.png.png';
import mapleLeafImage from '../assets/homebackgorund/maple-leaf.png.png';
import sunImage from '../assets/homebackgorund/sun.png.png';

const HomeScreen = ({ onStartFreeMode, onSelectTemplate, onStartColoring }) => {
  const [hoveredButton, setHoveredButton] = useState(null);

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
      name: 'Buton 3',
      icon: '🏠',
      color: '#98FB98',
      description: 'Yakında!',
      action: () => {}
    },
    {
      id: 'button4',
      name: 'Buton 4',
      icon: '⭐',
      color: '#FFD700',
      description: 'Yakında!',
      action: () => {}
    }
  ];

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
    </div>
  );
};

export default HomeScreen;
