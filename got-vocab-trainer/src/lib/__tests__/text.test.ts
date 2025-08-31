import { describe, it, expect } from 'vitest';
import {
  parseSRT,
  timeToSeconds,
  secondsToTime,
  cleanText,
  tokenizeText,
  calculateWordFrequencies,
  filterByFrequency,
  getWordContext,
  generateVocabularyList,
  extractEpisodeInfo,
  type SubtitleEntry
} from '../text';

describe('text.ts', () => {
  describe('parseSRT', () => {
    it('should parse a simple SRT file', () => {
      const srtContent = `1
00:00:01,000 --> 00:00:03,000
Hello world

2
00:00:05,500 --> 00:00:08,000
This is a test subtitle`;

      const result = parseSRT(srtContent);
      
      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({
        id: 1,
        startTime: '00:00:01,000',
        endTime: '00:00:03,000',
        text: 'Hello world'
      });
      expect(result[1]).toEqual({
        id: 2,
        startTime: '00:00:05,500',
        endTime: '00:00:08,000',
        text: 'This is a test subtitle'
      });
    });

    it('should handle multi-line subtitles', () => {
      const srtContent = `1
00:00:01,000 --> 00:00:03,000
First line
Second line

2
00:00:05,500 --> 00:00:08,000
Single line`;

      const result = parseSRT(srtContent);
      
      expect(result).toHaveLength(2);
      expect(result[0].text).toBe('First line Second line');
      expect(result[1].text).toBe('Single line');
    });

    it('should skip malformed entries', () => {
      const srtContent = `1
00:00:01,000 --> 00:00:03,000
Valid entry

invalid
no timestamp
Invalid entry

3
00:00:10,000 --> 00:00:12,000
Another valid entry`;

      const result = parseSRT(srtContent);
      
      expect(result).toHaveLength(2);
      expect(result[0].id).toBe(1);
      expect(result[1].id).toBe(3);
    });
  });

  describe('timeToSeconds', () => {
    it('should convert time strings to seconds', () => {
      expect(timeToSeconds('00:00:01,000')).toBe(1);
      expect(timeToSeconds('00:01:30,500')).toBe(90.5);
      expect(timeToSeconds('01:05:45,250')).toBe(3945.25);
    });
  });

  describe('secondsToTime', () => {
    it('should convert seconds to time strings', () => {
      expect(secondsToTime(1)).toBe('00:00:01,000');
      expect(secondsToTime(90.5)).toBe('00:01:30,500');
      expect(secondsToTime(3945.25)).toBe('01:05:45,250');
    });

    it('should handle edge cases', () => {
      expect(secondsToTime(0)).toBe('00:00:00,000');
      expect(secondsToTime(0.001)).toBe('00:00:00,001');
    });
  });

  describe('cleanText', () => {
    it('should remove HTML tags', () => {
      expect(cleanText('<i>italic text</i>')).toBe('italic text');
      expect(cleanText('<b>bold</b> and <u>underlined</u>')).toBe('bold and underlined');
    });

    it('should remove speaker names in brackets', () => {
      expect(cleanText('[JOHN] Hello there')).toBe('Hello there');
      expect(cleanText('(MARY) How are you?')).toBe('How are you?');
    });

    it('should normalize whitespace', () => {
      expect(cleanText('  multiple    spaces  ')).toBe('multiple spaces');
      expect(cleanText('line\nbreaks\tand\ttabs')).toBe('line breaks and tabs');
    });

    it('should convert to lowercase', () => {
      expect(cleanText('UPPERCASE TEXT')).toBe('uppercase text');
      expect(cleanText('Mixed CaSe')).toBe('mixed case');
    });
  });

  describe('tokenizeText', () => {
    it('should split text into words', () => {
      expect(tokenizeText('Hello world')).toEqual(['hello', 'world']);
      expect(tokenizeText('This is a test.')).toEqual(['this', 'is', 'a', 'test']);
    });

    it('should handle contractions', () => {
      expect(tokenizeText("I'm happy, you're sad")).toEqual(["i'm", "happy", "you're", "sad"]);
      expect(tokenizeText("don't can't won't")).toEqual(["don't", "can't", "won't"]);
    });

    it('should remove punctuation except apostrophes', () => {
      expect(tokenizeText('Hello, world!')).toEqual(['hello', 'world']);
      expect(tokenizeText('Test... with... dots')).toEqual(['test', 'with', 'dots']);
    });

    it('should filter out empty strings and non-alphabetic tokens', () => {
      expect(tokenizeText('123 test 456')).toEqual(['test']);
      expect(tokenizeText('   ')).toEqual([]);
    });
  });

  describe('calculateWordFrequencies', () => {
    const testSubtitles: SubtitleEntry[] = [
      { id: 1, startTime: '00:00:01,000', endTime: '00:00:03,000', text: 'Hello world' },
      { id: 2, startTime: '00:00:04,000', endTime: '00:00:06,000', text: 'Hello there world' },
      { id: 3, startTime: '00:00:07,000', endTime: '00:00:09,000', text: 'Goodbye world' }
    ];

    it('should calculate word frequencies correctly', () => {
      const frequencies = calculateWordFrequencies(testSubtitles);
      
      expect(frequencies.hello.count).toBe(2);
      expect(frequencies.world.count).toBe(3);
      expect(frequencies.there.count).toBe(1);
      expect(frequencies.goodbye.count).toBe(1);
    });

    it('should store contexts for words', () => {
      const frequencies = calculateWordFrequencies(testSubtitles);
      
      expect(frequencies.hello.contexts).toHaveLength(2);
      expect(frequencies.world.contexts).toHaveLength(3);
    });

    it('should store positions for words', () => {
      const frequencies = calculateWordFrequencies(testSubtitles);
      
      expect(frequencies.hello.positions).toHaveLength(2);
      expect(frequencies.world.positions).toHaveLength(3);
    });
  });

  describe('filterByFrequency', () => {
    const mockFrequencies = {
      'the': { count: 100, contexts: [], positions: [] },
      'hello': { count: 5, contexts: [], positions: [] },
      'world': { count: 3, contexts: [], positions: [] },
      'test': { count: 1, contexts: [], positions: [] }
    };

    it('should filter words by minimum frequency', () => {
      const result = filterByFrequency(mockFrequencies, 3);
      expect(result).toEqual(['the', 'hello', 'world']);
    });

    it('should limit the number of words returned', () => {
      const result = filterByFrequency(mockFrequencies, 1, 2);
      expect(result).toHaveLength(2);
      expect(result).toEqual(['the', 'hello']);
    });

    it('should sort words by frequency (descending)', () => {
      const result = filterByFrequency(mockFrequencies, 1);
      expect(result[0]).toBe('the'); // highest frequency
      expect(result[result.length - 1]).toBe('test'); // lowest frequency
    });
  });

  describe('extractEpisodeInfo', () => {
    it('should extract season and episode from S01E01 format', () => {
      const result = extractEpisodeInfo('Game.of.Thrones.S01E01.mkv');
      expect(result).toEqual({
        season: 1,
        episode: 1,
        title: 'Game.of.Thrones.S01E01'
      });
    });

    it('should extract season and episode from 1x01 format', () => {
      const result = extractEpisodeInfo('Got.1x05.avi');
      expect(result).toEqual({
        season: 1,
        episode: 5,
        title: 'Got.1x05'
      });
    });

    it('should extract season and episode from verbose format', () => {
      const result = extractEpisodeInfo('Season 2 Episode 10.srt');
      expect(result).toEqual({
        season: 2,
        episode: 10,
        title: 'Season 2 Episode 10'
      });
    });

    it('should return null for unrecognized formats', () => {
      const result = extractEpisodeInfo('random-filename.txt');
      expect(result).toBeNull();
    });
  });

  describe('generateVocabularyList', () => {
    const testSubtitles: SubtitleEntry[] = [
      { id: 1, startTime: '00:00:01,000', endTime: '00:00:03,000', text: 'The king is dead' },
      { id: 2, startTime: '00:00:04,000', endTime: '00:00:06,000', text: 'Long live the king' },
      { id: 3, startTime: '00:00:07,000', endTime: '00:00:09,000', text: 'The realm needs a new king' }
    ];

    it('should generate vocabulary list with default options', () => {
      const result = generateVocabularyList(testSubtitles);
      
      expect(result.length).toBeGreaterThan(0);
      expect(result[0]).toHaveProperty('word');
      expect(result[0]).toHaveProperty('frequency');
      expect(result[0]).toHaveProperty('contexts');
    });

    it('should exclude common words by default', () => {
      const result = generateVocabularyList(testSubtitles);
      const words = result.map(item => item.word);
      
      expect(words).not.toContain('the');
      expect(words).not.toContain('a');
      expect(words).not.toContain('is');
    });

    it('should include common words when excludeCommonWords is false', () => {
      const result = generateVocabularyList(testSubtitles, { excludeCommonWords: false });
      const words = result.map(item => item.word);
      
      expect(words).toContain('the');
    });

    it('should respect minFrequency option', () => {
      const result = generateVocabularyList(testSubtitles, { minFrequency: 3 });
      
      result.forEach(item => {
        expect(item.frequency).toBeGreaterThanOrEqual(3);
      });
    });

    it('should respect maxWords option', () => {
      const result = generateVocabularyList(testSubtitles, { maxWords: 2 });
      expect(result).toHaveLength(2);
    });

    it('should sort by frequency (descending)', () => {
      const result = generateVocabularyList(testSubtitles, { excludeCommonWords: false });
      
      for (let i = 1; i < result.length; i++) {
        expect(result[i - 1].frequency).toBeGreaterThanOrEqual(result[i].frequency);
      }
    });
  });
});