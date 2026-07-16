import React, { useState, useEffect, useRef } from 'react';

export default function FlashcardViewer({ flashcards = [], onRestart }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [masteredIds, setMasteredIds] = useState(new Set());
  const [needsPracticeIds, setNeedsPracticeIds] = useState(new Set());
  const [filterNeedsPractice, setFilterNeedsPractice] = useState(false);
  
  const stageRef = useRef(null);

  // Filter cards based on user preference
  const activeCards = filterNeedsPractice 
    ? flashcards.filter(card => needsPracticeIds.has(card.id))
    : flashcards;

  // Make sure current index is within bounds if the list changes
  useEffect(() => {
    if (currentIndex >= activeCards.length && activeCards.length > 0) {
      setCurrentIndex(activeCards.length - 1);
    }
  }, [activeCards, currentIndex]);

  // Keyboard Navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Don't intercept typing if active in inputs
      if (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA') {
        return;
      }

      switch (e.code) {
        case 'Space':
          e.preventDefault();
          setIsFlipped(prev => !prev);
          break;
        case 'ArrowRight':
          e.preventDefault();
          handleNext();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          handlePrev();
          break;
        case 'KeyM':
          e.preventDefault();
          if (activeCards[currentIndex]) {
            handleMarkMastered(activeCards[currentIndex].id);
          }
          break;
        case 'KeyP':
          e.preventDefault();
          if (activeCards[currentIndex]) {
            handleMarkNeedsPractice(activeCards[currentIndex].id);
          }
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, activeCards]);

  const handleNext = () => {
    if (activeCards.length === 0) return;
    setIsFlipped(false);
    // Slight delay to allow flip animation to complete before changing content
    setTimeout(() => {
      setCurrentIndex(prev => (prev + 1) % activeCards.length);
    }, 150);
  };

  const handlePrev = () => {
    if (activeCards.length === 0) return;
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex(prev => (prev - 1 + activeCards.length) % activeCards.length);
    }, 150);
  };

  const handleMarkMastered = (id) => {
    setMasteredIds(prev => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
    setNeedsPracticeIds(prev => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    // Move to next card after marking
    handleNext();
  };

  const handleMarkNeedsPractice = (id) => {
    setNeedsPracticeIds(prev => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
    setMasteredIds(prev => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    handleNext();
  };

  const currentCard = activeCards[currentIndex];
  const progressPercent = activeCards.length > 0 
    ? ((currentIndex + 1) / activeCards.length) * 100 
    : 0;

  return (
    <div className="dashboard-layout">
      {/* Sidebar Panel for Stats & Actions */}
      <div className="sidebar-panel">
        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.25rem', marginBottom: '1rem' }}>Progress Tracker</h3>
          
          <div className="stats-row">
            <div className="stat-item">
              <div className="stat-number primary">{flashcards.length}</div>
              <div className="stat-label">Total</div>
            </div>
            <div className="stat-item">
              <div className="stat-number success">{masteredIds.size}</div>
              <div className="stat-label">Mastered</div>
            </div>
          </div>
          
          <div className="stats-row" style={{ marginTop: '0.75rem' }}>
            <div className="stat-item" style={{ gridColumn: 'span 2' }}>
              <div className="stat-number" style={{ color: 'var(--warning)' }}>{needsPracticeIds.size}</div>
              <div className="stat-label">Needs Practice</div>
            </div>
          </div>

          <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <button 
              className={`btn ${filterNeedsPractice ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => {
                setFilterNeedsPractice(!filterNeedsPractice);
                setCurrentIndex(0);
                setIsFlipped(false);
              }}
              style={{ width: '100%' }}
              disabled={needsPracticeIds.size === 0 && !filterNeedsPractice}
            >
              {filterNeedsPractice ? "Show All Cards" : `Review Needs Practice (${needsPracticeIds.size})`}
            </button>
            
            <button className="btn btn-secondary" onClick={onRestart} style={{ width: '100%' }}>
              Configure New Guide
            </button>
          </div>
        </div>

        {/* Keyboard Shortcuts Quick Guide */}
        <div className="card" style={{ padding: '1.25rem', backgroundColor: 'rgba(255, 255, 255, 0.02)' }}>
          <h4 style={{ fontSize: '0.9rem', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Keyboard Controls</h4>
          <ul style={{ listStyle: 'none', fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            <li><kbd style={{ backgroundColor: 'rgba(255,255,255,0.08)', padding: '0.1rem 0.3rem', borderRadius: '3px' }}>Space</kbd> Flip Card</li>
            <li><kbd style={{ backgroundColor: 'rgba(255,255,255,0.08)', padding: '0.1rem 0.3rem', borderRadius: '3px' }}>&rarr;</kbd> Next Card</li>
            <li><kbd style={{ backgroundColor: 'rgba(255,255,255,0.08)', padding: '0.1rem 0.3rem', borderRadius: '3px' }}>&larr;</kbd> Previous Card</li>
            <li><kbd style={{ backgroundColor: 'rgba(255,255,255,0.08)', padding: '0.1rem 0.3rem', borderRadius: '3px' }}>M</kbd> Mark Mastered</li>
            <li><kbd style={{ backgroundColor: 'rgba(255,255,255,0.08)', padding: '0.1rem 0.3rem', borderRadius: '3px' }}>P</kbd> Mark Needs Practice</li>
          </ul>
        </div>
      </div>

      {/* Main Flashcard Interactive Area */}
      <div className="main-panel">
        <div className="card" style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          
          {activeCards.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
              <p style={{ fontSize: '1.2rem', color: 'var(--text-primary)', marginBottom: '1.5rem' }}>
                {filterNeedsPractice 
                  ? "No cards in your 'Needs Practice' list!" 
                  : "No flashcards generated."}
              </p>
              {filterNeedsPractice && (
                <button 
                  className="btn btn-primary" 
                  onClick={() => setFilterNeedsPractice(false)}
                >
                  Show All Cards
                </button>
              )}
            </div>
          ) : (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  Card {currentIndex + 1} of {activeCards.length}
                  {filterNeedsPractice && <span style={{ color: 'var(--warning)', marginLeft: '0.5rem' }}>(Practice Mode)</span>}
                </span>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  {masteredIds.has(currentCard.id) && <span style={{ color: 'var(--success)' }}>✓ Mastered</span>}
                  {needsPracticeIds.has(currentCard.id) && <span style={{ color: 'var(--warning)' }}>⚠ Practice</span>}
                </span>
              </div>

              {/* Progress Bar */}
              <div className="progress-bar-container">
                <div className="progress-bar-fill" style={{ width: `${progressPercent}%` }}></div>
              </div>

              {/* 3D Flashcard */}
              <div 
                className="flashcard-stage" 
                ref={stageRef}
                tabIndex={0}
                aria-label={`Flashcard ${currentIndex + 1} of ${activeCards.length}`}
              >
                <div 
                  className={`flashcard-inner ${isFlipped ? 'flipped' : ''}`}
                  onClick={() => setIsFlipped(!isFlipped)}
                >
                  {/* Front View */}
                  <div className="flashcard-front">
                    <h3 style={{ fontSize: '1.45rem', lineHeight: '1.4', fontWeight: 550, color: 'var(--text-primary)' }}>
                      {currentCard.question}
                    </h3>
                    <div className="card-hint">
                      <span>Click or Space to Reveal Answer</span>
                    </div>
                  </div>

                  {/* Back View */}
                  <div className="flashcard-back">
                    <p style={{ fontSize: '1.15rem', lineHeight: '1.6', color: 'var(--text-primary)' }}>
                      {currentCard.answer}
                    </p>
                    <div className="card-hint">
                      <span>Click or Space to Flip Back</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions & Navigation Controls */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'center', marginTop: '1.5rem' }}>
                <button className="btn btn-secondary" onClick={handlePrev}>
                  &larr; Prev
                </button>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button 
                    className="btn" 
                    onClick={() => handleMarkNeedsPractice(currentCard.id)}
                    style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)', color: 'var(--warning)', borderColor: 'rgba(245, 158, 11, 0.2)' }}
                  >
                    ⚠️ Needs Practice
                  </button>
                  <button 
                    className="btn btn-success" 
                    onClick={() => handleMarkMastered(currentCard.id)}
                  >
                    ✓ Mastered
                  </button>
                </div>

                <button className="btn btn-secondary" onClick={handleNext}>
                  Next &rarr;
                </button>
              </div>
            </>
          )}

        </div>
      </div>
    </div>
  );
}
