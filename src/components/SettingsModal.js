import React from 'react';
import './HomeScreen.css';
import { useLanguage, languageOptions } from '../i18n';

const SettingsModal = ({ onClose, volume = 70, muted = false, onChangeVolume, onToggleMute }) => {
  const { t, lang, setLang } = useLanguage();
  return (
    <div className="settings-modal-overlay" onClick={onClose}>
      <div className="settings-modal" onClick={(e) => e.stopPropagation()}>
        <div className="settings-modal-header">
          <h3>{t('settings')}</h3>
          <button className="settings-close" onClick={onClose}>✕</button>
        </div>
        <div className="settings-modal-body">
          <label className="settings-item">
            <span>{t('sound')}</span>
            <input 
              type="range" 
              min="0" 
              max="100" 
              value={muted ? 0 : volume}
              onChange={(e) => onChangeVolume && onChangeVolume(parseInt(e.target.value, 10))}
            />
          </label>
          <label className="settings-item">
            <span>{t('mute')}</span>
            <input 
              type="checkbox" 
              checked={!!muted}
              onChange={(e) => onToggleMute && onToggleMute(e.target.checked)}
            />
          </label>
          <div className="settings-item">
            <span>{t('language')}</span>
            <div className="lang-select">
              <div className="lang-flag" aria-hidden>
                {languageOptions.find(opt => opt.value === lang)?.flag || '🌐'}
              </div>
              <select className="lang-select-input" value={lang} onChange={(e) => setLang(e.target.value)}>
                {languageOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
              <span className="lang-caret">▾</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;

