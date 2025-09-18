import React from 'react';
import './BrushControls.css';

const BrushControls = ({ brushSize, setBrushSize, brushType, setBrushType }) => {
  // Hızlı boyut seçimi için ön tanımlı boyutlar
  const quickSizes = [5, 10, 20, 35, 50];
  
  return (
    <div className="brush-controls">
      <h3>🖌️ Fırça Kontrolleri</h3>
      
      <div className="brush-size">
        <label htmlFor="brush-size">Boyut: {brushSize}px</label>
        <input
          type="range"
          id="brush-size"
          min="1"
          max="80"
          value={brushSize}
          onChange={(e) => setBrushSize(parseInt(e.target.value))}
          className="size-slider"
        />
        
        {/* Hızlı boyut seçimi */}
        <div className="quick-sizes">
          {quickSizes.map(size => (
            <button
              key={size}
              className={`size-btn ${brushSize === size ? 'active' : ''}`}
              onClick={() => setBrushSize(size)}
            >
              {size}
            </button>
          ))}
        </div>
        
        <div className="size-preview">
          <div 
            className="size-indicator"
            style={{ 
              width: `${Math.min(brushSize, 60)}px`, 
              height: `${Math.min(brushSize, 60)}px`,
              borderRadius: brushType === 'round' ? '50%' : '0%'
            }}
          />
        </div>
      </div>

      <div className="brush-type">
        <label>Fırça Tipi:</label>
        <div className="brush-buttons">
          <button
            className={`brush-btn ${brushType === 'round' ? 'active' : ''}`}
            onClick={() => setBrushType('round')}
          >
            ⭕ Yuvarlak
          </button>
          <button
            className={`brush-btn ${brushType === 'square' ? 'active' : ''}`}
            onClick={() => setBrushType('square')}
          >
            ⬜ Kare
          </button>
        </div>
      </div>
    </div>
  );
};

export default BrushControls;
