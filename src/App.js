import React, { useState } from 'react';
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
import elsaImage from './assets/masal boyama/masal boyama1.png.jpg';

function App() {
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
    navigateWithLoading('freemode', 'Serbest boyama hazırlanıyor...');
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
    setSelectedColoringImage(elsaImage);
    setIsFairyTaleMode(true);
    navigateWithLoading('coloring', 'Masal boyama hazırlanıyor...');
  };

  const handlePickColoringImage = (imgSrc) => {
    setSelectedColoringImage(imgSrc);
    navigateWithLoading('coloring', 'Boyama sayfası açılıyor...');
  };

  const handleStartPuzzle = () => {
    setCurrentScreen('puzzle-select');
  };

  const handleStartPuzzleGame = (img) => {
    setSelectedPuzzleImage(img);
    navigateWithLoading('puzzle-game', 'Puzzle hazırlanıyor...');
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

  const handleNextPuzzle = () => {
    const newPuzzleImage = getRandomPuzzleImage();
    if (newPuzzleImage) {
      setSelectedPuzzleImage(newPuzzleImage);
      navigateWithLoading('puzzle-game', 'Yeni puzzle yükleniyor...');
    }
  };

  const handleBackToHome = () => {
    // Geri dönüşte önce kısa bir loading göster, sonra ana sayfayı aç
    setSelectedTemplate(null);
    setSelectedColoringImage(null);
    setIsFairyTaleMode(false);
    setCustomColoringImages(null);
    setSelectedPuzzleImage(null);
    navigateWithLoading('home', 'Loading...', 1200);
  };

  // Splash screen tamamlandığında home'a geç
  const handleSplashComplete = () => {
    setCurrentScreen('home');
  };

  const handleOpenGallery = () => {
    navigateWithLoading('gallery', 'Galeri açılıyor...', 1000);
  };

  // Resim kaydetme fonksiyonu
  const handleSaveArtwork = (imageData) => {
    const newArtwork = {
      id: Date.now(),
      imageData: imageData,
      timestamp: new Date().toLocaleString()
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
            onBack={handleBackToHome} 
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
