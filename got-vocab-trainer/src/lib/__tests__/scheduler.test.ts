import { describe, it, expect } from 'vitest';
import {
  calculateSM2,
  gradeToSM2,
  getDueCards,
  getNewCards,
  getLearningCards,
  getReviewCards,
  sortCardsByPriority,
  getStudySession,
  calculateRetention,
  predictWorkload,
  createInitialProgress,
  defaultGrading,
  type StudyGrade
} from '../scheduler';
import type { StudyProgress } from '../../types/vocabulary';

describe('scheduler.ts', () => {
  const mockProgress: StudyProgress = {
    itemId: 'test-item-1',
    easeFactor: 2.5,
    interval: 1,
    repetitions: 0,
    lastReviewed: new Date('2024-01-01'),
    nextReview: new Date('2024-01-01'),
    stage: 'new'
  };

  describe('calculateSM2', () => {
    it('should handle first correct response (grade >= 3)', () => {
      const result = calculateSM2(mockProgress, 4, new Date('2024-01-02'));
      
      expect(result.interval).toBe(1);
      expect(result.repetitions).toBe(1);
      expect(result.stage).toBe('learning');
      expect(result.easeFactor).toBeGreaterThan(2.5);
    });

    it('should handle second correct response', () => {
      const progressAfterFirst: StudyProgress = {
        ...mockProgress,
        repetitions: 1,
        stage: 'learning'
      };
      
      const result = calculateSM2(progressAfterFirst, 4, new Date('2024-01-02'));
      
      expect(result.interval).toBe(6);
      expect(result.repetitions).toBe(2);
      expect(result.stage).toBe('review');
    });

    it('should calculate interval using ease factor after second repetition', () => {
      const progressAfterSecond: StudyProgress = {
        ...mockProgress,
        repetitions: 2,
        interval: 6,
        easeFactor: 2.5,
        stage: 'review'
      };
      
      const result = calculateSM2(progressAfterSecond, 4, new Date('2024-01-02'));
      
      expect(result.interval).toBe(Math.round(6 * 2.5)); // 15
      expect(result.repetitions).toBe(3);
      expect(result.stage).toBe('review');
    });

    it('should reset progress on incorrect response (grade < 3)', () => {
      const matureProgress: StudyProgress = {
        ...mockProgress,
        repetitions: 5,
        interval: 30,
        stage: 'review'
      };
      
      const result = calculateSM2(matureProgress, 1, new Date('2024-01-02'));
      
      expect(result.interval).toBe(1);
      expect(result.repetitions).toBe(0);
      expect(result.stage).toBe('learning');
    });

    it('should update ease factor correctly', () => {
      const perfectGradeResult = calculateSM2(mockProgress, 5, new Date('2024-01-02'));
      expect(perfectGradeResult.easeFactor).toBeGreaterThan(2.5);
      
      const poorGradeResult = calculateSM2(mockProgress, 3, new Date('2024-01-02'));
      expect(poorGradeResult.easeFactor).toBeLessThan(2.5);
    });

    it('should enforce minimum ease factor of 1.3', () => {
      const lowEaseProgress: StudyProgress = {
        ...mockProgress,
        easeFactor: 1.4
      };
      
      const result = calculateSM2(lowEaseProgress, 0, new Date('2024-01-02'));
      expect(result.easeFactor).toBeGreaterThanOrEqual(1.3);
    });

    it('should set mastered stage for long intervals and high ease factor', () => {
      const matureProgress: StudyProgress = {
        ...mockProgress,
        repetitions: 8,
        interval: 180,
        easeFactor: 2.6,
        stage: 'review'
      };
      
      const result = calculateSM2(matureProgress, 4, new Date('2024-01-02'));
      expect(result.stage).toBe('mastered');
    });

    it('should calculate next review date correctly', () => {
      const reviewDate = new Date('2024-01-01');
      const result = calculateSM2(mockProgress, 4, reviewDate);
      
      const expectedDate = new Date('2024-01-01');
      expectedDate.setDate(expectedDate.getDate() + result.interval);
      
      expect(result.nextReview.getTime()).toBe(expectedDate.getTime());
    });
  });

  describe('gradeToSM2', () => {
    it('should convert button presses to SM2 grades', () => {
      expect(gradeToSM2('again')).toBe(defaultGrading.again);
      expect(gradeToSM2('hard')).toBe(defaultGrading.hard);
      expect(gradeToSM2('good')).toBe(defaultGrading.good);
      expect(gradeToSM2('easy')).toBe(defaultGrading.easy);
    });
  });

  describe('getDueCards', () => {
    const currentDate = new Date('2024-01-15');
    const progressList: StudyProgress[] = [
      {
        itemId: 'due-1',
        easeFactor: 2.5,
        interval: 1,
        repetitions: 1,
        lastReviewed: new Date('2024-01-10'),
        nextReview: new Date('2024-01-14'), // due yesterday
        stage: 'learning'
      },
      {
        itemId: 'due-2',
        easeFactor: 2.5,
        interval: 1,
        repetitions: 1,
        lastReviewed: new Date('2024-01-14'),
        nextReview: new Date('2024-01-15'), // due today
        stage: 'learning'
      },
      {
        itemId: 'not-due',
        easeFactor: 2.5,
        interval: 1,
        repetitions: 1,
        lastReviewed: new Date('2024-01-14'),
        nextReview: new Date('2024-01-16'), // due tomorrow
        stage: 'learning'
      }
    ];

    it('should return only due cards', () => {
      const result = getDueCards(progressList, currentDate);
      
      expect(result).toHaveLength(2);
      expect(result.map(p => p.itemId)).toEqual(['due-1', 'due-2']);
    });
  });

  describe('getNewCards', () => {
    const progressList: StudyProgress[] = [
      { ...mockProgress, itemId: 'new-1', stage: 'new' },
      { ...mockProgress, itemId: 'new-2', stage: 'new' },
      { ...mockProgress, itemId: 'new-3', stage: 'new' },
      { ...mockProgress, itemId: 'learning-1', stage: 'learning' },
      { ...mockProgress, itemId: 'review-1', stage: 'review' }
    ];

    it('should return only new cards', () => {
      const result = getNewCards(progressList);
      
      expect(result).toHaveLength(3);
      expect(result.every(p => p.stage === 'new')).toBe(true);
    });

    it('should respect limit parameter', () => {
      const result = getNewCards(progressList, 2);
      
      expect(result).toHaveLength(2);
      expect(result.every(p => p.stage === 'new')).toBe(true);
    });
  });

  describe('getLearningCards', () => {
    const currentDate = new Date('2024-01-15');
    const progressList: StudyProgress[] = [
      {
        ...mockProgress,
        itemId: 'learning-due',
        stage: 'learning',
        nextReview: new Date('2024-01-14')
      },
      {
        ...mockProgress,
        itemId: 'learning-not-due',
        stage: 'learning',
        nextReview: new Date('2024-01-16')
      },
      {
        ...mockProgress,
        itemId: 'review-1',
        stage: 'review',
        nextReview: new Date('2024-01-14')
      }
    ];

    it('should return only due learning cards', () => {
      const result = getLearningCards(progressList, currentDate);
      
      expect(result).toHaveLength(1);
      expect(result[0].itemId).toBe('learning-due');
      expect(result[0].stage).toBe('learning');
    });
  });

  describe('sortCardsByPriority', () => {
    const currentDate = new Date('2024-01-15');
    const progressList: StudyProgress[] = [
      {
        ...mockProgress,
        itemId: 'new-card',
        stage: 'new',
        nextReview: new Date('2024-01-15')
      },
      {
        ...mockProgress,
        itemId: 'overdue-learning',
        stage: 'learning',
        nextReview: new Date('2024-01-13') // overdue
      },
      {
        ...mockProgress,
        itemId: 'overdue-review',
        stage: 'review',
        nextReview: new Date('2024-01-13') // overdue
      },
      {
        ...mockProgress,
        itemId: 'due-learning',
        stage: 'learning',
        nextReview: new Date('2024-01-15')
      },
      {
        ...mockProgress,
        itemId: 'mastered',
        stage: 'mastered',
        nextReview: new Date('2024-01-20')
      }
    ];

    it('should sort cards by priority', () => {
      const result = sortCardsByPriority(progressList);
      
      // Expected order: overdue learning, overdue review, new, due learning, mastered
      expect(result[0].itemId).toBe('overdue-learning');
      expect(result[1].itemId).toBe('overdue-review');
      expect(result[4].itemId).toBe('mastered'); // lowest priority
    });
  });

  describe('getStudySession', () => {
    const currentDate = new Date('2024-01-15');
    const progressList: StudyProgress[] = [
      ...Array(5).fill(null).map((_, i) => ({
        ...mockProgress,
        itemId: `new-${i}`,
        stage: 'new' as const,
        nextReview: currentDate
      })),
      ...Array(3).fill(null).map((_, i) => ({
        ...mockProgress,
        itemId: `learning-${i}`,
        stage: 'learning' as const,
        nextReview: new Date('2024-01-14') // due
      })),
      ...Array(10).fill(null).map((_, i) => ({
        ...mockProgress,
        itemId: `review-${i}`,
        stage: 'review' as const,
        nextReview: new Date('2024-01-14') // due
      }))
    ];

    it('should return a study session with default options', () => {
      const result = getStudySession(progressList);
      
      expect(result.length).toBeGreaterThan(0);
      expect(result.length).toBeLessThanOrEqual(120); // default limits
    });

    it('should respect newCardLimit', () => {
      const result = getStudySession(progressList, { newCardLimit: 2 });
      const newCards = result.filter(p => p.stage === 'new');
      
      expect(newCards.length).toBeLessThanOrEqual(2);
    });

    it('should respect reviewLimit', () => {
      const result = getStudySession(progressList, { reviewLimit: 5 });
      const reviewCards = result.filter(p => p.stage === 'review');
      
      expect(reviewCards.length).toBeLessThanOrEqual(5);
    });

    it('should exclude card types when options are false', () => {
      const result = getStudySession(progressList, {
        includeNewCards: false,
        includeReviewCards: false
      });
      
      expect(result.every(p => p.stage === 'learning')).toBe(true);
    });
  });

  describe('calculateRetention', () => {
    const progressList: StudyProgress[] = [
      { ...mockProgress, itemId: '1', stage: 'new', easeFactor: 2.5 },
      { ...mockProgress, itemId: '2', stage: 'learning', easeFactor: 2.0 },
      { ...mockProgress, itemId: '3', stage: 'review', easeFactor: 2.8 },
      { ...mockProgress, itemId: '4', stage: 'mastered', easeFactor: 3.0 }
    ];

    it('should calculate retention statistics', () => {
      const result = calculateRetention(progressList);
      
      expect(result).toHaveProperty('overall');
      expect(result).toHaveProperty('byStage');
      expect(result).toHaveProperty('totalCards');
      expect(result).toHaveProperty('matureCards');
      
      expect(result.totalCards).toBe(4);
      expect(result.matureCards).toBe(2); // review + mastered
      expect(typeof result.overall).toBe('number');
    });

    it('should handle empty progress list', () => {
      const result = calculateRetention([]);
      
      expect(result.overall).toBe(0);
      expect(result.totalCards).toBe(0);
      expect(result.matureCards).toBe(0);
    });
  });

  describe('predictWorkload', () => {
    const baseDate = new Date('2024-01-15');
    const progressList: StudyProgress[] = [
      {
        ...mockProgress,
        itemId: 'today',
        nextReview: new Date('2024-01-15')
      },
      {
        ...mockProgress,
        itemId: 'tomorrow',
        nextReview: new Date('2024-01-16')
      },
      {
        ...mockProgress,
        itemId: 'day-after',
        stage: 'review',
        nextReview: new Date('2024-01-17')
      }
    ];

    it('should predict workload for upcoming days', () => {
      const result = predictWorkload(progressList, 7);
      
      expect(result).toHaveLength(7);
      expect(result[0].date.toDateString()).toBe(baseDate.toDateString());
      
      result.forEach(day => {
        expect(day).toHaveProperty('date');
        expect(day).toHaveProperty('newCards');
        expect(day).toHaveProperty('reviewCards');
        expect(day).toHaveProperty('totalCards');
        expect(day.totalCards).toBe(day.newCards + day.reviewCards);
      });
    });
  });

  describe('createInitialProgress', () => {
    it('should create initial progress with correct defaults', () => {
      const itemId = 'test-item';
      const result = createInitialProgress(itemId);
      
      expect(result).toEqual({
        itemId,
        easeFactor: 2.5,
        interval: 1,
        repetitions: 0,
        lastReviewed: expect.any(Date),
        nextReview: expect.any(Date),
        stage: 'new'
      });
      
      expect(result.lastReviewed.getTime()).toBe(result.nextReview.getTime());
    });

    it('should use provided date', () => {
      const customDate = new Date('2024-01-01');
      const result = createInitialProgress('test', customDate);
      
      expect(result.lastReviewed).toEqual(customDate);
      expect(result.nextReview).toEqual(customDate);
    });
  });
});