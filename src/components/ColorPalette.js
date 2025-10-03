import React from 'react';
import './ColorPalette.css';
import { useLanguage } from '../i18n';

const ColorPalette = ({ currentColor, onColorChange }) => {
  const { t } = useLanguage();
  const colors = [
    '#FF6B6B', // Kırmızı
    '#4ECDC4', // Turkuaz
    '#45B7D1', // Mavi
    '#96CEB4', // Yeşil
    '#FFEAA7', // Sarı
    '#DDA0DD', // Mor
    '#FFA07A', // Turuncu
    '#98D8C8', // Mint
    '#F7DC6F', // Altın
    '#BB8FCE', // Lavanta
    '#85C1E9', // Açık Mavi
    '#F8C471', // Şeftali
    '#000000', // Siyah
    '#FFFFFF', // Beyaz
    '#808080', // Gri
    '#8B4513', // Kahverengi
  ];

  return (
    <div className="color-palette">
      <h3>🎨 {t('colors')}</h3>
      <div className="color-grid">
        {colors.map((color, index) => (
          <button
            key={index}
            className={`color-button ${currentColor === color ? 'active' : ''}`}
            style={{ backgroundColor: color }}
            onClick={() => onColorChange(color)}
            title={`${t('color')}: ${color}`}
          />
        ))}
      </div>
      <div className="custom-color">
        <label htmlFor="color-picker">{t('customColor')}:</label>
        <input
          type="color"
          id="color-picker"
          value={currentColor}
          onChange={(e) => onColorChange(e.target.value)}
          className="color-picker"
        />
      </div>
    </div>
  );
};

export default ColorPalette;
