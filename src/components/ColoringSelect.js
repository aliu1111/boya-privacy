import React from 'react';
import './ColoringScreen.css';

// Klasörden dinamik resim yükleyici (CRA/Webpack)
const importAllFrom = (r) => r.keys().map((key) => ({ key, src: r(key) }));
const imported = importAllFrom(require.context('../assets/boyama', false, /\.(png|jpe?g|webp)$/i));
const autoImages = imported.map(({ key, src }, index) => {
  const base = key.replace('./', '');
  const id = base.replace(/\.[^.]+$/g, '').replace(/\W+/g, '-');
  return { id: id || `img-${index}`, name: base, src };
});

const ColoringSelect = ({ onBack, onSelect, images }) => {
  const list = images && images.length ? images : autoImages;
  return (
    <div className="coloring-select">
      <div className="select-header">
        <div className="title-pill">Resim Seç</div>
        <button className="back-fab" onClick={onBack}>✕</button>
      </div>

      <div className="thumb-grid" role="list">
        {list.map((img) => (
          <button
            key={img.id}
            className="thumb-card"
            onClick={() => onSelect(img.src)}
            role="listitem"
            aria-label={`${img.name || 'Resim'} seç`}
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
