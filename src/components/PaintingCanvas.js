import React, { useRef, useEffect, useState } from 'react';
import BrushControls from './BrushControls';
import './PaintingCanvas.css';
import brushImage from '../assets/brush/brush.png.jpg';
import { useLanguage } from '../i18n';
// Ses efektleri
import exitSound from '../assets/giris cıkıs ses/cıkıs.mp3';
import enterSound from '../assets/giris cıkıs ses/giris.mp3';

const PaintingCanvas = ({ onBack, onSaveArtwork, muted = false, volume = 0.7 }) => {
  const { t } = useLanguage();
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentColor, setCurrentColor] = useState('#FF6B6B');
  const [brushSize, setBrushSize] = useState(10);
  const [brushType, setBrushType] = useState('round');
  const ERASER_MULTIPLIER = 1.3; // Silgi eşiğini biraz artır

  // Mini boyut seçici (popover)
  const [showSizePicker, setShowSizePicker] = useState(false);
  const [showColorPalette, setShowColorPalette] = useState(false);
  const [showSaveMessage, setShowSaveMessage] = useState(false);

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
  const [pickerTop, setPickerTop] = useState(120);

  // ⛔ SERBEST BOYAMA SAYFASINDA REKLAM YOK!
  // Bu sayfa reklamlardan tamamen izole edilmiştir.
  // Reklam gösterimi diğer sayfalarda yapılır.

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

  // ✅ SERBEST BOYAMA: BU SAYFADA REKLAM YOK - AUTO-HEAL CANVAS
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    // Canvas'ı her zaman çalışır durumda tut
    const ensureCanvasWorks = () => {
      // Responsive canvas boyutları
      const containerWidth = canvas.parentElement?.clientWidth || window.innerWidth;
      const containerHeight = canvas.parentElement?.clientHeight || window.innerHeight;
      
      // Canvas boyutlarını kontrol et ve gerekirse ayarla
      const targetWidth = Math.min(1920, Math.max(800, containerWidth * 2));
      const targetHeight = Math.min(1080, Math.max(600, containerHeight * 2));
      
      // Mevcut çizimleri sakla (varsa)
      let imageData = null;
      if (canvas.width > 0 && canvas.height > 0) {
        try {
          const ctx = canvas.getContext('2d');
          if (ctx) {
            imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          }
        } catch (err) {
          console.log('Canvas veri alınamadı (ilk init olabilir)');
        }
      }
      
      // Boyut değişmişse yeniden ayarla
      if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        console.log('📐 Canvas boyutları güncellendi:', targetWidth, 'x', targetHeight);
      }
      
      // Context al
      const context = canvas.getContext('2d', { 
        alpha: true,
        desynchronized: true,
        willReadFrequently: false
      });
      
      if (!context) {
        console.error('❌ Canvas context alınamadı!');
        return;
      }
      
      // BEYAZ ARKA PLAN
      context.fillStyle = '#FFFFFF';
      context.fillRect(0, 0, canvas.width, canvas.height);
      
      // Mevcut çizimleri geri yükle
      if (imageData && imageData.width > 0) {
        try {
          context.putImageData(imageData, 0, 0);
          console.log('🔄 Çizimler geri yüklendi');
        } catch (err) {
          console.log('Çizim geri yüklenemedi');
        }
      }
      
      // Çizim özellikleri
      context.lineCap = 'round';
      context.lineJoin = 'round';
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = 'high';
      context.globalCompositeOperation = 'source-over';
      
      console.log('✅ Canvas hazır (REKLAM YOK - AUTO-HEAL)');
    };
    
    // İlk başlatma
    ensureCanvasWorks();
    
    // Diğer sayfalardaki reklamlardan sonra geri gelince canvas'ı düzelt
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        console.log('👁️ Sayfa görünür oldu - canvas kontrol ediliyor...');
        setTimeout(ensureCanvasWorks, 100);
      }
    };
    
    const handleFocus = () => {
      console.log('🎯 Pencere focus aldı - canvas kontrol ediliyor...');
      setTimeout(ensureCanvasWorks, 100);
    };
    
    // Event listeners - DİĞER sayfalardaki reklamlar için
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
    };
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
    // Bu fonksiyon artık kullanılmıyor çünkü draw fonksiyonunda direkt işlem yapıyoruz
    if (rafIdRef.current) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    lastPointRef.current = null;
  };

  const scheduleFlush = () => {
    if (rafIdRef.current) return;
    rafIdRef.current = window.requestAnimationFrame(flushStroke);
  };

  const startDrawing = (e) => {
    try {
      e.preventDefault();
      setIsDrawing(true);
      const { x, y } = getCoordinates(e);
      console.log('🎨 Drawing start:', x, y, 'Tool:', brushType);
      
      const canvas = canvasRef.current;
      if (!canvas) {
        console.error('❌ Canvas ref missing!');
        return;
      }
      
      const context = canvas.getContext('2d');
      if (!context) {
        console.error('❌ Context missing!');
        return;
      }
      
      context.beginPath();
      context.moveTo(x, y);
      
      if (brushType === 'eraser') {
        // Silgi modu: beyaz ile boyayarak sil
        context.globalCompositeOperation = 'source-over';
        context.fillStyle = '#ffffff';
        context.strokeStyle = '#ffffff';
      } else {
        // Normal çizim modu
        context.globalCompositeOperation = 'source-over';
        context.fillStyle = currentColor;
        context.strokeStyle = currentColor;
      }
      
      const effectiveSize = brushType === 'eraser' ? Math.ceil(brushSize * ERASER_MULTIPLIER) : brushSize;
      context.lineWidth = effectiveSize;
      context.lineCap = 'round';
      context.lineJoin = 'round';
      
      // Başlangıç noktası - çizim yap
      context.beginPath();
      context.arc(x, y, effectiveSize / 2, 0, Math.PI * 2);
      context.fill();
      context.closePath();
      
      // Çizgi için yeni path
      context.beginPath();
      context.moveTo(x, y);
      lastPointRef.current = { x, y };
    } catch (err) {
      console.error('❌ startDrawing error:', err);
    }
  };

  const draw = (e) => {
    if (!isDrawing) return;
    
    try {
      e.preventDefault();
      const { x, y } = getCoordinates(e);
      
      const canvas = canvasRef.current;
      if (!canvas) return;
      
      const context = canvas.getContext('2d');
      if (!context) return;

      // Stil ayarları
      if (brushType === 'eraser') {
        context.globalCompositeOperation = 'source-over';
        context.strokeStyle = '#ffffff';
        context.lineWidth = Math.ceil(brushSize * ERASER_MULTIPLIER);
      } else {
        context.globalCompositeOperation = 'source-over';
        context.strokeStyle = currentColor;
        context.lineWidth = brushSize;
      }
      context.lineCap = 'round';
      context.lineJoin = 'round';

      // Pürüzsüzleştirme: quadratic Bezier
      const last = lastPointRef.current;
      if (!last) {
        context.beginPath();
        context.moveTo(x, y);
        lastPointRef.current = { x, y };
        return;
      }
      const midX = (last.x + x) / 2;
      const midY = (last.y + y) / 2;
      context.quadraticCurveTo(last.x, last.y, midX, midY);
      context.stroke();
      context.beginPath();
      context.moveTo(midX, midY);
      lastPointRef.current = { x, y };
    } catch (err) {
      console.error('❌ draw error:', err);
    }
  };

  const stopDrawing = (e) => {
    if (e) e.preventDefault();
    setIsDrawing(false);
    
    // Canvas context'i temizle
    const context = canvasRef.current?.getContext('2d');
    if (context) {
      context.beginPath();
    }
    
    if (rafIdRef.current) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    lastPointRef.current = null;
  };

  // Boyut / Renk popover'larını kapatmak için dışa tıklama ve ESC
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setShowSizePicker(false);
        setShowColorPalette(false);
      }
    };
    const onClick = (e) => {
      const sizeEl = document.querySelector('.size-popover');
      const colorEl = document.querySelector('.color-popover');
      const clickedInsideSize = sizeEl && sizeEl.contains(e.target);
      const clickedInsideColor = colorEl && colorEl.contains(e.target);
      if (!clickedInsideSize) setShowSizePicker(false);
      if (!clickedInsideColor) setShowColorPalette(false);
    };
    if (showSizePicker || showColorPalette) {
      document.addEventListener('keydown', onKey);
      document.addEventListener('mousedown', onClick);
    }
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, [showSizePicker, showColorPalette]);

  const openSizePickerNear = (e) => {
    // Artık sabit konumda; sadece göster
    setShowSizePicker(true);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    context.fillStyle = '#FFFFFF';
    context.fillRect(0, 0, canvas.width, canvas.height);
    console.log('✅ Canvas cleared to white');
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
          <button className="action-btn back" onClick={handleBack} title={t('back')}>⟵</button>
        )}
        <button className="action-btn clear" onClick={() => {
          playEnterSound();
          clearCanvas();
        }} title={t('clear')}>⟲</button>
        <button className="action-btn save" onClick={() => {
          playEnterSound();
          saveArtwork();
        }} title={t('save')}>💾</button>
      </div>
      
      {/* Kaydetme mesajı */}
      {showSaveMessage && (
        <div className="save-message">
          {t('saved_message')}
        </div>
      )}

      {/* Sağ tarafta kalem ve araçlar */}
      <div className="drawing-tools-container">
        {/* Kalem */}
        <div className="tool-item">
          <div
            className={`pen-icon ${brushType === 'round' ? 'active' : ''}`}
            onClick={() => { 
              playEnterSound();
              setBrushType('round'); 
              setShowColorPalette((v) => !v); 
            }}
            title="Kalem"
          >✏️</div>
        </div>
        
        {/* Kalınlık seçimi - 3 yuvarlak daire */}
        <div className="thickness-selector">
          <div 
            className={`thickness-circle small ${brushSize <= 8 ? 'active' : ''}`}
            onClick={() => {
              playEnterSound();
              setBrushSize(5);
            }}
            title="İnce uç"
          ></div>
          <div 
            className={`thickness-circle medium ${brushSize > 8 && brushSize <= 20 ? 'active' : ''}`}
            onClick={() => {
              playEnterSound();
              setBrushSize(15);
            }}
            title="Orta uç"
          ></div>
          <div 
            className={`thickness-circle large ${brushSize > 20 ? 'active' : ''}`}
            onClick={() => {
              playEnterSound();
              setBrushSize(30);
            }}
            title="Kalın uç"
          ></div>
        </div>
        
        {/* Silgi */}
        <div className="tool-item">
          <div
            className={`eraser-icon ${brushType === 'eraser' ? 'active' : ''}`}
            onClick={() => {
              playEnterSound();
              setBrushType('eraser');
            }}
            title="Silgi"
          >🧽</div>
        </div>
      </div>

      {/* Mini boyut seçici */}
      {showSizePicker && (
        <div className="size-popover">
          <div className="size-header">
            <span className="size-title">Fırça Boyutu</span>
            <span className="size-value-badge">{brushSize}px</span>
            <button className="size-close" onClick={() => {
              playExitSound();
              setShowSizePicker(false);
            }}>✕</button>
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
                onClick={() => { 
                  playEnterSound();
                  setBrushSize(s); 
                  setShowSizePicker(false); 
                }}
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
            <button className={`mini-type ${brushType === 'round' ? 'active' : ''}`} onClick={() => {
              playEnterSound();
              setBrushType('round');
            }} title="Yuvarlak">●</button>
            <button className={`mini-type ${brushType === 'square' ? 'active' : ''}`} onClick={() => {
              playEnterSound();
              setBrushType('square');
            }} title="Kare">■</button>
          </div>
        </div>
      )}

      {/* Renk paleti popover */}
      {showColorPalette && (
        <div className="color-popover">
          <div className="color-header">
            <span className="color-title">🎨 Renk Seç</span>
            <span className="color-value-badge" style={{ background: currentColor }} />
            <button className="color-close" onClick={() => {
              playExitSound();
              setShowColorPalette(false);
            }}>✕</button>
          </div>
          <div className="color-grid">
            {colors.map((c) => (
              <button
                key={c}
                className={`color-swatch ${currentColor === c ? 'active' : ''}`}
                style={{ backgroundColor: c }}
                onClick={() => { 
                  playEnterSound();
                  setCurrentColor(c); 
                  setBrushType('round'); 
                  setShowColorPalette(false); 
                }}
                title={c}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default PaintingCanvas;
