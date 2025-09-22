import React from 'react';
import './HomeScreen.css';

const SettingsModal = ({ onClose, volume = 70, muted = false, onChangeVolume, onToggleMute }) => {
  return (
    <div className="settings-modal-overlay" onClick={onClose}>
      <div className="settings-modal" onClick={(e) => e.stopPropagation()}>
        <div className="settings-modal-header">
          <h3>Ayarlar</h3>
          <button className="settings-close" onClick={onClose}>✕</button>
        </div>
        <div className="settings-modal-body">
          <label className="settings-item">
            <span>Ses</span>
            <input 
              type="range" 
              min="0" 
              max="100" 
              value={muted ? 0 : volume}
              onChange={(e) => onChangeVolume && onChangeVolume(parseInt(e.target.value, 10))}
            />
          </label>
          <label className="settings-item">
            <span>Mute</span>
            <input 
              type="checkbox" 
              checked={!!muted}
              onChange={(e) => onToggleMute && onToggleMute(e.target.checked)}
            />
          </label>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;

