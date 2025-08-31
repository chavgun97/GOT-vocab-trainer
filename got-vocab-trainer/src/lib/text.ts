export interface SubtitleEntry {
  id: number;
  startTime: string;
  endTime: string;
  text: string;
}

export interface TokenizedWord {
  word: string;
  originalForm: string;
  frequency: number;
  position: number;
  context?: string;
}

export interface WordFrequency {
  [word: string]: {
    count: number;
    contexts: string[];
    positions: number[];
  };
}

export function parseSRT(srtContent: string): SubtitleEntry[] {
  const entries: SubtitleEntry[] = [];
  const blocks = srtContent.trim().split(/\n\s*\n/);

  for (const block of blocks) {
    const lines = block.trim().split('\n');
    if (lines.length >= 3) {
      const id = parseInt(lines[0].trim(), 10);
      const timeLine = lines[1].trim();
      const textLines = lines.slice(2);
      
      // Parse time format: 00:01:23,456 --> 00:01:25,789
      const timeMatch = timeLine.match(/(\d{2}:\d{2}:\d{2},\d{3})\s*-->\s*(\d{2}:\d{2}:\d{2},\d{3})/);
      
      if (timeMatch && !isNaN(id)) {
        entries.push({
          id,
          startTime: timeMatch[1],
          endTime: timeMatch[2],
          text: textLines.join(' ').trim()
        });
      }
    }
  }

  return entries;
}

export function timeToSeconds(timeString: string): number {
  const [time, milliseconds] = timeString.split(',');
  const [hours, minutes, seconds] = time.split(':').map(Number);
  return hours * 3600 + minutes * 60 + seconds + parseInt(milliseconds) / 1000;
}

export function secondsToTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  const milliseconds = Math.floor((seconds % 1) * 1000);
  
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')},${milliseconds.toString().padStart(3, '0')}`;
}

export function cleanText(text: string): string {
  return text
    // Remove HTML tags
    .replace(/<[^>]*>/g, '')
    // Remove speaker names in brackets or parentheses
    .replace(/[\[\(][^\]\)]*[\]\)]/g, '')
    // Remove multiple spaces
    .replace(/\s+/g, ' ')
    // Remove leading/trailing whitespace
    .trim()
    // Convert to lowercase for processing
    .toLowerCase();
}

export function tokenizeText(text: string): string[] {
  const cleanedText = cleanText(text);
  
  // Split on word boundaries, keeping contractions together
  const words = cleanedText
    .split(/\s+/)
    .map(word => word.replace(/[^\w']/g, ''))
    .filter(word => word.length > 0 && /[a-zA-Z]/.test(word));

  return words;
}

export function calculateWordFrequencies(subtitles: SubtitleEntry[]): WordFrequency {
  const frequencies: WordFrequency = {};
  
  subtitles.forEach((entry, index) => {
    const words = tokenizeText(entry.text);
    const context = entry.text.substring(0, 100); // First 100 chars as context
    
    words.forEach((word, wordIndex) => {
      if (!frequencies[word]) {
        frequencies[word] = {
          count: 0,
          contexts: [],
          positions: []
        };
      }
      
      frequencies[word].count++;
      frequencies[word].positions.push(index * 1000 + wordIndex); // Encode entry and word position
      
      // Add context if not already present (max 3 contexts)
      if (frequencies[word].contexts.length < 3 && 
          !frequencies[word].contexts.includes(context)) {
        frequencies[word].contexts.push(context);
      }
    });
  });
  
  return frequencies;
}

export function filterByFrequency(
  frequencies: WordFrequency, 
  minFrequency: number = 2, 
  maxWords?: number
): string[] {
  const filteredWords = Object.entries(frequencies)
    .filter(([_, data]) => data.count >= minFrequency)
    .sort(([_, a], [__, b]) => b.count - a.count)
    .map(([word, _]) => word);
  
  return maxWords ? filteredWords.slice(0, maxWords) : filteredWords;
}

export function getWordContext(
  word: string, 
  frequencies: WordFrequency, 
  subtitles: SubtitleEntry[]
): string[] {
  const wordData = frequencies[word];
  if (!wordData) return [];
  
  // Get up to 3 different contexts where the word appears
  const contexts: string[] = [];
  
  for (const position of wordData.positions.slice(0, 5)) { // Check first 5 positions
    const entryIndex = Math.floor(position / 1000);
    const entry = subtitles[entryIndex];
    
    if (entry) {
      const sentences = entry.text.split(/[.!?]+/).filter(s => s.trim().length > 0);
      for (const sentence of sentences) {
        if (sentence.toLowerCase().includes(word) && !contexts.includes(sentence.trim())) {
          contexts.push(sentence.trim());
          if (contexts.length >= 3) break;
        }
      }
    }
    
    if (contexts.length >= 3) break;
  }
  
  return contexts;
}

export function generateVocabularyList(
  subtitles: SubtitleEntry[],
  options: {
    minFrequency?: number;
    maxWords?: number;
    excludeCommonWords?: boolean;
  } = {}
): Array<{
  word: string;
  frequency: number;
  contexts: string[];
}> {
  const { minFrequency = 2, maxWords, excludeCommonWords = true } = options;
  
  // Common English words to exclude
  const commonWords = new Set([
    'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'i', 'it', 'for', 
    'not', 'on', 'with', 'he', 'as', 'you', 'do', 'at', 'this', 'but', 'his', 
    'by', 'from', 'they', 'we', 'say', 'her', 'she', 'or', 'an', 'will', 'my',
    'one', 'all', 'would', 'there', 'their', 'what', 'so', 'up', 'out', 'if',
    'about', 'who', 'get', 'which', 'go', 'me', 'when', 'make', 'can', 'like',
    'no', 'just', 'him', 'know', 'take', 'people', 'into', 'year', 'your', 'good',
    'some', 'could', 'them', 'see', 'other', 'than', 'then', 'now', 'look', 'only',
    'come', 'its', 'over', 'think', 'also', 'back', 'after', 'use', 'two', 'how',
    'our', 'work', 'first', 'well', 'way', 'even', 'new', 'want', 'because', 'any',
    'these', 'give', 'day', 'most', 'us'
  ]);
  
  const frequencies = calculateWordFrequencies(subtitles);
  
  const vocabularyList = Object.entries(frequencies)
    .filter(([word, data]) => {
      if (data.count < minFrequency) return false;
      if (excludeCommonWords && commonWords.has(word)) return false;
      if (word.length < 3) return false; // Exclude very short words
      return true;
    })
    .map(([word, data]) => ({
      word,
      frequency: data.count,
      contexts: getWordContext(word, frequencies, subtitles)
    }))
    .sort((a, b) => b.frequency - a.frequency);
  
  return maxWords ? vocabularyList.slice(0, maxWords) : vocabularyList;
}

export function extractEpisodeInfo(filename: string): { season: number; episode: number; title?: string } | null {
  // Match patterns like "S01E01", "s1e1", "1x01", etc.
  const patterns = [
    /s(\d+)e(\d+)/i,
    /season[\s\-_]*(\d+)[\s\-_]*episode[\s\-_]*(\d+)/i,
    /(\d+)x(\d+)/,
  ];
  
  for (const pattern of patterns) {
    const match = filename.match(pattern);
    if (match) {
      return {
        season: parseInt(match[1], 10),
        episode: parseInt(match[2], 10),
        title: filename.replace(/\.[^.]+$/, '') // Remove extension
      };
    }
  }
  
  return null;
}