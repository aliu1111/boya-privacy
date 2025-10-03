import React, { useRef, useEffect, useState } from 'react';
import ColorPalette from './ColorPalette';
import { coloringTemplates } from './ColoringTemplates';
import './TemplateCanvas.css';

const TemplateCanvas = ({ templateId, selectedColor, onSave, onBack }) => {
  const canvasRef = useRef(null);
  const svgRef = useRef(null);
  const [isColoring, setIsColoring] = useState(false);
  const [currentColor, setCurrentColor] = useState(selectedColor || '#FF6B6B');
  const [selectedRegion, setSelectedRegion] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    
    // Set canvas size for landscape orientation
    canvas.width = 1000;
    canvas.height = 600;
    
    // Fill with white background
    context.fillStyle = 'white';
    context.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw the SVG template
    drawTemplate();
  }, [templateId]);

  // Update current color when selectedColor prop changes
  useEffect(() => {
    if (selectedColor) {
      setCurrentColor(selectedColor);
    }
  }, [selectedColor]);

  const drawTemplate = () => {
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    
    setIsLoading(true);
    
    if (templateId && coloringTemplates[templateId]) {
      const templateData = coloringTemplates[templateId];
      
      try {
        // Create SVG element
        const svgElement = document.createElement('div');
        svgElement.innerHTML = templateData.svg;
        const svg = svgElement.querySelector('svg');
        
        if (!svg) {
          console.error('SVG bulunamadı');
          setIsLoading(false);
          return;
        }
        
        // Convert SVG to canvas
        const svgData = new XMLSerializer().serializeToString(svg);
        const img = new Image();
        const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(svgBlob);
        
        img.onload = () => {
          try {
            // Center the template on canvas
            const scale = Math.min(canvas.width / 400, canvas.height / 400) * 0.8;
            const x = (canvas.width - 400 * scale) / 2;
            const y = (canvas.height - 400 * scale) / 2;
            
            context.clearRect(0, 0, canvas.width, canvas.height);
            context.fillStyle = 'white';
            context.fillRect(0, 0, canvas.width, canvas.height);
            context.drawImage(img, x, y, 400 * scale, 400 * scale);
            
            URL.revokeObjectURL(url);
            setIsLoading(false);
          } catch (error) {
            console.error('Canvas çizim hatası:', error);
            setIsLoading(false);
          }
        };
        
        img.onerror = () => {
          console.error('SVG yükleme hatası');
          URL.revokeObjectURL(url);
          setIsLoading(false);
        };
        
        img.src = url;
      } catch (error) {
        console.error('Template çizim hatası:', error);
        setIsLoading(false);
      }
    } else {
      setIsLoading(false);
    }
  };

  const handleCanvasClick = (e) => {
    // Prevent multiple simultaneous clicks
    if (isProcessing || isLoading) {
      return;
    }
    
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Scale coordinates to canvas coordinates
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const canvasX = x * scaleX;
    const canvasY = y * scaleY;
    
    try {
      setIsProcessing(true);
      
      // Get the context and pixel data
      const context = canvas.getContext('2d');
      
      // Use setTimeout to prevent UI blocking
      setTimeout(() => {
        try {
          floodFill(context, canvasX, canvasY, currentColor);
        } catch (error) {
          console.error('Coloring error:', error);
        } finally {
          setIsProcessing(false);
        }
      }, 10);
      
    } catch (error) {
      console.error('Click handler hatası:', error);
      setIsProcessing(false);
    }
  };

  const floodFill = (context, startX, startY, fillColor) => {
    const canvas = canvasRef.current;
    
    // Round coordinates to integers
    startX = Math.floor(startX);
    startY = Math.floor(startY);
    
    // Get image data
    const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    
    const startPos = (startY * canvas.width + startX) * 4;
    const startR = data[startPos];
    const startG = data[startPos + 1];
    const startB = data[startPos + 2];
    
    // Convert hex color to RGB
    const fillR = parseInt(fillColor.substr(1, 2), 16);
    const fillG = parseInt(fillColor.substr(3, 2), 16);
    const fillB = parseInt(fillColor.substr(5, 2), 16);
    
    // If already the same color or clicking on black lines, return
    if ((startR === fillR && startG === fillG && startB === fillB) || 
        (startR < 50 && startG < 50 && startB < 50)) {
      return;
    }
    
    // Optimized flood fill with scanline algorithm
    const stack = [[startX, startY]];
    const visited = new Set();
    let processedPixels = 0;
    const maxPixels = 50000; // Limit to prevent freezing
    
    while (stack.length > 0 && processedPixels < maxPixels) {
      const [x, y] = stack.pop();
      
      // Check bounds
      if (x < 0 || x >= canvas.width || y < 0 || y >= canvas.height) {
        continue;
      }
      
      const key = `${x},${y}`;
      if (visited.has(key)) {
        continue;
      }
      
      visited.add(key);
      processedPixels++;
      
      const pos = (y * canvas.width + x) * 4;
      
      // Check if pixel matches start color
      if (data[pos] === startR && data[pos + 1] === startG && data[pos + 2] === startB) {
        // Fill the pixel
        data[pos] = fillR;
        data[pos + 1] = fillG;
        data[pos + 2] = fillB;
        data[pos + 3] = 255;
        
        // Add adjacent pixels (4-directional)
        stack.push([x + 1, y]);
        stack.push([x - 1, y]);
        stack.push([x, y + 1]);
        stack.push([x, y - 1]);
      }
    }
    
    // Update canvas
    context.putImageData(imageData, 0, 0);
    
    // If we hit the limit, show a message
    if (processedPixels >= maxPixels) {
      console.log('Painting area is too large, partial fill applied');
    }
  };

  const clearCanvas = () => {
    if (isProcessing || isLoading) {
      return;
    }
    
    try {
      setIsProcessing(true);
      
      // Use setTimeout to prevent UI blocking
      setTimeout(() => {
        try {
          drawTemplate(); // Redraw the original template
        } catch (error) {
          console.error('Temizleme hatası:', error);
        } finally {
          setIsProcessing(false);
        }
      }, 10);
      
    } catch (error) {
      console.error('Clear handler hatası:', error);
      setIsProcessing(false);
    }
  };

  const saveArtwork = () => {
    const canvas = canvasRef.current;
    const templateData = coloringTemplates[templateId];
    const templateName = templateData ? templateData.name : 'template';
    
    if (onSave) {
      // Use parent's save function if provided
      const imageData = canvas.toDataURL();
      onSave(imageData);
    } else {
      // Fallback to direct download
      const link = document.createElement('a');
      link.download = `${templateName}-coloring.png`;
      link.href = canvas.toDataURL();
      link.click();
    }
  };

  return (
    <div className="template-canvas-container">
      <div className="template-header">
        <button onClick={onBack} className="back-btn">←</button>
        <h2>🎨 {coloringTemplates[templateId]?.name || 'Template'} Coloring</h2>
        <div className="template-actions">
          <button 
            onClick={clearCanvas} 
            className="btn btn-danger"
            disabled={isProcessing || isLoading}
          >
            🗑️ Temizle
          </button>
          <button 
            onClick={saveArtwork} 
            className="btn btn-success"
            disabled={isProcessing || isLoading}
          >
            💾 Save
          </button>
        </div>
      </div>

      <div className="template-content">
        <div className="template-controls">
          <ColorPalette 
            currentColor={currentColor} 
            onColorChange={setCurrentColor} 
          />
          
          <div className="instructions">
            <h3>📋 Nasıl Boyayacağım?</h3>
            <ul>
              <li>🎨 Bir renk seç</li>
              <li>👆 Tap the area you want to color</li>
              <li>✨ Alanın tamami boyanacak</li>
              <li>🔄 Farklı renklerle devam et</li>
            </ul>
            
            <div className="current-tool">
              <strong>Seçili Renk:</strong>
              <div 
                className="color-indicator"
                style={{ backgroundColor: currentColor }}
              ></div>
            </div>
          </div>
        </div>

        <div className="template-canvas-wrapper">
          {isLoading && (
            <div className="loading-overlay">
              <div className="loading-spinner"></div>
              <p>Loading template...</p>
            </div>
          )}
          {isProcessing && (
            <div className="processing-overlay">
              <div className="processing-spinner"></div>
              <p>Applying color...</p>
            </div>
          )}
          <canvas
            ref={canvasRef}
            onClick={handleCanvasClick}
            className={`template-canvas ${isProcessing ? 'processing' : ''}`}
            style={{ cursor: isProcessing ? 'wait' : 'pointer' }}
          />
        </div>
      </div>
    </div>
  );
};

export default TemplateCanvas;
