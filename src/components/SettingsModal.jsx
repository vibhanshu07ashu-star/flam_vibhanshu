import React, { useState, useEffect } from 'react';

export default function SettingsModal({ isOpen, onClose }) {
  const [key, setKey] = useState('');

  useEffect(() => {
    const savedKey = localStorage.getItem('gemini_api_key') || '';
    setKey(savedKey);
  }, [isOpen]);

  const handleSave = () => {
    localStorage.setItem('gemini_api_key', key.trim());
    onClose();
  };

  const handleClear = () => {
    localStorage.removeItem('gemini_api_key');
    setKey('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h3 style={{ fontSize: '1.4rem', fontFamily: 'var(--font-heading)' }}>API Settings</h3>
          <button 
            onClick={onClose} 
            className="btn btn-secondary btn-icon-only"
            style={{ padding: '0.25rem 0.5rem', borderRadius: '50%', width: '32px', height: '32px' }}
          >
            &times;
          </button>
        </div>
        
        <p style={{ fontSize: '0.9rem', marginBottom: '1.25rem', color: 'var(--text-secondary)' }}>
          Your API Key is stored securely in your browser's local storage and is only sent to your local proxy server (`server.js`) to complete model requests.
        </p>

        <div className="form-group" style={{ marginBottom: '1.5rem' }}>
          <label className="form-label">Gemini API Key</label>
          <input 
            type="password" 
            className="input-text" 
            placeholder="AIzaSy..." 
            value={key}
            onChange={(e) => setKey(e.target.value)}
          />
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Get a free key from Google AI Studio.
          </span>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
          {localStorage.getItem('gemini_api_key') && (
            <button className="btn btn-secondary" onClick={handleClear} style={{ color: 'var(--error)' }}>
              Clear Key
            </button>
          )}
          <button className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={handleSave}>
            Save Key
          </button>
        </div>
      </div>
    </div>
  );
}
