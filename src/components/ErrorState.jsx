import React, { useState } from 'react';

export default function ErrorState({ error, rawPayload, onRetry, onBack }) {
  const [showRaw, setShowRaw] = useState(false);

  return (
    <div className="card" style={{ maxWidth: '650px', margin: '2rem auto', textAlign: 'left', borderColor: 'rgba(239, 68, 68, 0.3)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
        <span style={{ 
          backgroundColor: 'rgba(239, 68, 68, 0.1)', 
          color: 'var(--error)', 
          padding: '0.5rem', 
          borderRadius: '50%',
          display: 'inline-flex',
          fontSize: '1.5rem',
          width: '40px',
          height: '40px',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          &times;
        </span>
        <div>
          <h3 style={{ fontSize: '1.3rem', color: 'var(--text-primary)' }}>
            {error?.error || "Generation Failed"}
          </h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            Something went wrong while processing the AI response.
          </p>
        </div>
      </div>

      <div style={{ margin: '1.5rem 0' }}>
        <p style={{ color: 'var(--text-primary)', marginBottom: '0.75rem', fontWeight: 500 }}>
          Details:
        </p>
        <div style={{ 
          backgroundColor: 'rgba(239, 68, 68, 0.05)', 
          borderLeft: '4px solid var(--error)',
          padding: '1rem',
          borderRadius: '4px',
          color: '#fca5a5',
          fontFamily: 'var(--font-sans)',
          fontSize: '0.95rem',
          marginBottom: '1rem'
        }}>
          {error?.message || "An unexpected parser or network error occurred."}
        </div>
      </div>

      {rawPayload && (
        <div style={{ marginBottom: '1.5rem' }}>
          <button 
            type="button"
            className="btn btn-secondary" 
            onClick={() => setShowRaw(!showRaw)}
            style={{ fontSize: '0.85rem', padding: '0.5rem 0.75rem' }}
          >
            {showRaw ? "Hide Raw AI Output" : "Inspect Raw AI Output"}
          </button>
          
          {showRaw && (
            <div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.75rem', marginBottom: '0.25rem' }}>
                Below is the raw response text received from the backend:
              </p>
              <pre className="error-raw-box">
                {rawPayload}
              </pre>
            </div>
          )}
        </div>
      )}

      <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
        <button className="btn btn-secondary" onClick={onBack}>
          Go Back
        </button>
        <button className="btn btn-primary" onClick={onRetry}>
          Try Again
        </button>
      </div>
    </div>
  );
}
