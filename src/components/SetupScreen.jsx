import React, { useState } from 'react';

const PRESETS = [
  {
    title: "React Hooks",
    text: "React Hooks allow functional components to manage state and lifecycle methods. Key hooks include: useState for local state management, useEffect for side-effects like API fetching and event listeners, useMemo to cache expensive calculations, and useCallback to memoize callbacks. Rules of hooks: only call them at the top level and only call them from React functions."
  },
  {
    title: "Photosynthesis",
    text: "Photosynthesis is the process used by plants, algae and certain bacteria to harness energy from sunlight and turn it into chemical energy. The formula is 6CO2 + 6H2O + light energy -> C6H12O6 + 6O2. It takes place in two stages: Light-dependent reactions (which capture light to make ATP and NADPH) and the Light-independent reactions (Calvin Cycle, which fixes carbon dioxide into sugar)."
  },
  {
    title: "Web Security Basics",
    text: "Modern web security relies on key defenses against major vulnerabilities. Cross-Site Scripting (XSS) is mitigated by sanitizing HTML and escaping user inputs. Cross-Site Request Forgery (CSRF) is countered using anti-CSRF tokens in forms. SQL Injection is prevented by using parameterized queries or ORMs rather than concatenating SQL strings."
  }
];

export default function SetupScreen({ 
  onGenerate, 
  isLoading, 
  onOpenSettings,
  isKeyConfigured,
  chaosMode,
  setChaosMode 
}) {
  const [topic, setTopic] = useState('');
  const [mode, setMode] = useState('both');
  const [difficulty, setDifficulty] = useState('Medium');
  const [numCards, setNumCards] = useState(5);
  const [numQuestions, setNumQuestions] = useState(5);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!topic.trim()) return;
    onGenerate({
      topic: topic.trim(),
      mode,
      difficulty,
      numCards,
      numQuestions
    });
  };

  const handleApplyPreset = (presetText) => {
    setTopic(presetText);
  };

  return (
    <div className="card" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <h2 style={{ marginBottom: '1.5rem', textAlign: 'left', fontSize: '1.8rem' }}>Create Study Guide</h2>
      
      {!isKeyConfigured && (
        <div style={{ 
          backgroundColor: 'rgba(245, 158, 11, 0.05)', 
          border: '1px solid rgba(245, 158, 11, 0.2)',
          padding: '1rem',
          borderRadius: 'var(--radius-md)',
          marginBottom: '1.5rem',
          textAlign: 'left',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem'
        }}>
          <div>
            <p style={{ color: 'var(--warning)', fontWeight: 600, fontSize: '0.95rem', marginBottom: '0.2rem' }}>
              ⚠️ API Key Required
            </p>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              No GEMINI_API_KEY environment variable detected. Please enter a key in the settings to run.
            </p>
          </div>
          <button className="btn btn-secondary" onClick={onOpenSettings} style={{ fontSize: '0.85rem' }}>
            Configure Key
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="setup-grid">
        <div className="form-group">
          <label className="form-label">
            <span>Paste your notes or describe a topic</span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              {topic.length} characters
            </span>
          </label>
          <textarea
            className="textarea"
            placeholder="e.g. Paste notes on JavaScript Closures, or write 'World War II causes and effects'..."
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            required
            disabled={isLoading}
          />
          
          <div style={{ marginTop: '0.5rem' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Or use a quick testing preset:</span>
            <div className="presets-group">
              {PRESETS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  className="preset-pill"
                  onClick={() => handleApplyPreset(preset.text)}
                  disabled={isLoading}
                >
                  {preset.title}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="setup-grid-2col">
          <div className="form-group">
            <label className="form-label">Study Mode</label>
            <select 
              className="select"
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              disabled={isLoading}
            >
              <option value="both">Both Flashcards & Quiz</option>
              <option value="flashcards">Flashcards Only</option>
              <option value="quiz">Quiz Only</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Difficulty Level</label>
            <select
              className="select"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              disabled={isLoading}
            >
              <option value="Easy">Easy (Simple recall)</option>
              <option value="Medium">Medium (Application & details)</option>
              <option value="Hard">Hard (Deep analysis & concepts)</option>
            </select>
          </div>
        </div>

        <div className="setup-grid-2col">
          {(mode === 'both' || mode === 'flashcards') && (
            <div className="form-group">
              <label className="form-label">Number of Flashcards ({numCards})</label>
              <input 
                type="range"
                min="3"
                max="10"
                value={numCards}
                onChange={(e) => setNumCards(parseInt(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--primary)' }}
                disabled={isLoading}
              />
            </div>
          )}

          {(mode === 'both' || mode === 'quiz') && (
            <div className="form-group">
              <label className="form-label">Number of Quiz Questions ({numQuestions})</label>
              <input 
                type="range"
                min="3"
                max="10"
                value={numQuestions}
                onChange={(e) => setNumQuestions(parseInt(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--primary)' }}
                disabled={isLoading}
              />
            </div>
          )}
        </div>

        <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '0.5rem 0' }} />

        {/* Chaos Mode Toggle */}
        <div style={{ 
          backgroundColor: 'rgba(245, 158, 11, 0.03)', 
          border: '1px solid rgba(245, 158, 11, 0.12)',
          padding: '1rem',
          borderRadius: 'var(--radius-md)',
          textAlign: 'left'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <span style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--warning)', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              ⚙️ AI Error Simulator (Chaos Mode)
            </span>
            {chaosMode !== 'none' && (
              <span className="chaos-badge">Chaos Active</span>
            )}
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
            Evaluate error handling instantly. Choose an option to simulate different types of unpredictable AI responses or server/network errors.
          </p>
          <select
            className="select"
            value={chaosMode}
            onChange={(e) => setChaosMode(e.target.value)}
            disabled={isLoading}
            style={{ width: '100%', maxWidth: '350px' }}
          >
            <option value="none">No Chaos (Normal API Response)</option>
            <option value="malformed">Simulate Malformed JSON (Breaks Parser)</option>
            <option value="schema">Simulate Incorrect JSON Schema (Missing fields)</option>
            <option value="empty">Simulate Empty Response (No Cards/Questions)</option>
            <option value="timeout">Simulate Request Timeout (Network Abort)</option>
            <option value="500">Simulate 500 Server Error</option>
          </select>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
          <button 
            type="submit" 
            className="btn btn-primary"
            style={{ minWidth: '180px' }}
            disabled={isLoading || (!topic.trim()) || (!isKeyConfigured && chaosMode !== '500')}
          >
            {isLoading ? "Generating..." : "Generate Materials"}
          </button>
        </div>
      </form>
    </div>
  );
}
