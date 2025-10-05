// back button uses standard arrow + label like other pages
import React, { useState, useRef, useEffect } from 'react';
import './ColoringScreen.css';
import brushImage from '../assets/brush/brush.png.jpg';
import { useLanguage } from '../i18n';
import AdMobService from '../services/AdMobService';
// Sound effects
import exitSound from '../assets/giris cıkıs ses/cıkıs.mp3';
import enterSound from '../assets/giris cıkıs ses/giris.mp3';

// Dinamik varsayılan görsel: klasördeki ilk dosya
const defaultImage = (() => {
  try {
    const ctx = require.context('../assets/boyama', false, /\.(png|jpe?g|webp)$/i);
    const keys = ctx.keys();
    return keys.length ? ctx(keys[0]) : '';
  } catch (e) {
    return '';
  }
})();

const ColoringScreen = ({ onBack, imageSrc, isFairyTale = false, muted = false, volume = 0.7, onSaveArtwork, onNextTemplate }) => {
  const { t } = useLanguage();
  // Sadece normal resimler kullanılacak
  const actualImageSrc = imageSrc || defaultImage;
  const canvasRef = useRef(null);
  const imageRef = useRef(null);
  const undoImageRef = useRef(null); // single-step undo snapshot
  const [selectedColor, setSelectedColor] = useState('#FF6B9D');
  const [showSaveMessage, setShowSaveMessage] = useState(false);
  const [showStoryModal, setShowStoryModal] = useState(false);

  // Fairy tale stories - by image name
  const getStoryFromImage = (imageSrc) => {
    if (!imageSrc) return null;
    
    const fileName = imageSrc.split('/').pop().toLowerCase();
    
    const storyKeys = {
      'deniz kizi': { title: 'mermaidTitle', story: 'mermaidStory' },
      'denizkizi': { title: 'mermaidTitle', story: 'mermaidStory' },
      'ejderha': { title: 'dragonTitle', story: 'dragonStory' },
      'dragon': { title: 'dragonTitle', story: 'dragonStory' },
      'kelebek': { title: 'butterflyTitle', story: 'butterflyStory' },
      'butterfly': { title: 'butterflyTitle', story: 'butterflyStory' },
      'masal boyama1': { title: 'castleTitle', story: 'castleStory' },
      'castle': { title: 'castleTitle', story: 'castleStory' },
      'melek': { title: 'angelTitle', story: 'angelStory' },
      'angel': { title: 'angelTitle', story: 'angelStory' },
      'cadi': { title: 'witchTitle', story: 'witchStory' },
      'witch': { title: 'witchTitle', story: 'witchStory' },
      'prens': { title: 'princeTitle', story: 'princeStory' },
      'prince': { title: 'princeTitle', story: 'princeStory' },
      'prenses': { title: 'princessTitle', story: 'princessStory' },
      'princess': { title: 'princessTitle', story: 'princessStory' },
      'sovalye': { title: 'knightTitle', story: 'knightStory' },
      'knight': { title: 'knightTitle', story: 'knightStory' }
    };

    // Dosya adından hikayeyi bul
    for (const [key, value] of Object.entries(storyKeys)) {
      if (fileName.includes(key.replace(/\s/g, ''))) {
        return {
          title: t(value.title),
          story: t(value.story)
        };
      }
    }

    // Varsayılan hikaye
    return {
      title: t('defaultStoryTitle'),
      story: t('defaultStory')
    };
  };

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

  // Back button sound wrapper
  const handleBack = () => {
    playExitSound();
    onBack();
  };
  const [isImageLoaded, setIsImageLoaded] = useState(false);
  const isFillingRef = useRef(false);
  // Progress indicator removed - smoother painting

  // Renk paleti
  const colors = [
    '#FF6B9D', '#87CEEB', '#98FB98', '#FFD700',
    '#FF69B4', '#32CD32', '#FF4500', '#9370DB',
    '#20B2AA', '#FF1493', '#00CED1', '#FFA500',
    '#8A2BE2', '#DC143C', '#00FF7F', '#FF6347',
    '#4169E1', '#FF00FF', '#ADFF2F', '#FF69B4'
  ];

  // Renk dönüşümü için hue rotation hesaplama
  const getHueRotation = (color) => {
    const colorMap = {
      '#FF6B9D': 0,    // Pembe (referans)
      '#87CEEB': 200,  // Açık mavi
      '#98FB98': 120,  // Açık yeşil
      '#FFD700': 50,   // Altın
      '#FF69B4': 320,  // Sıcak pembe
      '#32CD32': 120,  // Lime yeşil
      '#FF4500': 15,   // Kırmızı turuncu
      '#9370DB': 260,  // Orta mavi
      '#20B2AA': 180,  // Açık deniz yeşili
      '#FF1493': 330,  // Derin pembe
      '#00CED1': 185,  // Koyu turkuaz
      '#FFA500': 35,   // Turuncu
      '#8A2BE2': 270,  // Mavi mor
      '#DC143C': 350,  // Krimson
      '#00FF7F': 150,  // Bahar yeşili
      '#FF6347': 10,   // Domates
      '#4169E1': 225,  // Kraliyet mavisi
      '#FF00FF': 300,  // Fuşya
      '#ADFF2F': 80,   // Yeşil sarı
    };
    return colorMap[color] || 0;
  };

  // Kenarlardaki beyaz boşlukları kırp (sadece arka plan çerçevesini alır)
  const cropWhiteMargins = (img) => {
    const temp = document.createElement('canvas');
    const tctx = temp.getContext('2d');
    temp.width = img.naturalWidth || img.width;
    temp.height = img.naturalHeight || img.height;
    tctx.drawImage(img, 0, 0);

    const { width, height } = temp;
    const imageData = tctx.getImageData(0, 0, width, height);
    const data = imageData.data;

    const isNearWhite = (r, g, b) => r > 245 && g > 245 && b > 245; // kenar beyazı

    let minX = width, minY = height, maxX = -1, maxY = -1;
    for (let y = 0; y < height; y++) {
      const row = y * width * 4;
      for (let x = 0; x < width; x++) {
        const i = row + x * 4;
        const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
        // Tam beyaz olmayan ya da saydam olmayan pikseli içerik kabul et
        if (a > 0 && !isNearWhite(r, g, b)) {
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
        }
      }
    }

    // Tüm resim beyazsa orijinali döndür
    if (maxX < 0 || maxY < 0) return img;

    const cropW = Math.max(1, maxX - minX + 1);
    const cropH = Math.max(1, maxY - minY + 1);
    const cropped = document.createElement('canvas');
    const cctx = cropped.getContext('2d');
    cropped.width = cropW;
    cropped.height = cropH;
    cctx.drawImage(temp, -minX, -minY);
    return cropped; // canvas nesnesi drawImage ile kaynak olarak kullanılabilir
  };

  // Ortalanmış ve keskin çizim fonksiyonu
  const drawCentered = (img) => {
    const canvas = canvasRef.current;
    if (!canvas || !img) return;
    const ctx = canvas.getContext('2d');
    // Kenar haleleri azaltmak için yeniden örneklemeyi kapat
    ctx.imageSmoothingEnabled = false;

    // Ekrandaki gerçek boyutları kullan (CSS boyutu)
    const displayW = canvas.clientWidth || window.innerWidth;
    const displayH = canvas.clientHeight || window.innerHeight;

    // Yüksek DPI ekranlarda keskinlik
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.max(1, Math.floor(displayW * dpr));
    canvas.height = Math.max(1, Math.floor(displayH * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Arkaplanı temizle (şeffaf bırak)
    ctx.clearRect(0, 0, displayW, displayH);

    // Görsel adına göre küçük optimizasyonlar
    const selectedImage = actualImageSrc || defaultImage;
    const isFlower = /cicek/i.test(selectedImage);
    const isCicek2 = /cicek2/i.test(selectedImage);
    const paddingRatio = isFlower ? 0.0 : 0.01; // daha büyük görüntü için boşluk azaltıldı
    const availW = displayW * (1 - paddingRatio * 2);
    const availH = displayH * (1 - paddingRatio * 2);
    let scale = Math.min(availW / img.width, availH / img.height);
    const drawW = img.width * scale;
    const drawH = img.height * scale;
    
    // Ortalama hesaplama
    const offsetX = (displayW - drawW) / 2;
    const offsetY = (displayH - drawH) / 2;
    
    // Görüntüyü çiz - cicek2 için pixel-perfect
    if (isCicek2) {
      ctx.drawImage(img, Math.round(offsetX), Math.round(offsetY), Math.round(drawW), Math.round(drawH));
    } else {
      ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const img = new Image();

    img.onload = () => {
      // Kırpma kaldırıldı; görseli doğrudan çiz
      imageRef.current = img;
      drawCentered(img);
      setIsImageLoaded(true);
    };

    const src = actualImageSrc || defaultImage;
    if (!src) {
      // Yüklenecek görsel yoksa boş bırak
      setIsImageLoaded(true);
    } else {
      setIsImageLoaded(false);
      img.src = src;
    }

    // Yeniden boyutlandırmada yeniden çiz
    const handleResize = () => {
      if (imageRef.current) drawCentered(imageRef.current);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [imageSrc]);

  // Interstitial ad - artık zamana dayalı değil, kullanıcı aksiyonlarına dayalı
  // (kaydetme, next, masal kitabı butonlarında gösterilecek)

  // Hızlı scanline flood fill
  const floodFill = (startX, startY, newColor) => {
    if (isFillingRef.current) return;
    isFillingRef.current = true;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    // For undo, store a copy of the current image (single step)
    try {
      undoImageRef.current = new ImageData(new Uint8ClampedArray(imageData.data), imageData.width, imageData.height);
    } catch (e) {
      // Eski tarayıcılar için yedek
      undoImageRef.current = ctx.getImageData(0, 0, canvas.width, canvas.height);
    }
    const data = imageData.data;
    
    // Başlangıç pikselini al ve sınırları kontrol et
    let sx = Math.floor(startX);
    let sy = Math.floor(startY);
    const width = canvas.width;
    const height = canvas.height;
    
    // Koordinatları sınırlar içinde tut
    sx = Math.max(0, Math.min(width - 1, sx));
    sy = Math.max(0, Math.min(height - 1, sy));
    let startIndex = (sy * width + sx) * 4;
    let startR = data[startIndex];
    let startG = data[startIndex + 1];
    let startB = data[startIndex + 2];
    let startA = data[startIndex + 3];
    
    // Do not paint when clicking transparent area
    if (startA === 0) {
      isFillingRef.current = false;
      return;
    }
    
    console.log(`Başlangıç rengi: R:${startR}, G:${startG}, B:${startB}, A:${startA}`);
    
    // Yeni rengi RGB'ye çevir
    const newR = parseInt(newColor.slice(1, 3), 16);
    const newG = parseInt(newColor.slice(3, 5), 16);
    const newB = parseInt(newColor.slice(5, 7), 16);
    
    // Eğer başlangıç rengi ile yeni renk aynıysa işlem yapma
    if (startR === newR && startG === newG && startB === newB) {
      isFillingRef.current = false;
      return;
    }
    
    // Eğer siyah çizgiye tıklandıysa, yakın çevrede boyanabilir piksel ara
    const isBlackish = (r, g, b) => r < 60 && g < 60 && b < 60;
    if (isBlackish(startR, startG, startB)) {
      const maxRadius = 20; // daha geniş arama alanı
      let found = false;
      for (let r = 1; r <= maxRadius && !found; r++) {
        // üst ve alt satırlar
        const yTop = sy - r;
        const yBottom = sy + r;
        for (let x = sx - r; x <= sx + r && !found; x++) {
          if (x >= 0 && x < width) {
            if (yTop >= 0) {
              const ii = (yTop * width + x) * 4;
              const rr = data[ii];
              const gg = data[ii + 1];
              const bb = data[ii + 2];
              if (!isBlackish(rr, gg, bb)) { sx = x; sy = yTop; startIndex = ii; startR = rr; startG = gg; startB = bb; startA = data[ii + 3]; found = true; break; }
            }
            if (yBottom < height) {
              const ii2 = (yBottom * width + x) * 4;
              const rr2 = data[ii2];
              const gg2 = data[ii2 + 1];
              const bb2 = data[ii2 + 2];
              if (!isBlackish(rr2, gg2, bb2)) { sx = x; sy = yBottom; startIndex = ii2; startR = rr2; startG = gg2; startB = bb2; startA = data[ii2 + 3]; found = true; break; }
            }
          }
        }
        // sol ve sağ sütunlar
        for (let y = sy - r; y <= sy + r && !found; y++) {
          if (y >= 0 && y < height) {
            const xLeft = sx - r;
            if (xLeft >= 0) {
              const ii3 = (y * width + xLeft) * 4;
              const rr3 = data[ii3];
              const gg3 = data[ii3 + 1];
              const bb3 = data[ii3 + 2];
              if (!isBlackish(rr3, gg3, bb3)) { sx = xLeft; sy = y; startIndex = ii3; startR = rr3; startG = gg3; startB = bb3; startA = data[ii3 + 3]; found = true; break; }
            }
            const xRight = sx + r;
            if (xRight < width) {
              const ii4 = (y * width + xRight) * 4;
              const rr4 = data[ii4];
              const gg4 = data[ii4 + 1];
              const bb4 = data[ii4 + 2];
              if (!isBlackish(rr4, gg4, bb4)) { sx = xRight; sy = y; startIndex = ii4; startR = rr4; startG = gg4; startB = bb4; startA = data[ii4 + 3]; found = true; break; }
            }
          }
        }
      }
      if (!found) {
        isFillingRef.current = false;
        return;
      }
    }
    
    // Beyaz alanlar boyanabilir; sadece siyah çizgileri koru
    
    // Yardımcı: verilen tohumla doldur ve boyanan piksel sayısını döndür
    const runFill = (seedX, seedY, tol) => {
      const matchesStartColor = (idx) => {
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        const a = data[idx + 3];
        const manhattan = Math.abs(r - startR) + Math.abs(g - startG) + Math.abs(b - startB);
        return manhattan <= tol && Math.abs(a - startA) <= 40;
      };
      
      const totalPixels = width * height;
      const stack = new Uint32Array(totalPixels);
      const visited = new Uint8Array(totalPixels);
      const paintedMask = new Uint8Array(totalPixels);
      const borderCandidates = new Set();
      let top = 0;
      let painted = 0;
      const startLinear2 = seedY * width + seedX;
      stack[top++] = startLinear2;
      visited[startLinear2] = 1;
      
      while (top > 0) {
        const p = stack[--top];
        const y = Math.floor(p / width);
        const x = p - y * width;
        const idx = p * 4;
        if (!matchesStartColor(idx)) continue;
        
        data[idx] = newR;
        data[idx + 1] = newG;
        data[idx + 2] = newB;
        data[idx + 3] = 255;
        painted++;
        paintedMask[p] = 1;
        
        const left = p - 1;
        const right = p + 1;
        const up = p - width;
        const down = p + width;
        if (x > 0) {
          if (!visited[left]) { visited[left] = 1; stack[top++] = left; }
        }
        if (x < width - 1) {
          if (!visited[right]) { visited[right] = 1; stack[top++] = right; }
        }
        if (y > 0) {
          if (!visited[up]) { visited[up] = 1; stack[top++] = up; }
        }
        if (y < height - 1) {
          if (!visited[down]) { visited[down] = 1; stack[top++] = down; }
        }

        // Sınır yumuşatma için yakın beyaz piksel adayları topla
        const pushIfCandidate = (q) => {
          if (q < 0 || q >= totalPixels) return;
          const qIdx = q * 4;
          const rr = data[qIdx];
          const gg = data[qIdx + 1];
          const bb = data[qIdx + 2];
          // Beyaz/çok açık gri ama siyah çizgi değilse
          if (!(rr < 60 && gg < 60 && bb < 60)) {
            if (rr > 235 && gg > 235 && bb > 235) borderCandidates.add(q);
          }
        };
        // 8 komşu
        if (x > 0) pushIfCandidate(left);
        if (x < width - 1) pushIfCandidate(right);
        if (y > 0) pushIfCandidate(up);
        if (y < height - 1) pushIfCandidate(down);
        if (x > 0 && y > 0) pushIfCandidate(p - 1 - width);
        if (x < width - 1 && y > 0) pushIfCandidate(p + 1 - width);
        if (x > 0 && y < height - 1) pushIfCandidate(p - 1 + width);
        if (x < width - 1 && y < height - 1) pushIfCandidate(p + 1 + width);
      }

      // Halo temizleme: aday beyaz komşuları da doldur
      borderCandidates.forEach((q) => {
        if (paintedMask[q]) return;
        const qi = q * 4;
        const rr = data[qi];
        const gg = data[qi + 1];
        const bb = data[qi + 2];
        // siyah çizgi değil ve neredeyse beyazsa renkle
        if (!(rr < 60 && gg < 60 && bb < 60) && rr > 235 && gg > 235 && bb > 235) {
          data[qi] = newR;
          data[qi + 1] = newG;
          data[qi + 2] = newB;
          data[qi + 3] = 255;
        }
      });
      return painted;
    };

    // 1) Normal toleransla dene
    let paintedCount = runFill(sx, sy, 90);
    
    // 2) Boyanmadıysa yakın çevreden alternatif tohum bul
    if (paintedCount === 0) {
      let altFound = false;
      for (let r = 1; r <= 20 && !altFound; r++) {
        for (let yy = sy - r; yy <= sy + r && !altFound; yy++) {
          if (yy < 0 || yy >= height) continue;
          for (let xx = sx - r; xx <= sx + r && !altFound; xx++) {
            if (xx < 0 || xx >= width) continue;
            const ii = (yy * width + xx) * 4;
            const rr = data[ii];
            const gg = data[ii + 1];
            const bb = data[ii + 2];
            if (!(rr < 60 && gg < 60 && bb < 60)) {
              startR = rr; startG = gg; startB = bb; startA = data[ii + 3];
              paintedCount = runFill(xx, yy, 96);
              altFound = paintedCount > 0;
            }
          }
        }
      }
    }

    // 3) Hâlâ yoksa daha yüksek toleransla son bir deneme
    if (paintedCount === 0) {
      paintedCount = runFill(sx, sy, 120);
    }

    ctx.putImageData(imageData, 0, 0);
    isFillingRef.current = false;
  };

  const handleCanvasClick = (e) => {
    if (!isImageLoaded || isFillingRef.current) return;
    
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    
    // Koordinatları canvas sınırları içinde tutun
    const clampedX = Math.max(0, Math.min(canvas.width - 1, x));
    const clampedY = Math.max(0, Math.min(canvas.height - 1, y));

    // Instant painting - no loading indicator
    floodFill(clampedX, clampedY, selectedColor);
  };

  const resetImage = () => {
    if (!imageRef.current) return;
    drawCentered(imageRef.current);
  };

  const saveArtwork = () => {
    try {
      const canvas = canvasRef.current;
      if (!canvas) {
        console.warn('Canvas not available - save cancelled');
        return;
      }
      
      // Şeffaf alanları beyaza çevirip düzleştirerek dışa aktır
      const exportCanvas = document.createElement('canvas');
      exportCanvas.width = canvas.width;
      exportCanvas.height = canvas.height;
      
      const exctx = exportCanvas.getContext('2d', { alpha: false });
      if (!exctx) {
        console.warn('Export canvas context alınamadı');
        return;
      }
      
      exctx.fillStyle = '#ffffff';
      exctx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
      exctx.drawImage(canvas, 0, 0);
      
      // Save as JPEG: some devices show dark miniatures for PNG + transparency
      const imageData = exportCanvas.toDataURL('image/jpeg', 0.92);
      
      // Save inside game
      if (onSaveArtwork) {
        onSaveArtwork(imageData);
        
        // Show save message
        setShowSaveMessage(true);
        setTimeout(() => setShowSaveMessage(false), 2000); // 2 saniye sonra kaldır
        
        // Kaydedildiğinde reklam göster (70% ihtimalle)
        setTimeout(() => {
          AdMobService.showInterstitialRandomly(0.7)
            .catch(error => console.log('Save ad error (ignored):', error));
        }, 500); // Kısa bir gecikme ile UI'dan bağımsız
      }
    } catch (error) {
      console.error('Save error:', error);
      // Hata durumunda kullanıcıya bilgi ver
      alert('Resim kaydedilirken bir hata oluştu.');
    }
  };

  const undoLastAction = () => {
    try {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (undoImageRef.current) {
        ctx.putImageData(undoImageRef.current, 0, 0);
        // Single-step undo: clear after one use
        undoImageRef.current = null;
      }
    } catch (err) {
      // silently pass on undo problems
    }
  };

  return (
    <div 
      className={`coloring-screen ${isFairyTale ? 'fairy-tale-mode' : ''}`}
      style={{
        background: 'linear-gradient(180deg, #f9fbff 0%, #eef3ff 100%)'
      }}
    >
      {onBack && (
        <button className="floating-back" onClick={handleBack} title={t('back')}>⟵</button>
      )}
      
      {/* Save Button */}
      <button className="floating-save" onClick={() => {
        playEnterSound();
        saveArtwork();
      }} title={t('save')}>
        ✓
      </button>
      {/* Clear/Reset Button */}
      <button className="floating-clear" onClick={() => {
        playEnterSound();
        resetImage();
      }} title={t('clear')}>
        🗑️
      </button>
      {/* Undo Button */}
      <button className="floating-undo" onClick={() => {
        playEnterSound();
        undoLastAction();
      }} title={t('undo')}>
        ↶
      </button>
      
      {/* Masal Hikayesi Butonu - sadece masal modunda - en altta */}
      {isFairyTale && (
        <button className="floating-story" onClick={() => {
          playEnterSound();
          // Masal kitabına tıklandığında reklam göster (80% ihtimalle)
          setTimeout(() => {
            AdMobService.showInterstitialRandomly(0.8)
              .catch(error => console.log('Story ad error (ignored):', error));
          }, 300);
          setShowStoryModal(true);
        }} title={t('story')}>
          📖
        </button>
      )}
      
      {/* İleri Butonu - Diğer butonların altında */}
      {onNextTemplate && (
        <button className="floating-next" onClick={() => {
          playEnterSound();
          // Next'e tıklandığında reklam göster (60% ihtimalle)
          setTimeout(() => {
            AdMobService.showInterstitialRandomly(0.6)
              .catch(error => console.log('Next ad error (ignored):', error));
          }, 300);
          onNextTemplate();
        }} title={t('nextTemplate')}>
          ➡️
        </button>
      )}
      
      {/* Save Success Message */}
      {showSaveMessage && (
        <div className="save-message">
          <span>{t('saved_message')}</span>
        </div>
      )}
      {/* Bu sayfada üst araç çubuğu yok */}

      {/* Main Content */}
      <main className="coloring-main">
        {/* Frame Container */}
        <div className="frame-container">
          <div className={`canvas-container ${actualImageSrc.includes('cicek2') ? 'cicek2-centered' : ''}`}>
            <canvas
              ref={canvasRef}
              onClick={handleCanvasClick}
              onDoubleClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
              className={`coloring-canvas ${actualImageSrc.includes('cicek2') ? 'cicek2-optimized' : ''}`}
              style={{ cursor: 'crosshair' }}
            />
            
            {/* Sadece ilk yüklenirken loading göster */}
            {!isImageLoaded && (
              <div className="loading-overlay">
                <div className="loading-spinner"></div>
                <p>{t('imageLoading')}</p>
              </div>
            )}
          </div>
        </div>

        {/* Color Brushes - Sağ tarafta kaydırılabilir fırça alanı */}
        <div className="brush-scroll-area">
          <div className="color-brushes-container">
            {/* Daha fazla fırça için renkleri çoğalt */}
            {[...Array(10)].map((_, groupIndex) => 
              colors.map((color, index) => (
                <div
                  key={`${groupIndex}-${color}`}
                  className={`color-brush ${selectedColor === color ? 'selected' : ''}`}
                  onClick={() => {
                    playEnterSound();
                    setSelectedColor(color);
                  }}
                  title={`Renk: ${color} (Grup ${groupIndex + 1})`}
                >
                  <div className="brush-wrapper">
                    <img 
                      src={brushImage} 
                      alt="Fırça" 
                      className="brush-image"
                      style={{ 
                        filter: `hue-rotate(${getHueRotation(color)}deg) saturate(1.5) brightness(0.9)`,
                      }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
        
      </main>

      {/* Hikaye Modal */}
      {showStoryModal && isFairyTale && (
        <div className="story-modal-overlay" onClick={() => {
          setShowStoryModal(false);
          // Modal kapatıldığında reklam göster (100% ihtimalle)
          setTimeout(() => {
            AdMobService.showInterstitialRandomly(1.0)
              .catch(error => console.log('Story close ad error (ignored):', error));
          }, 500);
        }}>
          <div className="story-modal" onClick={(e) => e.stopPropagation()}>
            <div className="story-header">
              <h2 className="story-title">{getStoryFromImage(imageSrc)?.title || '✨ Büyülü Hikaye'}</h2>
              <button 
                className="story-close" 
                onClick={() => {
                  playExitSound();
                  setShowStoryModal(false);
                  // Modal kapatıldığında reklam göster (100% ihtimalle)
                  setTimeout(() => {
                    AdMobService.showInterstitialRandomly(1.0)
                      .catch(error => console.log('Story close ad error (ignored):', error));
                  }, 500);
                }}
              >
                ✕
              </button>
            </div>
            <div className="story-content">
              <div className="story-text">
                {getStoryFromImage(imageSrc)?.story || 'Bu güzel resmin içinde sihirli bir hikaye saklı...'}
              </div>
              <div className="story-footer">
                <span className="story-magic">✨ {t('continueColoring')} ✨</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ColoringScreen;
