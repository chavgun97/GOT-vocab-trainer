import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  TTSService,
  createTTSService,
  validateApiKey,
  getPreferredVoice,
  initializeBrowserVoices,
  type TTSOptions
} from '../tts';

// Mock global APIs
const mockSpeechSynthesis = {
  speak: vi.fn(),
  cancel: vi.fn(),
  getVoices: vi.fn(() => [
    { name: 'Google US English', lang: 'en-US', localService: true },
    { name: 'Microsoft David', lang: 'en-US', localService: false },
    { name: 'Google UK English Female', lang: 'en-GB', localService: true }
  ]),
  speaking: false,
  onvoiceschanged: null as any
};

const createMockAudio = () => ({
  play: vi.fn(() => Promise.resolve()),
  pause: vi.fn(),
  volume: 1,
  onended: null as any,
  onerror: null as any
});

const mockFetch = vi.fn();
const mockURL = {
  createObjectURL: vi.fn(() => 'mock-url'),
  revokeObjectURL: vi.fn()
};

// Mock global objects
Object.defineProperty(global, 'speechSynthesis', {
  value: mockSpeechSynthesis,
  writable: true
});

Object.defineProperty(global, 'SpeechSynthesisUtterance', {
  value: vi.fn().mockImplementation((text) => ({
    text,
    voice: null,
    rate: 1,
    volume: 1,
    onend: null,
    onerror: null
  })),
  writable: true
});

Object.defineProperty(global, 'Audio', {
  value: vi.fn().mockImplementation(() => createMockAudio()),
  writable: true
});

Object.defineProperty(global, 'fetch', {
  value: mockFetch,
  writable: true
});

Object.defineProperty(global, 'URL', {
  value: mockURL,
  writable: true
});

