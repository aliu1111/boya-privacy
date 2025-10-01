import React, { useRef, useEffect, useState } from 'react';
import BrushControls from './BrushControls';
import './PaintingCanvas.css';
import brushImage from '../assets/brush/brush.png.jpg';
// Ses efektleri
import exitSound from '../assets/giris cıkıs ses/cıkıs.mp3';

const PaintingCanvas = ({ onBack, onSaveArtwork, muted = false, volume = 0.7 }) => {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentColor, setCurrentColor] = useState('#FF6B6B');
  const [brushSize, setBrushSize] = useState(10);
  const [brushType, setBrushType] = useState('round');

  // Mini boyut seçici (popover)
  const [showSizePicker, setShowSizePicker] = useState(false);
  const [showSaveMessage, setShowSaveMessage] = useState(false);

  // Çıkış sesi çalma fonksiyonu
  const playExitSound = () => {
    if (muted) return;
    const audio = new Audio(exitSound);
    audio.volume = Math.min(1, Math.max(0, volume));
    audio.play().catch(() => {}); // Hata durumunda sessiz geç
  };

  // Geri butonu için ses efektli wrapper
  const handleBack = () => {
    playExitSound();
    onBack();
  };
  const [pickerTop, setPickerTop] = useState(120);

  // Renkler ve fırça resmini renklendirmek için hue rotation
  const colors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
    '#DDA0DD', '#FFA07A', '#98D8C8', '#F7DC6F', '#BB8FCE',
    '#85C1E9', '#F8C471', '#000000', '#FFFFFF', '#808080', '#8B4513'
  ];

  const getHueRotation = (color) => {
    const map = {
      '#FF6B6B': 0,
      '#4ECDC4': 165,
      '#45B7D1': 195,
      '#96CEB4': 120,
      '#FFEAA7': 45,
      '#DDA0DD': 280,
      '#FFA07A': 20,
      '#98D8C8': 140,
      '#F7DC6F': 55,
      '#BB8FCE': 270,
      '#85C1E9': 210,
      '#F8C471': 35,
      '#000000': 0,
      '#FFFFFF': 0,
      '#808080': 0,
      '#8B4513': 20,
    };
    return map[color] || 0;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    // desynchronized: true ile tarayıcıya çizimi ayrı iş parçacığında yapma ipucu
    const context = canvas.getContext('2d', { desynchronized: true });
    
    // Daha büyük canvas boyutu - daha geniş ve keskin tuval
    canvas.width = 1920;
    canvas.height = 1080;
    
    // Beyaz arka plan
    context.fillStyle = 'white';
    context.fillRect(0, 0, canvas.width, canvas.height);
    
    // Gelişmiş çizim özellikleri
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = 'high';
  }, []);

  const getCoordinates = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    
    // Touch ve mouse desteği
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    
    // Koordinatları canvas koordinatlarına dönüştür
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleY;
    
    return { x, y };
  };

  // requestAnimationFrame ile çizimi yumuşatmak için birikmiş noktalar
  const lastPointRef = useRef(null);
  const rafIdRef = useRef(null);

  const flushStroke = () => {
    if (!lastPointRef.current) return;
    const { x, y, color, size, type } = lastPointRef.current;
    const context = canvasRef.current.getContext('2d');
    context.strokeStyle = color;
    context.lineWidth = size;
    context.globalCompositeOperation = 'source-over';
    if (type === 'round') {
      context.lineCap = 'round';
      context.lineJoin = 'round';
    } else {
      context.lineCap = 'square';
      context.lineJoin = 'miter';
    }
    context.lineTo(x, y);
    context.stroke();
    context.beginPath();
    context.moveTo(x, y);
    lastPointRef.current = null;
    rafIdRef.current = null;
  };

  const scheduleFlush = () => {
    if (rafIdRef.current) return;
    rafIdRef.current = window.requestAnimationFrame(flushStroke);
  };

  const startDrawing = (e) => {
    e.preventDefault();
    setIsDrawing(true);
    const { x, y } = getCoordinates(e);
    
    const context = canvasRef.current.getContext('2d');
    context.beginPath();
    context.moveTo(x, y);
    // Başlangıç noktasını doldur (özellikle yavaş hareketlerde boşluk olmasın)
    context.fillStyle = currentColor;
    if (brushType === 'round') {
      context.beginPath();
      context.arc(x, y, Math.max(1, brushSize / 2), 0, Math.PI * 2);
      context.fill();
      context.beginPath();
      context.moveTo(x, y);
    } else {
      context.fillRect(x - brushSize / 2, y - brushSize / 2, brushSize, brushSize);
      context.beginPath();
      context.moveTo(x, y);
    }
  };

  const draw = (e) => {
    if (!isDrawing) return;
    e.preventDefault();
    
    const { x, y } = getCoordinates(e);
    lastPointRef.current = { x, y, color: currentColor, size: brushSize, type: brushType };
    scheduleFlush();
  };

  const stopDrawing = (e) => {
    if (e) e.preventDefault();
    setIsDrawing(false);
    if (rafIdRef.current) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
      flushStroke();
    }
    const context = canvasRef.current.getContext('2d');
    context.beginPath();
  };

  // Boyut popover'ını kapatmak için dışa tıklama ve ESC
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') setShowSizePicker(false); };
    const onClick = (e) => {
      const el = document.querySelector('.size-popover');
      if (!el) return;
      if (!el.contains(e.target)) setShowSizePicker(false);
    };
    if (showSizePicker) {
      document.addEventListener('keydown', onKey);
      document.addEventListener('mousedown', onClick);
    }
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, [showSizePicker]);

  const openSizePickerNear = (e) => {
    // Artık sabit konumda; sadece göster
    setShowSizePicker(true);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    context.fillStyle = 'white';
    context.fillRect(0, 0, canvas.width, canvas.height);
  };

  const saveArtwork = () => {
    const canvas = canvasRef.current;
    // Dışa aktarırken zemin beyaz ve saydamlık yok
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = canvas.width;
    exportCanvas.height = canvas.height;
    const exctx = exportCanvas.getContext('2d');
    exctx.fillStyle = '#ffffff';
    exctx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
    exctx.drawImage(canvas, 0, 0);
    // JPEG kullanarak küçük dosya ve düz renkler elde et
    const imageData = exportCanvas.toDataURL('image/jpeg', 0.92);
    
    // Sadece oyun içine kaydet (indirme yok)
    if (onSaveArtwork) {
      onSaveArtwork(imageData);
      
      // Kaydetme mesajını göster
      setShowSaveMessage(true);
      setTimeout(() => setShowSaveMessage(false), 2000); // 2 saniye sonra kaldır
    }
  };

  return (
    <div className="painting-container">
      <div className="canvas-container">
        <canvas
          ref={canvasRef}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          onTouchCancel={stopDrawing}
          className="painting-canvas"
          style={{ touchAction: 'none' }}
        />
      </div>

      {/* Sağ üst aksiyonlar */}
      <div className="top-right-actions">
        {onBack && (
          <button className="action-btn back" onClick={handleBack}>⟵</button>
        )}
        <button className="action-btn clear" onClick={clearCanvas}>⟲</button>
        <button className="action-btn save" onClick={saveArtwork}>💾</button>
      </div>
      
      {/* Kaydetme mesajı */}
      {showSaveMessage && (
        <div className="save-message">
          ✅ Fotoğraf Kaydedildi!
        </div>
      )}

      {/* Sağ tarafta dikey renkli fırçalar */}
      <div className="paint-brushes-container">
        {colors.map((color) => (
          <div
            key={color}
            className={`paint-color-brush ${currentColor === color ? 'selected' : ''}`}
            onClick={(e) => { setCurrentColor(color); openSizePickerNear(e); }}
            title={`Renk: ${color}`}
          >
            <div className="paint-brush-wrapper">
              <img
                src={brushImage}
                alt="Fırça"
                className="paint-brush-image"
                style={{
                  filter: `hue-rotate(${getHueRotation(color)}deg) saturate(1.5) brightness(0.9)`
                }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Mini boyut seçici */}
      {showSizePicker && (
        <div className="size-popover">
          <div className="size-header">
            <span className="size-title">Fırça Boyutu</span>
            <span className="size-value-badge">{brushSize}px</span>
            <button className="size-close" onClick={() => setShowSizePicker(false)}>✕</button>
          </div>
          <div className="size-popover-header">
            <input
              type="range"
              min="1"
              max="80"
              value={brushSize}
              onChange={(e) => setBrushSize(parseInt(e.target.value))}
              className="size-slider-mini"
              onMouseUp={() => setShowSizePicker(false)}
              onTouchEnd={() => setShowSizePicker(false)}
              onPointerUp={() => setShowSizePicker(false)}
            />
          </div>
          <div className="size-quick">
            {[4, 8, 12, 16, 24, 32, 48, 64].map((s) => (
              <button
                key={s}
                className={`chip ${brushSize === s ? 'active' : ''}`}
                onClick={() => { setBrushSize(s); setShowSizePicker(false); }}
                title={`${s}px`}
              >
                {s}
              </button>
            ))}
          </div>
          <div className="mini-preview">
            <div
              className="mini-circle"
              style={{ width: Math.min(brushSize + 10, 54), height: Math.min(brushSize + 10, 54), borderRadius: brushType === 'round' ? '50%' : '6px', background: currentColor }}
            />
          </div>
          <div className="mini-brush-type">
            <button className={`mini-type ${brushType === 'round' ? 'active' : ''}`} onClick={() => setBrushType('round')} title="Yuvarlak">●</button>
            <button className={`mini-type ${brushType === 'square' ? 'active' : ''}`} onClick={() => setBrushType('square')} title="Kare">■</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaintingCanvas;
