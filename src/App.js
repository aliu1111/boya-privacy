import React, { useState } from 'react';
import HomeScreen from './components/HomeScreen';
import PaintingCanvas from './components/PaintingCanvas';
import TemplateCanvas from './components/TemplateCanvas';
import ColoringScreen from './components/ColoringScreen';
import './App.css';

function App() {
  const [currentScreen, setCurrentScreen] = useState('home');
  const [selectedTemplate, setSelectedTemplate] = useState(null);

  const handleStartFreeMode = () => {
    setCurrentScreen('freemode');
  };

  const handleSelectTemplate = (template) => {
    setSelectedTemplate(template);
    setCurrentScreen('template');
  };

  const handleStartColoring = () => {
    setCurrentScreen('coloring');
  };

  const handleBackToHome = () => {
    setCurrentScreen('home');
    setSelectedTemplate(null);
  };

  const renderCurrentScreen = () => {
    switch (currentScreen) {
      case 'home':
        return (
          <HomeScreen 
            onStartFreeMode={handleStartFreeMode}
            onSelectTemplate={handleSelectTemplate}
            onStartColoring={handleStartColoring}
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
      case 'coloring':
        return (
          <ColoringScreen 
            onBack={handleBackToHome}
          />
        );
      default:
        return (
          <HomeScreen 
            onStartFreeMode={handleStartFreeMode}
            onSelectTemplate={handleSelectTemplate}
            onStartColoring={handleStartColoring}
          />
        );
    }
  };

  return renderCurrentScreen();
}

export default App;
