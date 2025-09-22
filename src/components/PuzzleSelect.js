import React from 'react';
import './HomeScreen.css';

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

const PuzzleSelect = ({ onBack, onSelect }) => {
  const images = loadPuzzleImages();
  return (
    <div className="coloring-select">
      <div className="select-header">
        <div className="title-pill">Puzzle Seç</div>
        <button className="back-fab" onClick={onBack}>✕</button>
      </div>
      <div className="thumb-grid" role="list">
        {images.map((img, i) => (
          <button key={img.name + i} className="thumb-card" role="listitem" onClick={() => onSelect && onSelect(img.src)}>
            <div className="thumb-inner minimal" title={img.name}>
              <span className="pin-dot" />
              <img className="thumb-image" src={img.src} alt={img.name} loading="lazy" />
              <span className="corner-badge">🧩</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default PuzzleSelect;


