import React, { useEffect, useMemo, useState } from 'react';
import './HomeScreen.css';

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

const PuzzleGame = ({ onBack, imageSrc }) => {
  const [gridSize, setGridSize] = useState(2);
  const [order, setOrder] = useState([]);
  const [selected, setSelected] = useState(null);
  const [boardSize, setBoardSize] = useState(640);

  const src = imageSrc || getDefaultPuzzle();
  const tileSize = boardSize / gridSize;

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
  };

  useEffect(() => {
    resetShuffled(gridSize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, gridSize]);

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

  const handleSwap = (a, b) => {
    const next = order.slice();
    [next[a], next[b]] = [next[b], next[a]];
    setOrder(next);
  };

  const handleTileClick = (idx) => {
    if (selected === null) setSelected(idx);
    else if (selected === idx) setSelected(null);
    else {
      handleSwap(selected, idx);
      setSelected(null);
    }
  };

  const onDragStart = (e, idx) => {
    e.dataTransfer.setData('text/plain', String(idx));
  };
  const onDragOver = (e) => e.preventDefault();
  const onDrop = (e, idx) => {
    const from = parseInt(e.dataTransfer.getData('text/plain'), 10);
    if (!Number.isNaN(from)) handleSwap(from, idx);
  };

  const isSolved = order.length && order.every((v, i) => v === i);

  return (
    <div className="coloring-select">
      <div className="select-header" style={{ justifyContent: 'flex-start' }}>
        <button className="back-fab" onClick={onBack}>✕</button>
      </div>

      <div style={{ padding: 12, display: 'flex', flexDirection: 'row', alignItems: 'flex-start', gap: 18, marginTop: -10, overflow: 'hidden' }}>
        {/* Left Controls (kept as-is) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, minWidth: 200 }}>
          <button className="settings-close" onClick={() => resetShuffled(gridSize)} style={{ alignSelf: 'flex-start' }}>Karıştır</button>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className="settings-close" onClick={() => setGridSize(2)} disabled={gridSize === 2}>2x2</button>
            <button className="settings-close" onClick={() => setGridSize(3)} disabled={gridSize === 3}>3x3</button>
            <button className="settings-close" onClick={() => setGridSize(4)} disabled={gridSize === 4}>4x4</button>
          </div>
        </div>

        {/* Board */}
        <div style={{ position: 'relative', width: boardSize, height: boardSize, borderRadius: 16, overflow: 'hidden', boxShadow: '0 10px 24px rgba(0,0,0,.25)', background: '#fff', marginLeft: 56, marginTop: 16 }}>
          {order.map((tileIndex, i) => {
            const x = i % gridSize;
            const y = Math.floor(i / gridSize);
            const bx = tileIndex % gridSize;
            const by = Math.floor(tileIndex / gridSize);
            const bgX = (-bx * tileSize) + 'px';
            const bgY = (-by * tileSize) + 'px';
            return (
              <button
                key={i}
                onClick={() => handleTileClick(i)}
                draggable
                onDragStart={(e) => onDragStart(e, i)}
                onDragOver={onDragOver}
                onDrop={(e) => onDrop(e, i)}
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  width: tileSize,
                  height: tileSize,
                  backgroundImage: `url(${src})`,
                  backgroundSize: `${boardSize}px ${boardSize}px`,
                  backgroundPosition: `${bgX} ${bgY}`,
                  border: selected === i ? '3px solid #9b4dff' : '1px solid rgba(0,0,0,.15)',
                  boxSizing: 'border-box',
                  transform: `translate(${x * tileSize}px, ${y * tileSize}px) ${selected === i ? 'scale(1.02)' : ''}`,
                  transformOrigin: 'top left',
                  transition: 'transform .22s ease, border .15s ease',
                  willChange: 'transform',
                  cursor: 'pointer'
                }}
                aria-label={`Parça ${i + 1}`}
              />
            );
          })}
        </div>

        {/* Bottom status removed for a cleaner board */}
      </div>
    </div>
  );
};

export default PuzzleGame;


