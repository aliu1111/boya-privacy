import React, { useState, useRef, useEffect } from 'react';
import HomeScreen from './components/HomeScreen';
import PaintingCanvas from './components/PaintingCanvas';
import TemplateCanvas from './components/TemplateCanvas';
import ColoringScreen from './components/ColoringScreen';
import ColoringSelect from './components/ColoringSelect';
import './App.css';
import PuzzleSelect from './components/PuzzleSelect';
import PuzzleGame from './components/PuzzleGame';
import LoadingTransition from './components/LoadingTransition';
import Gallery from './components/Gallery';
import SplashScreen from './components/SplashScreen';
import { useLanguage } from './i18n';
import AdMobService from './services/AdMobService';
// Masal boyama resimleri dinamik olarak yüklenecek
import gameMusic from './assets/homeses/homeses.mp3';

function App() {
  const { t } = useLanguage();
  const [currentScreen, setCurrentScreen] = useState('splash');
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [selectedColoringImage, setSelectedColoringImage] = useState(null);
  const [isFairyTaleMode, setIsFairyTaleMode] = useState(false);
  const [customColoringImages, setCustomColoringImages] = useState(null);
  const [masterVolume, setMasterVolume] = useState(0.7);
  const [isMuted, setIsMuted] = useState(false);
  const [selectedPuzzleImage, setSelectedPuzzleImage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [savedArtworks, setSavedArtworks] = useState([]);
  const [puzzleCounter, setPuzzleCounter] = useState(0); // Her 2 puzzle'da bir reklam için
  
  // Oyun müziği için ref
  const gameMusicRef = useRef(null);

  // Oyun müziğini başlat ve sürekli çal
  useEffect(() => {
    if (!gameMusicRef.current) {
      gameMusicRef.current = new Audio(gameMusic);
      gameMusicRef.current.loop = true;
    }
    
    const audio = gameMusicRef.current;
    audio.volume = isMuted ? 0 : Math.min(1, Math.max(0, masterVolume));
    
    // Splash screen'den sonra müziği başlat
    if (currentScreen !== 'splash') {
      const tryPlay = async () => {
        try { 
          await audio.play(); 
        } catch (err) { 
          // Autoplay engellenirse sessiz geç
          console.log('Oyun müziği autoplay engellendi');
        }
      };
      tryPlay();
    } else {
      // Splash screen'de müziği durdur
      try { 
        audio.pause(); 
      } catch (err) {}
    }
    
    return () => {
      // Component unmount olduğunda müziği durdur
      try { 
        audio.pause(); 
      } catch (err) {}
    };
  }, [masterVolume, isMuted, currentScreen]);

  // AdMob initialization
  useEffect(() => {
    const initAds = async () => {
      try {
        await AdMobService.initialize();
        console.log('AdMob service initialized');
      } catch (error) {
        console.error('AdMob init failed:', error);
      }
    };
    initAds();

    return () => {
      try {
        AdMobService.removeBanner();
      } catch (error) {
        console.error('AdMob cleanup failed:', error);
      }
    };
  }, []);

  // Banner yönetimi - ekran değişiminde
  // ⛔ SERBEST BOYAMA (freemode) SAYFASINDA BANNER YOK!
  useEffect(() => {
    const manageBanner = async () => {
      try {
        // Sadece ana sayfalarda banner göster
        if (currentScreen === 'home' || currentScreen === 'coloringselect' || 
            currentScreen === 'puzzleselect' || currentScreen === 'fairytaleselect') {
          await AdMobService.showBanner();
        } else {
          // Diğer sayfalarda (freemode, coloring, template, gallery, vb.) banner GİZLE
          await AdMobService.hideBanner();
        }
      } catch (error) {
        console.error('Banner management error:', error);
      }
    };
    manageBanner();
  }, [currentScreen]);

  // 🌈 Tatlı loading ile sayfa geçişi
  const navigateWithLoading = (targetScreen, message, delay = 2000) => {
    // Önce loader'ı göster, sonraki çizimde ekranı değiştir
    setIsLoading(true);
    setLoadingMessage(message);
    requestAnimationFrame(() => {
      setTimeout(() => {
        setCurrentScreen(targetScreen);
        setIsLoading(false);
      }, delay);
    });
  };

  const handleStartFreeMode = () => {
    navigateWithLoading('freemode', t('preparingFreePaint'));
  };

  const handleSelectTemplate = (template) => {
    setSelectedTemplate(template);
    setCurrentScreen('template');
  };

  const handleStartColoring = () => {
    setIsFairyTaleMode(false);
    setCustomColoringImages(null);
    setCurrentScreen('coloring-select');
  };

  const handleStartFairyTaleColoring = () => {
    setCustomColoringImages(null);
    const randomFairyTaleImage = getRandomFairyTaleImage();
    setSelectedColoringImage(randomFairyTaleImage);
    setIsFairyTaleMode(true);
    navigateWithLoading('coloring', t('preparingFairyTale'));
    
    // 2 saniye sonra geçiş reklamı göster
    setTimeout(() => {
      AdMobService.showInterstitialRandomly(1.0)
        .catch(error => console.log('Fairy tale ad error (ignored):', error));
    }, 2000);
  };

  const handleNextTemplate = () => {
    if (isFairyTaleMode) {
      // Masal modunda random masal resmi seç
      const randomFairyTaleImage = getRandomFairyTaleImage();
      setSelectedColoringImage(randomFairyTaleImage);
    } else {
      // In normal mode select a random coloring image
      try {
        const ctx = require.context('./assets/boyama', false, /\.(png|jpe?g|webp)$/i);
        const keys = ctx.keys();
        const randomIndex = Math.floor(Math.random() * keys.length);
        const randomImage = ctx(keys[randomIndex]);
        setSelectedColoringImage(randomImage);
      } catch (e) {
        console.error('Failed to select coloring image:', e);
      }
    }
    navigateWithLoading('coloring', t('loadingNewImage'));
  };

  const handlePickColoringImage = (imgSrc) => {
    setSelectedColoringImage(imgSrc);
    navigateWithLoading('coloring', t('openingPage'));
  };

  const handleStartPuzzle = () => {
    // Puzzle seçim ekranına gir (reklam yok)
    setCurrentScreen('puzzle-select');
  };

  const handleStartPuzzleGame = (img) => {
    setSelectedPuzzleImage(img);
    navigateWithLoading('puzzle-game', t('preparingPuzzle'));
  };

  // Random puzzle seçme fonksiyonu
  const getRandomPuzzleImage = () => {
    try {
      const ctx = require.context('./assets/puzzle', false, /\.(png|jpe?g|webp)$/i);
      const keys = ctx.keys();
      const randomIndex = Math.floor(Math.random() * keys.length);
      return ctx(keys[randomIndex]);
    } catch (e) {
      return null;
    }
  };

  // Random masal boyama resmi seçme fonksiyonu
  const getRandomFairyTaleImage = () => {
    try {
      const ctx = require.context('./assets/masal boyama', false, /\.(png|jpe?g|webp)$/i);
      const keys = ctx.keys();
      const randomIndex = Math.floor(Math.random() * keys.length);
      return ctx(keys[randomIndex]);
    } catch (e) {
      return null;
    }
  };

  const handleNextPuzzle = () => {
    const newPuzzleImage = getRandomPuzzleImage();
    if (newPuzzleImage) {
      // Counter'ı artır
      const newCount = puzzleCounter + 1;
      setPuzzleCounter(newCount);
      
      // Her 2 puzzle'da bir reklam göster
      if (newCount % 2 === 0) {
        console.log(`🎯 Puzzle ${newCount}: Reklam gösteriliyor`);
        setTimeout(() => {
          AdMobService.showInterstitialRandomly(1.0)
            .catch(error => console.log('Puzzle ad error (ignored):', error));
        }, 500);
      } else {
        console.log(`⏭️ Puzzle ${newCount}: Reklam atlandı (sonraki puzzle'da gösterilecek)`);
      }
      
      setSelectedPuzzleImage(newPuzzleImage);
      navigateWithLoading('puzzle-game', t('loadingNewPuzzle'));
    }
  };

  const handleBackToHome = () => {
    // On back, show a brief loading then open home
    setSelectedTemplate(null);
    setSelectedColoringImage(null);
    setIsFairyTaleMode(false);
    setCustomColoringImages(null);
    setSelectedPuzzleImage(null);
    navigateWithLoading('home', t('loading'), 1200);
  };

  const handleBackFromPuzzle = () => {
    // Puzzle oyunundan çık (reklam yok)
    handleBackToHome();
  };

  // Splash screen tamamlandığında kısa loading ile home'a geç
  const handleSplashComplete = () => {
    // Kısa bir loading ile yumuşak geçiş
    navigateWithLoading('home', t('preparing'), 1300);
  };

  const handleOpenGallery = () => {
    navigateWithLoading('gallery', t('openingGallery'), 1000);
  };

  // Resim kaydetme fonksiyonu
  const handleSaveArtwork = (imageData) => {
    const newArtwork = {
      id: Date.now(),
      imageData: imageData,
      timestamp: new Date().toLocaleString(
        navigator.language || 'tr-TR',
        { 
          year: 'numeric', 
          month: '2-digit', 
          day: '2-digit', 
          hour: '2-digit', 
          minute: '2-digit' 
        }
      )
    };
    setSavedArtworks(prev => [newArtwork, ...prev]); // Yeni resmi başa ekle
  };

  const renderCurrentScreen = () => {
    switch (currentScreen) {
      case 'splash':
        return <SplashScreen onComplete={handleSplashComplete} />;
      case 'home':
        return (
          <HomeScreen 
            onStartFreeMode={handleStartFreeMode}
            onSelectTemplate={handleSelectTemplate}
            onStartColoring={handleStartColoring}
            onStartFairyTaleColoring={handleStartFairyTaleColoring}
            onStartPuzzle={handleStartPuzzle}
            volume={masterVolume}
            muted={isMuted}
            onChangeVolume={setMasterVolume}
            onToggleMute={setIsMuted}
            savedArtworks={savedArtworks}
            onOpenGallery={handleOpenGallery}
          />
        );
      case 'freemode':
        return (
          <PaintingCanvas 
            onBack={handleBackToHome} 
            onSaveArtwork={handleSaveArtwork}
            muted={isMuted}
            volume={masterVolume}
          />
        );
      case 'template':
        return (
          <TemplateCanvas 
            template={selectedTemplate}
            onBack={handleBackToHome}
          />
        );
      case 'coloring-select':
        return (
          <ColoringSelect 
            onBack={handleBackToHome} 
            onSelect={handlePickColoringImage} 
            images={customColoringImages || undefined}
            muted={isMuted}
            volume={masterVolume}
          />
        );
      case 'puzzle-select':
        return (
          <PuzzleSelect 
            onBack={handleBackToHome} 
            onSelect={handleStartPuzzleGame} 
            muted={isMuted}
            volume={masterVolume}
          />
        );
      case 'puzzle-game':
        return (
          <PuzzleGame 
            onBack={handleBackFromPuzzle} 
            imageSrc={selectedPuzzleImage}
            onNextPuzzle={handleNextPuzzle}
            muted={isMuted}
            volume={masterVolume}
          />
        );
      case 'coloring':
        return (
          <ColoringScreen 
            onBack={handleBackToHome} 
            imageSrc={selectedColoringImage} 
            isFairyTale={isFairyTaleMode}
            muted={isMuted}
            volume={masterVolume}
            onSaveArtwork={handleSaveArtwork}
            onNextTemplate={handleNextTemplate}
          />
        );
      case 'gallery':
        return (
          <Gallery 
            onBack={handleBackToHome} 
            savedArtworks={savedArtworks}
            muted={isMuted}
            volume={masterVolume}
          />
        );
      default:
        return (
          <HomeScreen 
            onStartFreeMode={handleStartFreeMode}
            onSelectTemplate={handleSelectTemplate}
            onStartColoring={handleStartColoring}
            onStartFairyTaleColoring={handleStartFairyTaleColoring}
            onStartPuzzle={handleStartPuzzle}
            volume={masterVolume}
            muted={isMuted}
            onChangeVolume={setMasterVolume}
            onToggleMute={setIsMuted}
          />
        );
    }
  };

  return (
    <>
      {renderCurrentScreen()}
      <LoadingTransition 
        isVisible={isLoading} 
        message={loadingMessage} 
      />
    </>
  );
}

export default App;
