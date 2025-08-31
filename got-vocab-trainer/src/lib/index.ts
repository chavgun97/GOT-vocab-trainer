// Text processing and SRT parsing
export {
  parseSRT,
  timeToSeconds,
  secondsToTime,
  cleanText,
  tokenizeText,
  calculateWordFrequencies,
  filterByFrequency,
  getWordContext,
  generateVocabularyList,
  extractEpisodeInfo
} from './text';

export type {
  SubtitleEntry,
  TokenizedWord,
  WordFrequency
} from './text';

// SM-2 Spaced repetition scheduler
export {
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
  defaultGrading
} from './scheduler';

export type {
  StudyGrade,
  SM2Result,
  GradingOptions
} from './scheduler';

// Text-to-speech service
export {
  TTSService,
  createTTSService,
  validateApiKey,
  testTTS,
  getPreferredVoice,
  initializeBrowserVoices
} from './tts';

export type {
  TTSOptions,
  BrowserVoice,
  OpenAITTSOptions
} from './tts';