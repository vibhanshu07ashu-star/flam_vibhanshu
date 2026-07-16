import React, { useState } from 'react';

export default function QuizViewer({ quiz = [], onRestart }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [answeredMap, setAnsweredMap] = useState({}); // maps question index -> selectedOption
  const [isFinished, setIsFinished] = useState(false);
  
  //Retesting state
  const [activeIndices, setActiveIndices] = useState(quiz.map((_, i) => i));
  const [originalQuiz] = useState(quiz);

  // Active question details
  const activeQuestions = activeIndices.map(idx => originalQuiz[idx]);
  const currentQuestion = activeQuestions[currentIndex];

  const handleOptionClick = (optionIdx) => {
    if (selectedOption !== null) return; // already answered this question
    
    setSelectedOption(optionIdx);
    
    // Record answer using original quiz indices
    const originalIdx = activeIndices[currentIndex];
    setAnsweredMap(prev => ({
      ...prev,
      [originalIdx]: optionIdx
    }));
  };

  const handleNext = () => {
    setSelectedOption(null);
    if (currentIndex < activeQuestions.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      setIsFinished(true);
    }
  };

  const handleRetakeFull = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setAnsweredMap({});
    setIsFinished(false);
    setActiveIndices(quiz.map((_, i) => i));
  };

  const handleRetakeWrong = () => {
    // Filter to indices of questions where the user got it wrong
    const wrongIndices = activeIndices.filter(idx => {
      const correctIdx = originalQuiz[idx].correctOptionIndex;
      const userIdx = answeredMap[idx];
      return userIdx !== correctIdx;
    });

    if (wrongIndices.length === 0) return;

    // Reset progress
    setCurrentIndex(0);
    setSelectedOption(null);
    // Clear only the answers of the wrong ones, so we can re-answer them
    const newAnsweredMap = { ...answeredMap };
    wrongIndices.forEach(idx => {
      delete newAnsweredMap[idx];
    });
    setAnsweredMap(newAnsweredMap);

    setIsFinished(false);
    setActiveIndices(wrongIndices);
  };

  // Calculate scores
  const getScoreDetails = () => {
    let correctCount = 0;
    activeIndices.forEach(idx => {
      const isCorrect = originalQuiz[idx].correctOptionIndex === answeredMap[idx];
      if (isCorrect) correctCount++;
    });
    const totalCount = activeIndices.length;
    const percentage = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
    return { correctCount, totalCount, percentage };
  };

  const { correctCount, totalCount, percentage } = getScoreDetails();

  if (isFinished) {
    return (
      <div className="card" style={{ maxWidth: '750px', margin: '0 auto', textAlign: 'left' }}>
        <h2 style={{ fontSize: '1.8rem', textAlign: 'center', marginBottom: '1rem', fontFamily: 'var(--font-heading)' }}>
          Quiz Complete!
        </h2>
        
        {/* Score Ring / Summary */}
        <div style={{ 
          backgroundColor: 'rgba(255, 255, 255, 0.02)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)',
          padding: '2rem',
          textAlign: 'center',
          marginBottom: '2rem'
        }}>
          <div style={{ fontSize: '3rem', fontWeight: 700, color: percentage >= 70 ? 'var(--success)' : 'var(--primary)', fontFamily: 'var(--font-heading)', lineHeight: '1.2' }}>
            {percentage}%
          </div>
          <p style={{ fontSize: '1.1rem', color: 'var(--text-primary)', marginTop: '0.5rem' }}>
            You scored <strong>{correctCount}</strong> out of <strong>{totalCount}</strong> questions correct.
          </p>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
            {percentage === 100 ? "Perfect Score! You've mastered this topic." : 
             percentage >= 70 ? "Well done! You have a solid understanding." : 
             "Keep studying! Review your wrong answers to improve."}
          </p>
        </div>

        {/* Detailed Review */}
        <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem', fontFamily: 'var(--font-heading)' }}>Review Answers</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginBottom: '2rem' }}>
          {activeIndices.map((originalIdx, orderIdx) => {
            const q = originalQuiz[originalIdx];
            const userAnswer = answeredMap[originalIdx];
            const isCorrect = q.correctOptionIndex === userAnswer;
            
            return (
              <div key={originalIdx} style={{ 
                border: '1px solid var(--border)', 
                borderRadius: 'var(--radius-md)', 
                padding: '1.25rem',
                backgroundColor: isCorrect ? 'rgba(16, 185, 129, 0.02)' : 'rgba(239, 68, 68, 0.02)',
                borderColor: isCorrect ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)'
              }}>
                <p style={{ fontWeight: 550, color: 'var(--text-primary)', marginBottom: '0.75rem', fontSize: '0.95rem' }}>
                  {orderIdx + 1}. {q.question}
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.9rem' }}>
                  {q.options.map((option, optIdx) => {
                    let optStyle = { padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid transparent' };
                    if (optIdx === q.correctOptionIndex) {
                      optStyle = { ...optStyle, backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)', border: '1px solid rgba(16, 185, 129, 0.3)' };
                    } else if (optIdx === userAnswer) {
                      optStyle = { ...optStyle, backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--error)', border: '1px solid rgba(239, 68, 68, 0.3)' };
                    } else {
                      optStyle = { ...optStyle, color: 'var(--text-secondary)', backgroundColor: 'rgba(255,255,255,0.01)' };
                    }
                    
                    return (
                      <div key={optIdx} style={optStyle}>
                        {option} {optIdx === q.correctOptionIndex && " (Correct Answer)"} {optIdx === userAnswer && optIdx !== q.correctOptionIndex && " (Your Answer)"}
                      </div>
                    );
                  })}
                </div>
                <div style={{ 
                  marginTop: '0.75rem', 
                  fontSize: '0.85rem', 
                  color: 'var(--text-secondary)', 
                  borderLeft: '2px solid var(--primary)', 
                  paddingLeft: '0.75rem' 
                }}>
                  <strong>Explanation:</strong> {q.explanation}
                </div>
              </div>
            );
          })}
        </div>

        {/* Finished Navigation Actions */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'flex-end' }}>
          <button className="btn btn-secondary" onClick={onRestart}>
            Configure New Guide
          </button>
          
          <button className="btn btn-secondary" onClick={handleRetakeFull}>
            Retake Full Quiz
          </button>

          {correctCount < totalCount && (
            <button className="btn btn-primary" onClick={handleRetakeWrong}>
              Re-test Wrong Answers ({totalCount - correctCount})
            </button>
          )}
        </div>
      </div>
    );
  }

  // Quiz active question view
  const currentAnswer = answeredMap[activeIndices[currentIndex]];
  const isQuestionAnswered = currentAnswer !== undefined;

  return (
    <div className="card" style={{ maxWidth: '650px', margin: '0 auto', textAlign: 'left' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
        <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          Question {currentIndex + 1} of {activeQuestions.length}
          {activeIndices.length < quiz.length && (
            <span style={{ color: 'var(--warning)', marginLeft: '0.5rem' }}>(Wrong Answers Re-test)</span>
          )}
        </span>
        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          Score: {Object.keys(answeredMap).filter(idx => originalQuiz[idx].correctOptionIndex === answeredMap[idx]).length} / {Object.keys(answeredMap).length || 0}
        </span>
      </div>

      {/* Progress Bar */}
      <div className="progress-bar-container">
        <div className="progress-bar-fill" style={{ width: `${((currentIndex + 1) / activeQuestions.length) * 100}%` }}></div>
      </div>

      <h3 style={{ fontSize: '1.25rem', lineHeight: '1.5', marginTop: '1.25rem', marginBottom: '1.5rem', color: 'var(--text-primary)' }}>
        {currentQuestion.question}
      </h3>

      <div className="options-grid">
        {currentQuestion.options.map((option, optIdx) => {
          let extraClass = '';
          const isSelected = selectedOption === optIdx || currentAnswer === optIdx;
          
          if (isQuestionAnswered || selectedOption !== null) {
            // Highlights after choice is made
            if (optIdx === currentQuestion.correctOptionIndex) {
              extraClass = 'correct';
            } else if (isSelected) {
              extraClass = 'incorrect';
            } else {
              extraClass = 'disabled';
            }
          }
          
          return (
            <button
              key={optIdx}
              type="button"
              className={`option-card ${extraClass}`}
              onClick={() => handleOptionClick(optIdx)}
              disabled={isQuestionAnswered || selectedOption !== null}
            >
              {option}
            </button>
          );
        })}
      </div>

      {/* Immediate feedback section */}
      {(selectedOption !== null || isQuestionAnswered) && (
        <div className="quiz-explanation">
          <p style={{ fontWeight: 650, color: 'var(--text-primary)', marginBottom: '0.25rem', fontSize: '0.9rem' }}>
            {selectedOption === currentQuestion.correctOptionIndex || currentAnswer === currentQuestion.correctOptionIndex
              ? "✓ Correct!" 
              : "✗ Incorrect"}
          </p>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            {currentQuestion.explanation}
          </p>
        </div>
      )}

      {/* Question Navigation */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem' }}>
        <button 
          className="btn btn-secondary" 
          onClick={onRestart}
          style={{ fontSize: '0.9rem' }}
        >
          Quit Quiz
        </button>

        <button
          className="btn btn-primary"
          onClick={handleNext}
          disabled={selectedOption === null && !isQuestionAnswered}
        >
          {currentIndex < activeQuestions.length - 1 ? "Next Question" : "View Results"}
        </button>
      </div>
    </div>
  );
}
