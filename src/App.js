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
import elsaImage from './assets/masal boyama/masal boyama1.png.jpg';

function App() {
  const [currentScreen, setCurrentScreen] = useState('home');
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [selectedColoringImage, setSelectedColoringImage] = useState(null);
  const [isFairyTaleMode, setIsFairyTaleMode] = useState(false);
  const [customColoringImages, setCustomColoringImages] = useState(null);
  const [masterVolume, setMasterVolume] = useState(0.7);
  const [isMuted, setIsMuted] = useState(false);
  const [selectedPuzzleImage, setSelectedPuzzleImage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');

  // 🌈 Tatlı loading ile sayfa geçişi
  const navigateWithLoading = (targetScreen, message, delay = 2000) => {
    setIsLoading(true);
    setLoadingMessage(message);
    
    setTimeout(() => {
      setCurrentScreen(targetScreen);
      setIsLoading(false);
    }, delay);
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

  const handleBackToHome = () => {
    setCurrentScreen('home');
    setSelectedTemplate(null);
    setSelectedColoringImage(null);
    setIsFairyTaleMode(false);
    setCustomColoringImages(null);
    setSelectedPuzzleImage(null);
  };

  const renderCurrentScreen = () => {
    switch (currentScreen) {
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
          />
        );
      case 'freemode':
        return (
          <PaintingCanvas 
            onBack={handleBackToHome} 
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
