import React, { useState } from 'react';
import HomeScreen from './components/HomeScreen';
import PaintingCanvas from './components/PaintingCanvas';
import TemplateCanvas from './components/TemplateCanvas';
import ColoringScreen from './components/ColoringScreen';
import ColoringSelect from './components/ColoringSelect';
import './App.css';
import PuzzleSelect from './components/PuzzleSelect';
import PuzzleGame from './components/PuzzleGame';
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

  const handleStartFreeMode = () => {
    setCurrentScreen('freemode');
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
    setCurrentScreen('coloring');
  };

  const handlePickColoringImage = (imgSrc) => {
    setSelectedColoringImage(imgSrc);
    setCurrentScreen('coloring');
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
            onStartPuzzle={() => setCurrentScreen('puzzle-select')}
            volume={masterVolume}
            muted={isMuted}
            onChangeVolume={setMasterVolume}
            onToggleMute={setIsMuted}
          />
        );
      case 'freemode':
        return (
          <PaintingCanvas onBack={handleBackToHome} />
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
          <ColoringSelect onBack={handleBackToHome} onSelect={handlePickColoringImage} images={customColoringImages || undefined} />
        );
      case 'puzzle-select':
        return (
          <PuzzleSelect onBack={handleBackToHome} onSelect={(img) => { setSelectedPuzzleImage(img); setCurrentScreen('puzzle-game'); }} />
        );
      case 'puzzle-game':
        return (
          <PuzzleGame onBack={handleBackToHome} imageSrc={selectedPuzzleImage} />
        );
      case 'coloring':
        return (
          <ColoringScreen onBack={handleBackToHome} imageSrc={selectedColoringImage} isFairyTale={isFairyTaleMode} />
        );
      default:
        return (
          <HomeScreen 
            onStartFreeMode={handleStartFreeMode}
            onSelectTemplate={handleSelectTemplate}
            onStartColoring={handleStartColoring}
            onStartFairyTaleColoring={handleStartFairyTaleColoring}
            onStartPuzzle={() => setCurrentScreen('puzzle-select')}
            volume={masterVolume}
            muted={isMuted}
            onChangeVolume={setMasterVolume}
            onToggleMute={setIsMuted}
          />
        );
    }
  };

  return renderCurrentScreen();
}

export default App;