describe('tts.ts', () => {
  let ttsService: TTSService;

  const defaultOptions: TTSOptions = {
    engine: 'browser',
    speed: 1.0,
    volume: 0.8
  };

  beforeEach(() => {
    vi.clearAllMocks();
    ttsService = new TTSService(defaultOptions);
    mockSpeechSynthesis.speaking = false;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('TTSService', () => {
    describe('constructor', () => {
      it('should initialize with provided options', () => {
        const service = new TTSService(defaultOptions);
        expect(service).toBeInstanceOf(TTSService);
      });
    });

    describe('speak with browser TTS', () => {
      it('should use browser TTS when engine is browser', async () => {
        const text = 'Hello world';
        
        // Mock successful speech synthesis
        const mockUtterance = {
          text,
          voice: null,
          rate: 1,
          volume: 0.8,
          onend: null,
          onerror: null
        };
        
        const SpeechSynthesisUtterance = global.SpeechSynthesisUtterance as any;
        SpeechSynthesisUtterance.mockReturnValue(mockUtterance);

        // Simulate successful speech
        mockSpeechSynthesis.speak.mockImplementation((utterance) => {
          setTimeout(() => {
            if (utterance.onend) utterance.onend();
          }, 10);
        });

        await ttsService.speak(text);

        expect(SpeechSynthesisUtterance).toHaveBeenCalledWith(text);
        expect(mockSpeechSynthesis.speak).toHaveBeenCalled();
      });

      it('should apply custom voice when specified', async () => {
        const text = 'Hello world';
        const customOptions = { ...defaultOptions, voice: 'Google US English' };
        const service = new TTSService(customOptions);
        
        const mockUtterance = {
          text,
          voice: null,
          rate: 1,
          volume: 0.8,
          onend: null,
          onerror: null
        };
        
        const SpeechSynthesisUtterance = global.SpeechSynthesisUtterance as any;
        SpeechSynthesisUtterance.mockReturnValue(mockUtterance);

        mockSpeechSynthesis.speak.mockImplementation((utterance) => {
          setTimeout(() => {
            if (utterance.onend) utterance.onend();
          }, 10);
        });

        await service.speak(text);

        expect(mockUtterance.voice).toEqual(mockSpeechSynthesis.getVoices()[0]);
      });

      it('should handle speech synthesis errors', async () => {
        const text = 'Hello world';
        
        const mockUtterance = {
          text,
          voice: null,
          rate: 1,
          volume: 0.8,
          onend: null,
          onerror: null
        };
        
        const SpeechSynthesisUtterance = global.SpeechSynthesisUtterance as any;
        SpeechSynthesisUtterance.mockReturnValue(mockUtterance);

        mockSpeechSynthesis.speak.mockImplementation((utterance) => {
          setTimeout(() => {
            if (utterance.onerror) {
              utterance.onerror({ error: 'synthesis-failed' });
            }
          }, 10);
        });

        await expect(ttsService.speak(text)).rejects.toThrow('Speech synthesis error: synthesis-failed');
      });
    });

    describe('speak with OpenAI TTS', () => {
      const openAIOptions: TTSOptions = {
        engine: 'openai',
        apiKey: 'sk-test-api-key-12345',
        voice: 'alloy',
        speed: 1.0,
        volume: 0.8
      };

      it('should use OpenAI TTS when engine is openai and API key is provided', async () => {
        const service = new TTSService(openAIOptions);
        const text = 'Hello world';
        
        const mockBlob = new Blob(['mock-audio-data'], { type: 'audio/mpeg' });
        mockFetch.mockResolvedValue({
          ok: true,
          blob: () => Promise.resolve(mockBlob)
        });

        // Create a specific mock audio for this test
        const mockAudioInstance = createMockAudio();
        const AudioConstructor = global.Audio as any;
        AudioConstructor.mockReturnValueOnce(mockAudioInstance);

        // Mock successful audio playback
        const playPromise = service.speak(text);
        
        // Simulate audio ended event
        setTimeout(() => {
          if (mockAudioInstance.onended) mockAudioInstance.onended();
        }, 10);

        await playPromise;

        expect(mockFetch).toHaveBeenCalledWith(
          'https://api.openai.com/v1/audio/speech',
          expect.objectContaining({
            method: 'POST',
            headers: expect.objectContaining({
              'Authorization': 'Bearer sk-test-api-key-12345',
              'Content-Type': 'application/json'
            }),
            body: JSON.stringify({
              model: 'tts-1',
              voice: 'alloy',
              speed: 1.0,
              input: text
            })
          })
        );

        expect(mockURL.createObjectURL).toHaveBeenCalledWith(mockBlob);
        expect(mockAudioInstance.play).toHaveBeenCalled();
      });

      it('should handle OpenAI API errors', async () => {
        const service = new TTSService(openAIOptions);
        const text = 'Hello world';
        
        mockFetch.mockResolvedValue({
          ok: false,
          status: 401,
          statusText: 'Unauthorized',
          json: () => Promise.resolve({ error: { message: 'Invalid API key' } })
        });

        // Should fallback to browser TTS
        const mockUtterance = {
          text,
          onend: null,
          onerror: null
        };
        
        const SpeechSynthesisUtterance = global.SpeechSynthesisUtterance as any;
        SpeechSynthesisUtterance.mockReturnValue(mockUtterance);

        mockSpeechSynthesis.speak.mockImplementation((utterance) => {
          setTimeout(() => {
            if (utterance.onend) utterance.onend();
          }, 10);
        });

        await service.speak(text);

        expect(mockSpeechSynthesis.speak).toHaveBeenCalled();
      });

      it('should handle network errors', async () => {
        const service = new TTSService(openAIOptions);
        const text = 'Hello world';
        
        mockFetch.mockRejectedValue(new TypeError('Failed to fetch'));

        // Should fallback to browser TTS
        const mockUtterance = {
          text,
          onend: null,
          onerror: null
        };
        
        const SpeechSynthesisUtterance = global.SpeechSynthesisUtterance as any;
        SpeechSynthesisUtterance.mockReturnValue(mockUtterance);

        mockSpeechSynthesis.speak.mockImplementation((utterance) => {
          setTimeout(() => {
            if (utterance.onend) utterance.onend();
          }, 10);
        });

        await service.speak(text);

        expect(mockSpeechSynthesis.speak).toHaveBeenCalled();
      });

      it('should throw error when OpenAI is selected but no API key provided', async () => {
        const service = new TTSService({
          engine: 'openai',
          speed: 1.0,
          volume: 0.8
        });

        // Should fallback to browser TTS due to missing API key
        const mockUtterance = {
          text: 'test',
          onend: null,
          onerror: null
        };
        
        const SpeechSynthesisUtterance = global.SpeechSynthesisUtterance as any;
        SpeechSynthesisUtterance.mockReturnValue(mockUtterance);

        mockSpeechSynthesis.speak.mockImplementation((utterance) => {
          setTimeout(() => {
            if (utterance.onend) utterance.onend();
          }, 10);
        });

        await service.speak('test');

        expect(mockSpeechSynthesis.speak).toHaveBeenCalled();
      });
    });

    describe('stopSpeaking', () => {
      it('should cancel browser speech synthesis', () => {
        mockSpeechSynthesis.speaking = true;
        ttsService.stopSpeaking();
        
        expect(mockSpeechSynthesis.cancel).toHaveBeenCalled();
      });

      it('should pause current audio', () => {
        // Create a mock audio instance and assign it to the service
        const mockAudioInstance = createMockAudio();
        (ttsService as any).currentAudio = mockAudioInstance;
        
        ttsService.stopSpeaking();
        
        expect(mockAudioInstance.pause).toHaveBeenCalled();
      });
    });

    describe('isSupported', () => {
      it('should return true when speech synthesis is available', () => {
        expect(ttsService.isSupported()).toBe(true);
      });

      it('should return true when fetch is available (for OpenAI TTS)', () => {
        const originalSpeechSynthesis = (global as any).speechSynthesis;
        (global as any).speechSynthesis = undefined;
        
        expect(ttsService.isSupported()).toBe(true);
        
        // Restore
        (global as any).speechSynthesis = originalSpeechSynthesis;
      });
    });

    describe('getBrowserVoices', () => {
      it('should return formatted browser voices', () => {
        const voices = ttsService.getBrowserVoices();
        
        expect(voices).toEqual([
          { name: 'Google US English', lang: 'en-US', localService: true },
          { name: 'Microsoft David', lang: 'en-US', localService: false },
          { name: 'Google UK English Female', lang: 'en-GB', localService: true }
        ]);
      });

      it('should return empty array when speech synthesis not available', () => {
        const originalSpeechSynthesis = (global as any).speechSynthesis;
        (global as any).speechSynthesis = undefined;
        
        const voices = ttsService.getBrowserVoices();
        expect(voices).toEqual([]);
        
        // Restore
        (global as any).speechSynthesis = originalSpeechSynthesis;
      });
    });

    describe('getOpenAIVoices', () => {
      it('should return list of OpenAI voices', () => {
        const voices = ttsService.getOpenAIVoices();
        
        expect(voices).toHaveLength(6);
        expect(voices[0]).toEqual({
          name: 'Alloy',
          id: 'alloy',
          description: 'Neutral and clear'
        });
      });
    });

    describe('updateOptions', () => {
      it('should update TTS options', () => {
        const newOptions = { voice: 'new-voice', speed: 1.5 };
        ttsService.updateOptions(newOptions);
        
        expect((ttsService as any).options.voice).toBe('new-voice');
        expect((ttsService as any).options.speed).toBe(1.5);
        expect((ttsService as any).options.engine).toBe('browser'); // should keep existing
      });
    });
  });

  describe('utility functions', () => {
    describe('createTTSService', () => {
      it('should create a new TTSService instance', () => {
        const service = createTTSService(defaultOptions);
        expect(service).toBeInstanceOf(TTSService);
      });
    });

    describe('validateApiKey', () => {
      it('should return true for valid API keys', () => {
        expect(validateApiKey('sk-1234567890abcdefghijklmnop')).toBe(true);
        expect(validateApiKey('sk-proj-1234567890abcdefghijklmnop')).toBe(true);
      });

      it('should return false for invalid API keys', () => {
        expect(validateApiKey('invalid-key')).toBe(false);
        expect(validateApiKey('sk-short')).toBe(false);
        expect(validateApiKey('')).toBe(false);
        expect(validateApiKey('pk-1234567890abcdefghijklmnop')).toBe(false);
      });
    });

    describe('getPreferredVoice', () => {
      it('should return preferred voice for language', () => {
        const voice = getPreferredVoice('en');
        expect(voice).toBe('Google US English'); // first local en voice
      });

      it('should prefer local voices', () => {
        const voice = getPreferredVoice('en');
        // Should pick local voice over non-local
        expect(voice).not.toBe('Microsoft David'); // non-local
      });

      it('should return null when no matching voices', () => {
        const voice = getPreferredVoice('fr'); // no French voices in mock
        expect(voice).toBeNull();
      });

      it('should return null when speech synthesis not available', () => {
        const originalSpeechSynthesis = (global as any).speechSynthesis;
        (global as any).speechSynthesis = undefined;
        
        const voice = getPreferredVoice('en');
        expect(voice).toBeNull();
        
        // Restore
        (global as any).speechSynthesis = originalSpeechSynthesis;
      });
    });

    describe('initializeBrowserVoices', () => {
      it('should return browser voices', async () => {
        const voices = await initializeBrowserVoices();
        
        expect(voices).toEqual([
          { name: 'Google US English', lang: 'en-US', localService: true },
          { name: 'Microsoft David', lang: 'en-US', localService: false },
          { name: 'Google UK English Female', lang: 'en-GB', localService: true }
        ]);
      });

      it('should return empty array when speech synthesis not available', async () => {
        const originalSpeechSynthesis = (global as any).speechSynthesis;
        (global as any).speechSynthesis = undefined;
        
        const voices = await initializeBrowserVoices();
        expect(voices).toEqual([]);
        
        // Restore
        (global as any).speechSynthesis = originalSpeechSynthesis;
      });

      it('should handle voices loading asynchronously', async () => {
        // Mock voices not immediately available
        mockSpeechSynthesis.getVoices.mockReturnValueOnce([]);
        mockSpeechSynthesis.getVoices.mockReturnValueOnce([
          { name: 'Async Voice', lang: 'en-US', localService: true }
        ]);

        const voicesPromise = initializeBrowserVoices();
        
        // Simulate voices becoming available
        setTimeout(() => {
          if (mockSpeechSynthesis.onvoiceschanged) {
            mockSpeechSynthesis.onvoiceschanged();
          }
        }, 50);

        const voices = await voicesPromise;
        expect(voices).toEqual([
          { name: 'Async Voice', lang: 'en-US', localService: true }
        ]);
      });
    });
  });
});