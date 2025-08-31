import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface TTSSettings {
  engine: 'browser' | 'openai';
  openaiApiKey?: string;
  voice?: string;
  speed: number;
  volume: number;
}

export interface StudySettings {
  cardsPerSession: number;
  autoPlayAudio: boolean;
  showHints: boolean;
  difficultyMode: 'normal' | 'hard';
}

export interface AppSettings {
  tts: TTSSettings;
  study: StudySettings;
  theme: 'dark' | 'light';
  language: 'en' | 'ru';
}

interface SettingsContextType {
  settings: AppSettings;
  updateSettings: (newSettings: Partial<AppSettings>) => void;
  updateTTSSettings: (ttsSettings: Partial<TTSSettings>) => void;
  updateStudySettings: (studySettings: Partial<StudySettings>) => void;
  resetToDefaults: () => void;
}

const defaultSettings: AppSettings = {
  tts: {
    engine: 'browser',
    speed: 1.0,
    volume: 0.8,
  },
  study: {
    cardsPerSession: 20,
    autoPlayAudio: true,
    showHints: true,
    difficultyMode: 'normal',
  },
  theme: 'dark',
  language: 'en',
};

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

interface SettingsProviderProps {
  children: ReactNode;
}

export const SettingsProvider: React.FC<SettingsProviderProps> = ({ children }) => {
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);

  useEffect(() => {
    const savedSettings = localStorage.getItem('got-vocab-settings');
    if (savedSettings) {
      try {
        const parsedSettings = JSON.parse(savedSettings);
        setSettings({ ...defaultSettings, ...parsedSettings });
      } catch (error) {
        console.error('Failed to parse saved settings:', error);
        setSettings(defaultSettings);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('got-vocab-settings', JSON.stringify(settings));
  }, [settings]);

  const updateSettings = (newSettings: Partial<AppSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  const updateTTSSettings = (ttsSettings: Partial<TTSSettings>) => {
    setSettings(prev => ({
      ...prev,
      tts: { ...prev.tts, ...ttsSettings }
    }));
  };

  const updateStudySettings = (studySettings: Partial<StudySettings>) => {
    setSettings(prev => ({
      ...prev,
      study: { ...prev.study, ...studySettings }
    }));
  };

  const resetToDefaults = () => {
    setSettings(defaultSettings);
    localStorage.removeItem('got-vocab-settings');
  };

  const value: SettingsContextType = {
    settings,
    updateSettings,
    updateTTSSettings,
    updateStudySettings,
    resetToDefaults,
  };

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = (): SettingsContextType => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};