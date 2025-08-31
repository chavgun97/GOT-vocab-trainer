export interface TTSOptions {
  engine: 'browser' | 'openai';
  voice?: string;
  speed?: number;
  volume?: number;
  apiKey?: string;
}

export interface BrowserVoice {
  name: string;
  lang: string;
  localService: boolean;
}

export interface OpenAITTSOptions {
  model: 'tts-1' | 'tts-1-hd';
  voice: 'alloy' | 'echo' | 'fable' | 'onyx' | 'nova' | 'shimmer';
  speed: number; // 0.25 to 4.0
}

export class TTSService {
  private audioContext: AudioContext | null = null;
  private currentAudio: HTMLAudioElement | null = null;

  constructor(private options: TTSOptions) {
    // Initialize Web Audio API if available
    if (typeof window !== 'undefined' && window.AudioContext) {
      try {
        this.audioContext = new AudioContext();
      } catch (error) {
        console.warn('Web Audio API not available:', error);
      }
    }
  }

  async speak(text: string, customOptions?: Partial<TTSOptions>): Promise<void> {
    const effectiveOptions = { ...this.options, ...customOptions };

    try {
      if (effectiveOptions.engine === 'openai' && effectiveOptions.apiKey) {
        await this.speakWithOpenAI(text, effectiveOptions);
      } else {
        await this.speakWithBrowser(text, effectiveOptions);
      }
    } catch (error) {
      console.error('TTS failed with primary engine, falling back to browser:', error);
      // Fallback to browser TTS
      await this.speakWithBrowser(text, effectiveOptions);
    }
  }

  private async speakWithBrowser(text: string, options: TTSOptions): Promise<void> {
    return new Promise((resolve, reject) => {
      // Stop any currently playing speech
      this.stopSpeaking();

      if (!('speechSynthesis' in window)) {
        reject(new Error('Speech synthesis not supported in this browser'));
        return;
      }

      const utterance = new SpeechSynthesisUtterance(text);
      
      // Configure utterance
      if (options.voice) {
        const voices = speechSynthesis.getVoices();
        const selectedVoice = voices.find(voice => 
          voice.name === options.voice || voice.lang === options.voice
        );
        if (selectedVoice) {
          utterance.voice = selectedVoice;
        }
      }

      utterance.rate = options.speed || 1.0;
      utterance.volume = options.volume || 1.0;

      // Set up event handlers
      utterance.onend = () => resolve();
      utterance.onerror = (event) => reject(new Error(`Speech synthesis error: ${event.error}`));

      // Speak the text
      speechSynthesis.speak(utterance);
    });
  }

