import type { StudyProgress } from '../types/vocabulary';

export type StudyGrade = 0 | 1 | 2 | 3 | 4 | 5;

export interface SM2Result {
  easeFactor: number;
  interval: number;
  repetitions: number;
  nextReview: Date;
  stage: 'new' | 'learning' | 'review' | 'mastered';
}

export interface GradingOptions {
  again: StudyGrade;     // 0 - Complete blackout
  hard: StudyGrade;      // 1-2 - Incorrect with effort  
  good: StudyGrade;      // 3-4 - Correct with effort
  easy: StudyGrade;      // 5 - Perfect response
}

export const defaultGrading: GradingOptions = {
  again: 0,
  hard: 2,
  good: 4,
  easy: 5
};

export function calculateSM2(
  progress: StudyProgress,
  grade: StudyGrade,
  reviewDate: Date = new Date()
): SM2Result {
  let { easeFactor, interval, repetitions } = progress;
  let stage: 'new' | 'learning' | 'review' | 'mastered' = progress.stage;

  // SM-2 Algorithm Implementation
  if (grade >= 3) {
    // Correct response
    if (repetitions === 0) {
      interval = 1;
    } else if (repetitions === 1) {
      interval = 6;
    } else {
      interval = Math.round(interval * easeFactor);
    }
    repetitions += 1;
    
    // Update stage based on performance
    if (repetitions === 1) {
      stage = 'learning';
    } else if (repetitions >= 2) {
      stage = 'review';
    }
    
    // Consider mastered after consistent good performance
    if (repetitions >= 8 && interval >= 180 && easeFactor >= 2.5) {
      stage = 'mastered';
    }
  } else {
    // Incorrect response - reset
    repetitions = 0;
    interval = 1;
    stage = 'learning';
  }

  // Update ease factor
  const newEaseFactor = easeFactor + (0.1 - (5 - grade) * (0.08 + (5 - grade) * 0.02));
  easeFactor = Math.max(1.3, newEaseFactor); // Minimum ease factor is 1.3

  // Calculate next review date
  const nextReview = new Date(reviewDate);
  nextReview.setDate(nextReview.getDate() + interval);

  return {
    easeFactor,
    interval,
    repetitions,
    nextReview,
    stage
  };
}

export function gradeToSM2(buttonPressed: 'again' | 'hard' | 'good' | 'easy'): StudyGrade {
  const grading = defaultGrading;
  return grading[buttonPressed];
}

export function getDueCards(progressList: StudyProgress[], currentDate: Date = new Date()): StudyProgress[] {
  return progressList.filter(progress => {
    const nextReviewDate = new Date(progress.nextReview);
    return nextReviewDate <= currentDate;
  });
}

export function getNewCards(progressList: StudyProgress[], limit: number = 20): StudyProgress[] {
  return progressList
    .filter(progress => progress.stage === 'new')
    .slice(0, limit);
}

export function getLearningCards(progressList: StudyProgress[], currentDate: Date = new Date()): StudyProgress[] {
  return progressList.filter(progress => {
    const nextReviewDate = new Date(progress.nextReview);
    return progress.stage === 'learning' && nextReviewDate <= currentDate;
  });
}

export function getReviewCards(progressList: StudyProgress[], currentDate: Date = new Date()): StudyProgress[] {
  return progressList.filter(progress => {
    const nextReviewDate = new Date(progress.nextReview);
    return progress.stage === 'review' && nextReviewDate <= currentDate;
  });
}

export function sortCardsByPriority(progressList: StudyProgress[]): StudyProgress[] {
  return [...progressList].sort((a, b) => {
    // Priority order: overdue learning > overdue review > new > due learning > due review
    const now = new Date();
    
    const aOverdue = new Date(a.nextReview) < now;
    const bOverdue = new Date(b.nextReview) < now;
    
    // Stage priority scores
    const stagePriority = {
      'new': 3,
      'learning': aOverdue ? 5 : 2,
      'review': bOverdue ? 4 : 1,
      'mastered': 0
    };
    
    const aPriority = stagePriority[a.stage];
    const bPriority = stagePriority[b.stage];
    
    if (aPriority !== bPriority) {
      return bPriority - aPriority; // Higher priority first
    }
    
    // If same priority, sort by next review date (older first)
    return new Date(a.nextReview).getTime() - new Date(b.nextReview).getTime();
  });
}

