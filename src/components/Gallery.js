import React from 'react';
import './Gallery.css';
// Ses efektleri
import exitSound from '../assets/giris cıkıs ses/cıkıs.mp3';
import enterSound from '../assets/giris cıkıs ses/giris.mp3';

const Gallery = ({ onBack, savedArtworks = [], muted = false, volume = 0.7 }) => {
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

  // Modal state for image zoom
  const [selectedImage, setSelectedImage] = React.useState(null);

  const handleImageClick = (imageData, index) => {
    playEnterSound();
    setSelectedImage({ imageData, index });
  };

  const closeModal = () => {
    playExitSound();
    setSelectedImage(null);
  };

  return (
    <div className="gallery-container">
      {/* Animated Background */}
      <div className="gallery-background">
        <div className="floating-shapes">
          <div className="shape shape-1"></div>
          <div className="shape shape-2"></div>
          <div className="shape shape-3"></div>
          <div className="shape shape-4"></div>
          <div className="shape shape-5"></div>
        </div>
      </div>

      {/* Header */}
      <div className="gallery-header">
        <button className="gallery-back-btn" onClick={handleBack}>
          <span className="back-icon">←</span>
          <span className="back-text">Geri</span>
        </button>
        <div className="gallery-title-section">
          <h1 className="gallery-title">
            Galeri
          </h1>
        </div>
        <div className="gallery-stats">
          <div className="stats-number">{savedArtworks.length}</div>
          <div className="stats-label">eser</div>
        </div>
      </div>

      {/* Content */}
      <div className="gallery-content">
        {savedArtworks.length === 0 ? (
          <div className="empty-gallery">
            <div className="empty-illustration">
              <div className="empty-frame">
                <div className="frame-border"></div>
                <div className="frame-content">
                  <div className="palette-icon">🎨</div>
                  <div className="brush-strokes">
                    <div className="stroke stroke-1"></div>
                    <div className="stroke stroke-2"></div>
                    <div className="stroke stroke-3"></div>
                  </div>
                </div>
              </div>
            </div>
            <div className="empty-content">
              <h2 className="empty-title">Henüz hiç eser yok</h2>
              <p className="empty-description">
                Boyama yaparken <span className="highlight">kaydet</span> butonuna basarak 
                eserlerini buraya kaydedebilirsin!
              </p>
              <div className="empty-tip">
                <span className="tip-icon">💡</span>
                <span>İlk eserini oluşturmaya başla!</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="artworks-section">
            <div className="section-header">
              <h2 className="section-title">Koleksiyonum</h2>
              <div className="section-line"></div>
            </div>
            <div className="artworks-grid">
              {savedArtworks.map((artwork, index) => (
                <div key={artwork.id} className="artwork-card" style={{'--delay': `${index * 0.1}s`}}>
                  <div className="card-glow"></div>
                  <div 
                    className="artwork-image-container"
                    onClick={() => handleImageClick(artwork.imageData, index)}
                  >
                    <img 
                      src={artwork.imageData} 
                      alt={`Eser ${index + 1}`}
                      className="artwork-image"
                    />
                    <div className="artwork-overlay">
                      <div className="overlay-content">
                        <div className="zoom-hint">
                          <span className="zoom-icon">🔍</span>
                          <span className="zoom-text">Yakınlaştır</span>
                        </div>
                      </div>
                    </div>
                    <div className="artwork-number">#{index + 1}</div>
                  </div>
                  <div className="artwork-info">
                    <h3 className="artwork-title">Sanat Eseri #{index + 1}</h3>
                    <p className="artwork-date">{artwork.timestamp}</p>
                    <div className="artwork-badge">
                      <span className="badge-icon">✨</span>
                      <span className="badge-text">Özgün</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Image Modal */}
      {selectedImage && (
        <div className="image-modal" onClick={closeModal}>
          <button className="modal-close" onClick={closeModal}>
            <span>×</span>
          </button>
          <img 
            src={selectedImage.imageData} 
            alt={`Eser ${selectedImage.index + 1}`}
            className="modal-image"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
};

export default Gallery;

