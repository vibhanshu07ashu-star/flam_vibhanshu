import React, { useState, useEffect, useRef } from 'react';
import SetupScreen from './components/SetupScreen';
import FlashcardViewer from './components/FlashcardViewer';
import QuizViewer from './components/QuizViewer';
import ErrorState from './components/ErrorState';
import SettingsModal from './components/SettingsModal';

export default function App() {
  const [isKeyConfigured, setIsKeyConfigured] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [chaosMode, setChaosMode] = useState('none');
  const [isLoading, setIsLoading] = useState(false);
  const [studyGuide, setStudyGuide] = useState(null);
  const [currentTab, setCurrentTab] = useState('flashcards');
  const [error, setError] = useState(null);
  const [rawPayload, setRawPayload] = useState('');
  const [lastRequest, setLastRequest] = useState(null);

  const abortControllerRef = useRef(null);

  // Check if API key is present in localStorage or on load
  const checkApiKey = async () => {
    const key = localStorage.getItem('gemini_api_key');
    if (key) {
      setIsKeyConfigured(true);
      return;
    }
    try {
      const response = await fetch('http://localhost:3001/api/key-status');
      if (response.ok) {
        const data = await response.json();
        setIsKeyConfigured(!!data.isKeyConfigured);
      } else {
        setIsKeyConfigured(false);
      }
    } catch (err) {
      console.warn("Failed to check backend API key status:", err);
      setIsKeyConfigured(false);
    }
  };

  useEffect(() => {
    checkApiKey();
    // Listen for storage changes in case of multi-tab updates
    window.addEventListener('storage', checkApiKey);
    return () => window.removeEventListener('storage', checkApiKey);
  }, []);

  const handleGenerate = async (params) => {
    setIsLoading(true);
    setError(null);
    setRawPayload('');
    setLastRequest(params);

    // Cancel any stale/previous requests in flight (race condition prevention)
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    let isTimeout = false;
    // Set client-side timeout (10 seconds)
    const timeoutId = setTimeout(() => {
      isTimeout = true;
      controller.abort();
    }, 10000);

    try {
      const clientKey = localStorage.getItem('gemini_api_key') || '';
      
      const response = await fetch('http://localhost:3001/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': clientKey,
          'x-chaos-mode': chaosMode
        },
        body: JSON.stringify(params),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      // Handle server error responses (e.g., 500 or 401)
      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.message || `Server returned status ${response.status}`);
      }

      // Read text response first to handle potential parsing issues/Chaos Mode
      const rawText = await response.text();
      setRawPayload(rawText);

      // Parse JSON safely
      let parsedJson;
      try {
        parsedJson = JSON.parse(rawText);
      } catch (parseErr) {
        throw new Error(`JSON Parsing Failed: ${parseErr.message}. The model returned invalid JSON formatting.`);
      }

      // Schema Validation
      validateSchema(parsedJson, params.mode);

      // Update study guide and select default active tab
      setStudyGuide(parsedJson);
      if (params.mode === 'quiz') {
        setCurrentTab('quiz');
      } else {
        setCurrentTab('flashcards');
      }

      setIsLoading(false);

    } catch (err) {
      clearTimeout(timeoutId);

      if (err.name === 'AbortError') {
        if (isTimeout) {
          setError({
            error: "Request Timeout",
            message: "The request exceeded the client-side limit of 10 seconds. Check if the server is slow or if your connection is unstable."
          });
          setRawPayload("Request Aborted by Client due to 10s Timeout limit.");
          setIsLoading(false);
        }
        // If aborted by a newer request, keep loading state and let the new request update the UI.
        return;
      }

      console.error("Client Error:", err);
      setError({
        error: "Generation Failed",
        message: err.message || "An unexpected error occurred."
      });
      setIsLoading(false);
    }
  };

  // Validates the structure of the JSON payload
  const validateSchema = (data, mode) => {
    if (!data || typeof data !== 'object') {
      throw new Error("Invalid Output: Expected a root JSON object.");
    }

    if (mode === 'both' || mode === 'flashcards') {
      if (!Array.isArray(data.flashcards)) {
        throw new Error("Schema Validation Failed: Missing required 'flashcards' array.");
      }
      data.flashcards.forEach((card, idx) => {
        if (!card.id || !card.question || !card.answer) {
          throw new Error(`Schema Validation Failed: Flashcard at index ${idx} is missing required fields (id, question, answer).`);
        }
      });
    }

    if (mode === 'both' || mode === 'quiz') {
      if (!Array.isArray(data.quiz)) {
        throw new Error("Schema Validation Failed: Missing required 'quiz' array.");
      }
      data.quiz.forEach((q, idx) => {
        if (!q.id || !q.question || !Array.isArray(q.options) || q.correctOptionIndex === undefined || !q.explanation) {
          throw new Error(`Schema Validation Failed: Quiz question at index ${idx} is missing required fields (id, question, options, correctOptionIndex, explanation).`);
        }
        if (q.options.length < 2) {
          throw new Error(`Schema Validation Failed: Quiz question at index ${idx} must have at least 2 choices.`);
        }
        if (q.correctOptionIndex < 0 || q.correctOptionIndex >= q.options.length) {
          throw new Error(`Schema Validation Failed: Quiz question at index ${idx} correctOptionIndex (${q.correctOptionIndex}) is out of options bounds.`);
        }
      });
    }
  };

  const handleRetry = () => {
    if (lastRequest) {
      handleGenerate(lastRequest);
    }
  };

  const handleRestart = () => {
    // Abort any active request in flight
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setStudyGuide(null);
    setError(null);
    setRawPayload('');
    setIsLoading(false);
  };

  return (
    <div className="app-container">
      {/* Premium Header */}
      <header className="header">
        <div className="logo-group">
          <div className="logo-badge">StudyFlow</div>
          <h1 style={{ fontSize: '1.5rem', margin: 0, background: 'none', WebkitTextFillColor: 'initial', color: 'var(--text-primary)' }}>
            AI Study Assistant
          </h1>
        </div>
        <div className="header-actions">
          <span className={`settings-indicator ${isKeyConfigured ? '' : 'missing'}`}>
            {isKeyConfigured ? "● API Key Saved" : "● No API Key"}
          </span>
          <button className="btn btn-secondary" onClick={() => setSettingsOpen(true)}>
            Settings
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main style={{ flexGrow: 1 }}>
        {isLoading ? (
          /* Premium Loading Skeleton Screen */
          <div className="card" style={{ maxWidth: '650px', margin: '0 auto', textAlign: 'left' }}>
            <div className="skeleton skeleton-title"></div>
            <div className="skeleton skeleton-text" style={{ width: '90%' }}></div>
            <div className="skeleton skeleton-text" style={{ width: '85%', marginBottom: '2rem' }}></div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
              <div className="skeleton" style={{ height: '80px', borderRadius: 'var(--radius-md)' }}></div>
              <div className="skeleton" style={{ height: '80px', borderRadius: 'var(--radius-md)' }}></div>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div className="skeleton skeleton-btn" style={{ width: '100px' }}></div>
              <div className="skeleton skeleton-btn" style={{ width: '150px' }}></div>
            </div>
            <p style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '2rem', animation: 'pulse-glow 1.5s infinite' }}>
              Invoking LLM Model and structuring JSON output...
            </p>
          </div>
        ) : error ? (
          /* Error & Fault tolerance State */
          <ErrorState 
            error={error} 
            rawPayload={rawPayload} 
            onRetry={handleRetry} 
            onBack={handleRestart}
          />
        ) : studyGuide ? (
          /* Interactive Study Dashboard */
          <div>
            {/* View Switcher Tabs (Only if both modes are active) */}
            {studyGuide.flashcards?.length > 0 && studyGuide.quiz?.length > 0 && (
              <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                <div className="view-tabs">
                  <button 
                    className={`tab-btn ${currentTab === 'flashcards' ? 'active' : ''}`}
                    onClick={() => setCurrentTab('flashcards')}
                  >
                    📚 Flashcards ({studyGuide.flashcards.length})
                  </button>
                  <button 
                    className={`tab-btn ${currentTab === 'quiz' ? 'active' : ''}`}
                    onClick={() => setCurrentTab('quiz')}
                  >
                    📝 Quiz ({studyGuide.quiz.length})
                  </button>
                </div>
              </div>
            )}

            {currentTab === 'flashcards' && studyGuide.flashcards?.length > 0 ? (
              <FlashcardViewer 
                flashcards={studyGuide.flashcards} 
                onRestart={handleRestart} 
              />
            ) : (
              <QuizViewer 
                quiz={studyGuide.quiz} 
                onRestart={handleRestart} 
              />
            )}
          </div>
        ) : (
          /* Setup Configuration screen */
          <SetupScreen 
            onGenerate={handleGenerate}
            isLoading={isLoading}
            onOpenSettings={() => setSettingsOpen(true)}
            isKeyConfigured={isKeyConfigured}
            chaosMode={chaosMode}
            setChaosMode={setChaosMode}
          />
        )}
      </main>

      {/* Settings Modal */}
      <SettingsModal 
        isOpen={settingsOpen} 
        onClose={() => {
          setSettingsOpen(false);
          checkApiKey();
        }} 
      />
    </div>
  );
}
