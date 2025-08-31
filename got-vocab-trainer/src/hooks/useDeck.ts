import { useState, useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import type { 
  Deck, 
  VocabularyItem, 
  StudyProgress, 
  StudySession,
  DeckGenerationMode 
} from '../types/vocabulary';

interface DeckOperations {
  currentDeck: Deck | null;
  allDecks: Deck[];
  createDeck: (name: string, description?: string) => Deck;
  loadDeck: (deckId: string) => void;
  deleteDeck: (deckId: string) => void;
  updateDeck: (deckId: string, updates: Partial<Deck>) => void;
  addVocabularyItems: (deckId: string, items: Omit<VocabularyItem, 'id' | 'createdAt' | 'updatedAt'>[]) => void;
  removeVocabularyItem: (deckId: string, itemId: string) => void;
  updateProgress: (deckId: string, itemId: string, progress: Partial<StudyProgress>) => void;
  getItemsForStudy: (deckId: string, mode: 'all' | 'due' | 'new', limit?: number) => VocabularyItem[];
  startStudySession: (deckId: string) => StudySession;
  endStudySession: (deckId: string, sessionId: string, stats: Partial<StudySession>) => void;
  getProgressStats: (deckId: string) => {
    total: number;
    new: number;
    learning: number;
    review: number;
    mastered: number;
  };
  exportDeck: (deckId: string) => string;
  importDeck: (jsonData: string) => Deck;
}

export function useDeck(): DeckOperations {
  const [allDecks, setAllDecks] = useLocalStorage<Deck[]>('got-vocab-decks', []);
  const [currentDeckId, setCurrentDeckId] = useLocalStorage<string | null>('got-vocab-current-deck', null);
  
  const currentDeck = allDecks.find(deck => deck.id === currentDeckId) || null;

  const generateId = () => {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
  };

  const createDeck = useCallback((name: string, description?: string): Deck => {
    const newDeck: Deck = {
      id: generateId(),
      name,
      description,
      items: [],
      progress: [],
      sessions: [],
      createdAt: new Date(),
      updatedAt: new Date(),
      settings: {
        cardsPerSession: 20,
        reviewMode: 'due',
        shuffleCards: true,
      },
    };

    setAllDecks(prev => [...prev, newDeck]);
    setCurrentDeckId(newDeck.id);
    return newDeck;
  }, [setAllDecks, setCurrentDeckId]);

  const loadDeck = useCallback((deckId: string) => {
    const deck = allDecks.find(d => d.id === deckId);
    if (deck) {
      setCurrentDeckId(deckId);
    }
  }, [allDecks, setCurrentDeckId]);

  const deleteDeck = useCallback((deckId: string) => {
    setAllDecks(prev => prev.filter(deck => deck.id !== deckId));
    if (currentDeckId === deckId) {
      setCurrentDeckId(null);
    }
  }, [setAllDecks, currentDeckId, setCurrentDeckId]);

  const updateDeck = useCallback((deckId: string, updates: Partial<Deck>) => {
    setAllDecks(prev => prev.map(deck => 
      deck.id === deckId 
        ? { ...deck, ...updates, updatedAt: new Date() }
        : deck
    ));
  }, [setAllDecks]);

  const addVocabularyItems = useCallback((
    deckId: string, 
    items: Omit<VocabularyItem, 'id' | 'createdAt' | 'updatedAt'>[]
  ) => {
    const now = new Date();
    const vocabularyItems: VocabularyItem[] = items.map(item => ({
      ...item,
      id: generateId(),
      createdAt: now,
      updatedAt: now,
    }));

    setAllDecks(prev => prev.map(deck => 
      deck.id === deckId 
        ? { 
            ...deck, 
            items: [...deck.items, ...vocabularyItems],
            progress: [
              ...deck.progress,
              ...vocabularyItems.map(item => ({
                itemId: item.id,
                easeFactor: 2.5,
                interval: 1,
                repetitions: 0,
                lastReviewed: now,
                nextReview: now,
                stage: 'new' as const,
              }))
            ],
            updatedAt: now
          }
        : deck
    ));
  }, [setAllDecks]);

  const removeVocabularyItem = useCallback((deckId: string, itemId: string) => {
    setAllDecks(prev => prev.map(deck => 
      deck.id === deckId 
        ? { 
            ...deck, 
            items: deck.items.filter(item => item.id !== itemId),
            progress: deck.progress.filter(progress => progress.itemId !== itemId),
            updatedAt: new Date()
          }
        : deck
    ));
  }, [setAllDecks]);

  const updateProgress = useCallback((deckId: string, itemId: string, progressUpdate: Partial<StudyProgress>) => {
    setAllDecks(prev => prev.map(deck => 
      deck.id === deckId 
        ? { 
            ...deck, 
            progress: deck.progress.map(progress => 
              progress.itemId === itemId 
                ? { ...progress, ...progressUpdate }
                : progress
            ),
            updatedAt: new Date()
          }
        : deck
    ));
  }, [setAllDecks]);

  const getItemsForStudy = useCallback((deckId: string, mode: 'all' | 'due' | 'new', limit?: number): VocabularyItem[] => {
    const deck = allDecks.find(d => d.id === deckId);
    if (!deck) return [];

    const now = new Date();
    let itemsToStudy: VocabularyItem[] = [];

    switch (mode) {
      case 'new':
        itemsToStudy = deck.items.filter(item => {
          const progress = deck.progress.find(p => p.itemId === item.id);
          return progress?.stage === 'new';
        });
        break;
      case 'due':
        itemsToStudy = deck.items.filter(item => {
          const progress = deck.progress.find(p => p.itemId === item.id);
          return progress && new Date(progress.nextReview) <= now;
        });
        break;
      case 'all':
      default:
        itemsToStudy = [...deck.items];
        break;
    }

    if (deck.settings.shuffleCards) {
      itemsToStudy = itemsToStudy.sort(() => Math.random() - 0.5);
    }

    return limit ? itemsToStudy.slice(0, limit) : itemsToStudy;
  }, [allDecks]);

  const startStudySession = useCallback((deckId: string): StudySession => {
    const session: StudySession = {
      id: generateId(),
      startedAt: new Date(),
      totalCards: 0,
      completedCards: 0,
      correctAnswers: 0,
      averageResponseTime: 0,
    };

    setAllDecks(prev => prev.map(deck => 
      deck.id === deckId 
        ? { ...deck, sessions: [...deck.sessions, session] }
        : deck
    ));

    return session;
  }, [setAllDecks]);

  const endStudySession = useCallback((deckId: string, sessionId: string, stats: Partial<StudySession>) => {
    setAllDecks(prev => prev.map(deck => 
      deck.id === deckId 
        ? { 
            ...deck, 
            sessions: deck.sessions.map(session => 
              session.id === sessionId 
                ? { ...session, ...stats, completedAt: new Date() }
                : session
            )
          }
        : deck
    ));
  }, [setAllDecks]);

  const getProgressStats = useCallback((deckId: string) => {
    const deck = allDecks.find(d => d.id === deckId);
    if (!deck) {
      return { total: 0, new: 0, learning: 0, review: 0, mastered: 0 };
    }

    const stats = deck.progress.reduce(
      (acc, progress) => {
        acc.total++;
        acc[progress.stage]++;
        return acc;
      },
      { total: 0, new: 0, learning: 0, review: 0, mastered: 0 }
    );

    return stats;
  }, [allDecks]);

  const exportDeck = useCallback((deckId: string): string => {
    const deck = allDecks.find(d => d.id === deckId);
    if (!deck) throw new Error('Deck not found');
    return JSON.stringify(deck, null, 2);
  }, [allDecks]);

  const importDeck = useCallback((jsonData: string): Deck => {
    try {
      const deck: Deck = JSON.parse(jsonData);
      // Generate new IDs to avoid conflicts
      const newDeck: Deck = {
        ...deck,
        id: generateId(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      setAllDecks(prev => [...prev, newDeck]);
      return newDeck;
    } catch (error) {
      throw new Error('Invalid deck format');
    }
  }, [setAllDecks]);

  return {
    currentDeck,
    allDecks,
    createDeck,
    loadDeck,
    deleteDeck,
    updateDeck,
    addVocabularyItems,
    removeVocabularyItem,
    updateProgress,
    getItemsForStudy,
    startStudySession,
    endStudySession,
    getProgressStats,
    exportDeck,
    importDeck,
  };
}