export function getStudySession(
  progressList: StudyProgress[],
  options: {
    newCardLimit?: number;
    reviewLimit?: number;
    includeNewCards?: boolean;
    includeLearningCards?: boolean;
    includeReviewCards?: boolean;
  } = {}
): StudyProgress[] {
  const {
    newCardLimit = 20,
    reviewLimit = 100,
    includeNewCards = true,
    includeLearningCards = true,
    includeReviewCards = true
  } = options;

  const currentDate = new Date();
  let sessionCards: StudyProgress[] = [];

  // Add learning cards first (highest priority)
  if (includeLearningCards) {
    sessionCards.push(...getLearningCards(progressList, currentDate));
  }

  // Add due review cards
  if (includeReviewCards) {
    const reviewCards = getReviewCards(progressList, currentDate);
    sessionCards.push(...reviewCards.slice(0, reviewLimit));
  }

  // Add new cards if there's room
  if (includeNewCards && sessionCards.length < newCardLimit + reviewLimit) {
    const availableSlots = Math.max(0, newCardLimit + reviewLimit - sessionCards.length);
    const newCards = getNewCards(progressList, Math.min(newCardLimit, availableSlots));
    sessionCards.push(...newCards);
  }

  // Sort by priority and return
  return sortCardsByPriority(sessionCards);
}

export function calculateRetention(progressList: StudyProgress[]): {
  overall: number;
  byStage: Record<string, number>;
  totalCards: number;
  matureCards: number;
} {
  const totalCards = progressList.length;
  const matureCards = progressList.filter(p => p.stage === 'review' || p.stage === 'mastered').length;
  
  const stageGroups = progressList.reduce((acc, progress) => {
    if (!acc[progress.stage]) acc[progress.stage] = [];
    acc[progress.stage].push(progress);
    return acc;
  }, {} as Record<string, StudyProgress[]>);

  const byStage: Record<string, number> = {};
  
  Object.entries(stageGroups).forEach(([stage, cards]) => {
    // Calculate retention based on ease factors
    const avgEaseFactor = cards.reduce((sum, card) => sum + card.easeFactor, 0) / cards.length;
    // Convert ease factor (1.3-2.5) to percentage (0-100%)
    byStage[stage] = Math.round(((avgEaseFactor - 1.3) / (2.5 - 1.3)) * 100);
  });

  // Overall retention weighted by card maturity
  const overall = totalCards === 0 ? 0 : Math.round(
    progressList.reduce((sum, progress) => {
      const weight = progress.stage === 'new' ? 0.1 : 
                    progress.stage === 'learning' ? 0.3 :
                    progress.stage === 'review' ? 0.8 : 1.0;
      return sum + (((progress.easeFactor - 1.3) / (2.5 - 1.3)) * 100 * weight);
    }, 0) / progressList.reduce((sum, progress) => {
      const weight = progress.stage === 'new' ? 0.1 : 
                    progress.stage === 'learning' ? 0.3 :
                    progress.stage === 'review' ? 0.8 : 1.0;
      return sum + weight;
    }, 0)
  );

  return {
    overall,
    byStage,
    totalCards,
    matureCards
  };
}

export function predictWorkload(
  progressList: StudyProgress[],
  daysAhead: number = 7
): Array<{ date: Date; newCards: number; reviewCards: number; totalCards: number }> {
  const predictions: Array<{ date: Date; newCards: number; reviewCards: number; totalCards: number }> = [];
  
  for (let i = 0; i < daysAhead; i++) {
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + i);
    targetDate.setHours(0, 0, 0, 0);
    
    const nextDay = new Date(targetDate);
    nextDay.setDate(nextDay.getDate() + 1);
    
    const cardsForDay = progressList.filter(progress => {
      const reviewDate = new Date(progress.nextReview);
      reviewDate.setHours(0, 0, 0, 0);
      return reviewDate.getTime() === targetDate.getTime();
    });
    
    const newCards = cardsForDay.filter(p => p.stage === 'new').length;
    const reviewCards = cardsForDay.filter(p => p.stage === 'learning' || p.stage === 'review').length;
    
    predictions.push({
      date: targetDate,
      newCards,
      reviewCards,
      totalCards: newCards + reviewCards
    });
  }
  
  return predictions;
}

export function createInitialProgress(itemId: string, createdDate: Date = new Date()): StudyProgress {
  return {
    itemId,
    easeFactor: 2.5, // Default ease factor
    interval: 1,     // Start with 1 day interval
    repetitions: 0,  // No repetitions yet
    lastReviewed: createdDate,
    nextReview: createdDate, // Available for study immediately
    stage: 'new'
  };
}