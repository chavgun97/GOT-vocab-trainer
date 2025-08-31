import React, { useState } from 'react';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Input } from '../ui/Input';
import { Slider } from '../ui/Slider';
import { FileUpload } from '../FileUpload';
import { useDeck } from '../../hooks';
import { parseSRT, generateVocabularyList, extractEpisodeInfo } from '../../lib';
import type { DeckGenerationMode } from '../../types/vocabulary';

interface BuildTabProps {
  className?: string;
}

export const BuildTab: React.FC<BuildTabProps> = ({ className = '' }) => {
  const { createDeck, addVocabularyItems } = useDeck();
  
  // UI State
  const [selectedMode, setSelectedMode] = useState<DeckGenerationMode>('frequency');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState<string>('');
  
  // Deck Generation Settings
  const [deckName, setDeckName] = useState<string>('');
  const [deckDescription, setDeckDescription] = useState<string>('');
  const [maxWords, setMaxWords] = useState<number>(500);
  const [minFrequency, setMinFrequency] = useState<number>(2);
  const [excludeCommonWords, setExcludeCommonWords] = useState<boolean>(true);

  const handleFileSelect = (file: File) => {
    setUploadedFile(file);
    
    // Auto-generate deck name from filename if not set
    if (!deckName) {
      const episodeInfo = extractEpisodeInfo(file.name);
      if (episodeInfo) {
        setDeckName(`GOT S${episodeInfo.season}E${episodeInfo.episode} Vocabulary`);
        setDeckDescription(`Vocabulary from Game of Thrones Season ${episodeInfo.season}, Episode ${episodeInfo.episode}`);
      } else {
        const baseName = file.name.replace(/\.[^.]+$/, ''); // Remove extension
        setDeckName(`${baseName} Vocabulary`);
        setDeckDescription(`Vocabulary deck generated from ${baseName}`);
      }
    }
  };

  const processSRTFile = async (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        resolve(content);
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsText(file);
    });
  };

  const handleGenerateDeck = async () => {
    if (!uploadedFile || !deckName.trim()) return;

    setIsProcessing(true);
    
    try {
      setProcessingStep('Reading subtitle file...');
      const srtContent = await processSRTFile(uploadedFile);
      
      setProcessingStep('Parsing subtitles...');
      const subtitles = parseSRT(srtContent);
      
      if (subtitles.length === 0) {
        throw new Error('No valid subtitles found in the file');
      }

      setProcessingStep('Generating vocabulary list...');
      const vocabularyList = generateVocabularyList(subtitles, {
        minFrequency,
        maxWords,
        excludeCommonWords
      });

      if (vocabularyList.length === 0) {
        throw new Error('No vocabulary found with the current settings');
      }

      setProcessingStep('Creating deck...');
      const deck = createDeck(deckName.trim(), deckDescription.trim());

      setProcessingStep('Adding vocabulary items...');
      const vocabularyItems = vocabularyList.map((item, index) => ({
        word: item.word,
        definition: `Frequency: ${item.frequency} occurrences`, // We'll enhance this later
        example: item.contexts[0] || '',
        episodeId: extractEpisodeInfo(uploadedFile.name)?.episode?.toString(),
        theme: selectedMode === 'themes' ? 'general' : undefined,
        frequency: item.frequency,
        difficulty: item.frequency >= 10 ? 'easy' as const : 
                   item.frequency >= 5 ? 'medium' as const : 'hard' as const
      }));

      addVocabularyItems(deck.id, vocabularyItems);

      setProcessingStep('Deck created successfully!');
      
      // Reset form
      setTimeout(() => {
        setUploadedFile(null);
        setDeckName('');
        setDeckDescription('');
        setIsProcessing(false);
        setProcessingStep('');
      }, 2000);

    } catch (error) {
      console.error('Error generating deck:', error);
      setProcessingStep(`Error: ${error instanceof Error ? error.message : 'Unknown error occurred'}`);
      setTimeout(() => {
        setIsProcessing(false);
        setProcessingStep('');
      }, 3000);
    }
  };

  const renderModeSelector = () => (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
      {/* Frequency Mode */}
      <Card 
        className={`cursor-pointer transition-all duration-300 ${
          selectedMode === 'frequency' 
            ? 'ring-2 ring-got-gold bg-got-gold/5' 
            : 'hover:ring-1 hover:ring-got-gold/50'
        }`}
        onClick={() => setSelectedMode('frequency')}
      >
        <div className="p-6 text-center">
          <div className="w-12 h-12 mx-auto mb-4 bg-got-gold/20 rounded-lg flex items-center justify-center">
            <span className="text-xl">📊</span>
          </div>
          <h3 className="font-cinzel text-got-gold mb-2">By Frequency</h3>
          <p className="text-sm text-got-text-secondary">
            Learn the most common words first based on their frequency in the subtitles
          </p>
          {selectedMode === 'frequency' && (
            <div className="mt-4 w-2 h-2 bg-got-gold rounded-full mx-auto"></div>
          )}
        </div>
      </Card>

      {/* Episodes Mode */}
      <Card 
        className={`cursor-pointer transition-all duration-300 ${
          selectedMode === 'episodes' 
            ? 'ring-2 ring-got-gold bg-got-gold/5' 
            : 'hover:ring-1 hover:ring-got-gold/50'
        }`}
        onClick={() => setSelectedMode('episodes')}
      >
        <div className="p-6 text-center">
          <div className="w-12 h-12 mx-auto mb-4 bg-got-warning/20 rounded-lg flex items-center justify-center">
            <span className="text-xl">🎬</span>
          </div>
          <h3 className="font-cinzel text-got-gold mb-2">By Episodes</h3>
          <p className="text-sm text-got-text-secondary">
            Study vocabulary from specific episodes with context from the show
          </p>
          {selectedMode === 'episodes' && (
            <div className="mt-4 w-2 h-2 bg-got-gold rounded-full mx-auto"></div>
          )}
        </div>
      </Card>

      {/* Themes Mode */}
      <Card 
        className={`cursor-pointer transition-all duration-300 ${
          selectedMode === 'themes' 
            ? 'ring-2 ring-got-gold bg-got-gold/5' 
            : 'hover:ring-1 hover:ring-got-gold/50'
        }`}
        onClick={() => setSelectedMode('themes')}
      >
        <div className="p-6 text-center">
          <div className="w-12 h-12 mx-auto mb-4 bg-got-success/20 rounded-lg flex items-center justify-center">
            <span className="text-xl">🏰</span>
          </div>
          <h3 className="font-cinzel text-got-gold mb-2">By Themes</h3>
          <p className="text-sm text-got-text-secondary">
            Focus on specific themes like Houses, Places, or Military terms
          </p>
          {selectedMode === 'themes' && (
            <div className="mt-4 w-2 h-2 bg-got-gold rounded-full mx-auto"></div>
          )}
        </div>
      </Card>
    </div>
  );

  const renderFileUploadSection = () => (
    <Card className="mb-8">
      <div className="p-8">
        <h3 className="text-xl font-cinzel text-got-gold mb-4">Upload Subtitle File</h3>
        <FileUpload
          onFileSelect={handleFileSelect}
          accept=".srt,.vtt,.txt"
          maxSize={10 * 1024 * 1024} // 10MB
        />
        
        {uploadedFile && (
          <div className="mt-4 p-4 bg-got-surface/50 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-got-text font-medium">{uploadedFile.name}</p>
                <p className="text-sm text-got-text-secondary">
                  {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setUploadedFile(null);
                  setDeckName('');
                  setDeckDescription('');
                }}
              >
                Remove
              </Button>
            </div>
          </div>
        )}
      </div>
    </Card>
  );

  const renderDeckSettings = () => (
    <Card className="mb-8">
      <div className="p-8">
        <h3 className="text-xl font-cinzel text-got-gold mb-6">Deck Settings</h3>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-got-text mb-2">
              Deck Name *
            </label>
            <Input
              value={deckName}
              onChange={(e) => setDeckName(e.target.value)}
              placeholder="My GOT Vocabulary Deck"
              className="w-full"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-got-text mb-2">
              Description
            </label>
            <Input
              value={deckDescription}
              onChange={(e) => setDeckDescription(e.target.value)}
              placeholder="A vocabulary deck from Game of Thrones"
              className="w-full"
            />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-got-text mb-2">
              Maximum Words: {maxWords}
            </label>
            <Slider
              value={maxWords}
              onChange={setMaxWords}
              min={50}
              max={2000}
              step={50}
              className="w-full"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-got-text mb-2">
              Minimum Frequency: {minFrequency}
            </label>
            <Slider
              value={minFrequency}
              onChange={setMinFrequency}
              min={1}
              max={10}
              step={1}
              className="w-full"
            />
          </div>

          <div className="flex items-center space-x-2 pt-8">
            <input
              type="checkbox"
              id="exclude-common"
              checked={excludeCommonWords}
              onChange={(e) => setExcludeCommonWords(e.target.checked)}
              className="w-4 h-4 text-got-gold bg-got-surface border-got-border rounded focus:ring-got-gold focus:ring-2"
            />
            <label htmlFor="exclude-common" className="text-sm text-got-text">
              Exclude common words
            </label>
          </div>
        </div>
      </div>
    </Card>
  );

  const renderGenerateButton = () => (
    <Card>
      <div className="p-8">
        <div className="flex flex-col sm:flex-row items-center justify-between space-y-4 sm:space-y-0">
          <div>
            <h3 className="text-xl font-cinzel text-got-gold">Ready to Generate?</h3>
            <p className="text-got-text-secondary">
              {uploadedFile && deckName ? 
                `Create deck "${deckName}" with up to ${maxWords} words` :
                'Please upload a file and set a deck name'
              }
            </p>
          </div>
          
          <Button
            onClick={handleGenerateDeck}
            disabled={!uploadedFile || !deckName.trim() || isProcessing}
            size="lg"
            className="min-w-40"
          >
            {isProcessing ? (
              <span className="flex items-center">
                <svg className="animate-spin -ml-1 mr-3 h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25"></circle>
                  <path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" className="opacity-75"></path>
                </svg>
                Processing...
              </span>
            ) : (
              '⚔️ Generate Deck'
            )}
          </Button>
        </div>
        
        {processingStep && (
          <div className="mt-4 p-3 bg-got-surface/50 rounded-lg">
            <p className="text-sm text-got-text-secondary">{processingStep}</p>
          </div>
        )}
      </div>
    </Card>
  );

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-3xl font-cinzel text-got-gold mb-4">⚔️ Build Your Deck</h2>
        <p className="text-got-text-secondary max-w-2xl mx-auto">
          Create personalized vocabulary decks from Game of Thrones subtitle files. 
          Choose your learning strategy and let the algorithm extract the most valuable words for your studies.
        </p>
      </div>

      {/* Mode Selection */}
      {renderModeSelector()}
      
      {/* File Upload */}
      {renderFileUploadSection()}
      
      {/* Settings */}
      {uploadedFile && renderDeckSettings()}
      
      {/* Generate Button */}
      {uploadedFile && renderGenerateButton()}
    </div>
  );
};