  private async speakWithOpenAI(text: string, options: TTSOptions): Promise<void> {
    if (!options.apiKey) {
      throw new Error('OpenAI API key is required');
    }

    const requestBody: OpenAITTSOptions = {
      model: 'tts-1',
      voice: (options.voice as OpenAITTSOptions['voice']) || 'alloy',
      speed: Math.max(0.25, Math.min(4.0, options.speed || 1.0))
    };

    try {
      const response = await fetch('https://api.openai.com/v1/audio/speech', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${options.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...requestBody,
          input: text
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`OpenAI TTS API error: ${response.status} ${response.statusText}. ${errorData.error?.message || ''}`);
      }

      const audioBlob = await response.blob();
      await this.playAudioBlob(audioBlob, options.volume || 1.0);

    } catch (error) {
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw new Error('Network error: Unable to reach OpenAI API');
      }
      throw error;
    }
  }

  private async playAudioBlob(audioBlob: Blob, volume: number): Promise<void> {
    return new Promise((resolve, reject) => {
      // Stop any currently playing audio
      this.stopSpeaking();

      const audioUrl = URL.createObjectURL(audioBlob);
      this.currentAudio = new Audio(audioUrl);
      this.currentAudio.volume = volume;

      this.currentAudio.onended = () => {
        URL.revokeObjectURL(audioUrl);
        this.currentAudio = null;
        resolve();
      };

      this.currentAudio.onerror = (error) => {
        URL.revokeObjectURL(audioUrl);
        this.currentAudio = null;
        reject(new Error('Audio playback failed'));
      };

      this.currentAudio.play().catch(reject);
    });
  }

  stopSpeaking(): void {
    // Stop browser TTS
    if ('speechSynthesis' in window && speechSynthesis.speaking) {
      speechSynthesis.cancel();
    }

    // Stop OpenAI audio
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio = null;
    }
  }

  isSupported(): boolean {
    return 'speechSynthesis' in window || typeof fetch !== 'undefined';
  }

  getBrowserVoices(): BrowserVoice[] {
    if (!('speechSynthesis' in window)) {
      return [];
    }

    const voices = speechSynthesis.getVoices();
    return voices.map(voice => ({
      name: voice.name,
      lang: voice.lang,
      localService: voice.localService
    }));
  }

  getOpenAIVoices(): Array<{ name: string; id: OpenAITTSOptions['voice']; description: string }> {
    return [
      { name: 'Alloy', id: 'alloy', description: 'Neutral and clear' },
      { name: 'Echo', id: 'echo', description: 'Male voice' },
      { name: 'Fable', id: 'fable', description: 'British accent' },
      { name: 'Onyx', id: 'onyx', description: 'Deep male voice' },
      { name: 'Nova', id: 'nova', description: 'Female voice' },
      { name: 'Shimmer', id: 'shimmer', description: 'Warm female voice' }
    ];
  }

  updateOptions(newOptions: Partial<TTSOptions>): void {
    this.options = { ...this.options, ...newOptions };
  }
}

// Utility functions
export function createTTSService(options: TTSOptions): TTSService {
  return new TTSService(options);
}

export function validateApiKey(apiKey: string): boolean {
  return apiKey.startsWith('sk-') && apiKey.length > 20;
}

export async function testTTS(service: TTSService, testPhrase: string = 'Hello, this is a test.'): Promise<boolean> {
  try {
    await service.speak(testPhrase);
    return true;
  } catch (error) {
    console.error('TTS test failed:', error);
    return false;
  }
}

export function getPreferredVoice(language: string = 'en', gender?: 'male' | 'female'): string | null {
  if (!('speechSynthesis' in window)) return null;

  const voices = speechSynthesis.getVoices();
  
  // Filter by language
  let filteredVoices = voices.filter(voice => 
    voice.lang.toLowerCase().startsWith(language.toLowerCase())
  );

  // Filter by gender if specified (heuristic based on voice names)
  if (gender && filteredVoices.length > 1) {
    const genderKeywords = {
      male: ['male', 'man', 'daniel', 'alex', 'tom', 'david', 'mark', 'paul'],
      female: ['female', 'woman', 'samantha', 'victoria', 'karen', 'susan', 'anna', 'emma']
    };

    const gendered = filteredVoices.filter(voice => 
      genderKeywords[gender].some(keyword => 
        voice.name.toLowerCase().includes(keyword)
      )
    );

    if (gendered.length > 0) {
      filteredVoices = gendered;
    }
  }

  // Prefer local voices
  const localVoices = filteredVoices.filter(voice => voice.localService);
  if (localVoices.length > 0) {
    return localVoices[0].name;
  }

  return filteredVoices.length > 0 ? filteredVoices[0].name : null;
}

// Initialize voices (needed for some browsers)
export function initializeBrowserVoices(): Promise<BrowserVoice[]> {
  return new Promise((resolve) => {
    if (!('speechSynthesis' in window)) {
      resolve([]);
      return;
    }

    const loadVoices = () => {
      const voices = speechSynthesis.getVoices();
      if (voices.length > 0) {
        resolve(voices.map(voice => ({
          name: voice.name,
          lang: voice.lang,
          localService: voice.localService
        })));
      }
    };

    // Voices might not be loaded immediately
    loadVoices();
    
    if (speechSynthesis.onvoiceschanged !== undefined) {
      speechSynthesis.onvoiceschanged = loadVoices;
    }

    // Fallback timeout
    setTimeout(() => {
      loadVoices();
    }, 1000);
  });
}