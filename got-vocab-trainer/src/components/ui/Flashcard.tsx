import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Button } from './Button';

interface FlashcardProps {
  word: string;
  examples: string[];
  source: string;
  type: 'word' | 'phrase';
  onRate: (rating: 'again' | 'hard' | 'good' | 'easy') => void;
  onNext: () => void;
  className?: string;
  autoReveal?: boolean;
}

const Flashcard: React.FC<FlashcardProps> = ({
  word,
  examples,
  source,
  type,
  onRate,
  onNext,
  className,
  autoReveal = false
}) => {
  const [isFlipped, setIsFlipped] = useState(autoReveal);
  const [showRating, setShowRating] = useState(false);

  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (!isFlipped && event.code === 'Space') {
        event.preventDefault();
        handleFlip();
        return;
      }

      if (isFlipped && showRating) {
        switch (event.key) {
          case '1':
            handleRate('again');
            break;
          case '2':
            handleRate('hard');
            break;
          case '3':
            handleRate('good');
            break;
          case '4':
            handleRate('easy');
            break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [isFlipped, showRating]);

  const handleFlip = () => {
    setIsFlipped(true);
    setTimeout(() => setShowRating(true), 300);
  };

  const handleRate = (rating: 'again' | 'hard' | 'good' | 'easy') => {
    onRate(rating);
    setIsFlipped(false);
    setShowRating(false);
    setTimeout(() => onNext(), 500);
  };

  const playAudio = () => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(word);
      utterance.rate = 0.8;
      utterance.lang = 'en-US';
      speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className={cn('perspective-1000', className)}>
      <div
        className={cn(
          'flip-card-inner w-full h-80 transition-transform duration-700 transform-style-preserve-3d cursor-pointer',
          isFlipped && 'rotate-y-180'
        )}
        onClick={!isFlipped ? handleFlip : undefined}
      >
        {/* Front of card */}
        <div className="flip-card-front absolute inset-0 w-full h-full backface-hidden">
          <div className="got-card p-8 h-full flex flex-col items-center justify-center text-center glow-gold">
            <div className="mb-6">
              <span className="inline-block px-3 py-1 text-xs font-cinzel bg-got-gold text-got-bg rounded-full mb-4">
                {type.toUpperCase()}
              </span>
            </div>
            
            <h2 className="text-4xl font-cinzel font-bold text-got-gold mb-6 text-shadow">
              {word}
            </h2>
            
            <div className="flex items-center space-x-4 text-got-text-secondary mb-8">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  playAudio();
                }}
                className="flex items-center space-x-2 hover:text-got-gold transition-colors duration-200"
                title="Play pronunciation"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 14.142M6.343 6.343A8 8 0 004.222 12a8.001 8.001 0 002.121 5.657m-.707-4.242A6 6 0 005.636 12a6.002 6.002 0 00.707 1.415l.707-.708z" />
                </svg>
                <span className="text-sm">Listen</span>
              </button>
              
              <span className="text-sm">
                From: <span className="text-got-gold font-medium">{source}</span>
              </span>
            </div>

            <div className="flex items-center space-x-2 text-sm text-got-text-secondary animate-pulse">
              <kbd className="px-2 py-1 bg-got-surface border border-got-border rounded text-xs">Space</kbd>
              <span>to reveal answer</span>
            </div>
          </div>
        </div>

        {/* Back of card */}
        <div className="flip-card-back absolute inset-0 w-full h-full backface-hidden rotate-y-180">
          <div className="got-card p-6 h-full flex flex-col">
            {/* Header with word and audio */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <h3 className="text-xl font-cinzel text-got-gold">{word}</h3>
                <button
                  onClick={playAudio}
                  className="text-got-text-secondary hover:text-got-gold transition-colors duration-200"
                  title="Play pronunciation"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 14.142M6.343 6.343A8 8 0 004.222 12a8.001 8.001 0 002.121 5.657m-.707-4.242A6 6 0 005.636 12a6.002 6.002 0 00.707 1.415l.707-.708z" />
                  </svg>
                </button>
              </div>
              <span className="text-sm text-got-text-secondary">{source}</span>
            </div>

            {/* Examples */}
            <div className="flex-1 mb-6">
              <h4 className="text-sm font-semibold text-got-text mb-3">Examples:</h4>
              <div className="space-y-3">
                {examples.slice(0, 3).map((example, index) => (
                  <div
                    key={index}
                    className="bg-got-surface/50 border border-got-border rounded-lg p-3 animate-fade-in"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <p className="text-got-text-secondary text-sm italic">
                      "{example}"
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Rating buttons */}
            {showRating && (
              <div className="animate-slide-up">
                <div className="grid grid-cols-4 gap-2 mb-3">
                  <Button
                    variant="error"
                    size="sm"
                    onClick={() => handleRate('again')}
                    className="flex flex-col items-center py-3"
                  >
                    <span className="font-bold">1</span>
                    <span className="text-xs">Again</span>
                  </Button>
                  <Button
                    variant="warning"
                    size="sm"
                    onClick={() => handleRate('hard')}
                    className="flex flex-col items-center py-3"
                  >
                    <span className="font-bold">2</span>
                    <span className="text-xs">Hard</span>
                  </Button>
                  <Button
                    variant="success"
                    size="sm"
                    onClick={() => handleRate('good')}
                    className="flex flex-col items-center py-3"
                  >
                    <span className="font-bold">3</span>
                    <span className="text-xs">Good</span>
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleRate('easy')}
                    className="flex flex-col items-center py-3"
                  >
                    <span className="font-bold">4</span>
                    <span className="text-xs">Easy</span>
                  </Button>
                </div>
                <p className="text-xs text-center text-got-text-secondary">
                  Use keyboard numbers 1-4 or click buttons
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Flashcard;