import React, { useState } from 'react';
import MainLayout from './components/layout/MainLayout';
import type { TabType } from './components/layout/Sidebar';
import { SettingsProvider } from './contexts/SettingsContext';
import { BuildTab } from './components/tabs/BuildTab';
import { StudyTab } from './components/tabs/StudyTab';
import { ManageTab } from './components/tabs/ManageTab';

// Placeholder components for each tab
const StudyPage: React.FC = () => (
  <div className="space-y-6">
    <div className="got-card p-8 text-center">
      <h2 className="text-3xl font-cinzel text-got-gold mb-4">⚔️ Study Mode</h2>
      <p className="text-got-text-secondary mb-6">
        Master the vocabulary of Westeros with interactive flashcards
      </p>
      <div className="w-full max-w-md mx-auto h-64 got-card p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-got-gold/20 rounded-full flex items-center justify-center">
            <span className="text-2xl">📚</span>
          </div>
          <p className="text-got-text-secondary">No deck loaded yet</p>
          <p className="text-sm text-got-text-secondary mt-2">
            Create a deck in the BUILD tab first
          </p>
        </div>
      </div>
    </div>
  </div>
);


const CoveragePage: React.FC = () => (
  <div className="space-y-6">
    <div className="got-card p-8">
      <h2 className="text-2xl font-cinzel text-got-gold mb-6">📊 Coverage Analysis</h2>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-got-text mb-2">
            Paste text to analyze
          </label>
          <textarea
            className="w-full h-32 got-input resize-none"
            placeholder="Paste any English text here to see how much vocabulary you've mastered..."
          />
        </div>
        <div className="flex items-center space-x-4 text-sm text-got-text-secondary">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-got-success rounded-full"></div>
            <span>Known words</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-got-error rounded-full"></div>
            <span>Unknown words</span>
          </div>
        </div>
      </div>
    </div>
  </div>
);

const ManagePage: React.FC = () => (
  <div className="space-y-6">
    <div className="got-card p-8">
      <h2 className="text-2xl font-cinzel text-got-gold mb-6">⚙️ Deck Management</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <h3 className="text-lg font-cinzel text-got-gold">Search Vocabulary</h3>
          <input
            type="text"
            className="got-input"
            placeholder="Search your deck..."
          />
          <div className="text-sm text-got-text-secondary">
            <p>Total words: <span className="text-got-gold">0</span></p>
            <p>Learned: <span className="text-got-success">0</span></p>
            <p>Learning: <span className="text-got-warning">0</span></p>
          </div>
        </div>
        <div className="space-y-4">
          <h3 className="text-lg font-cinzel text-got-gold">TTS Settings</h3>
          <div className="space-y-2">
            <label className="block text-sm text-got-text">Voice Engine</label>
            <select className="got-input">
              <option>Browser TTS</option>
              <option>OpenAI TTS (API Key Required)</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  </div>
);

const AboutPage: React.FC = () => (
  <div className="space-y-6">
    <div className="got-card p-8">
      <h2 className="text-2xl font-cinzel text-got-gold mb-6">📚 About GOT Vocab Trainer</h2>
      <div className="prose prose-invert max-w-none">
        <p className="text-got-text mb-4">
          Welcome to the <strong className="text-got-gold">Game of Thrones Vocabulary Trainer</strong> - 
          an immersive way to learn English through the rich world of Westeros.
        </p>
        <h3 className="text-lg font-cinzel text-got-gold mb-3">How it works:</h3>
        <ol className="text-got-text-secondary space-y-2 mb-6">
          <li><strong>BUILD:</strong> Import subtitle files (.srt) from Game of Thrones episodes</li>
          <li><strong>STUDY:</strong> Learn vocabulary using spaced repetition flashcards</li>
          <li><strong>COVERAGE:</strong> Test your comprehension on any English text</li>
          <li><strong>MANAGE:</strong> Track progress and configure settings</li>
        </ol>
        <div className="bg-got-surface/50 border border-got-border rounded-lg p-4">
          <p className="text-center font-cinzel text-got-gold">
            "When you play the game of vocabulary, you win or you learn."
          </p>
        </div>
      </div>
    </div>
  </div>
);

function App() {
  const [activeTab, setActiveTab] = useState<TabType>('study');

  const renderTabContent = () => {
    switch (activeTab) {
      case 'study':
        return <StudyTab />;
      case 'build':
        return <BuildTab />;
      case 'coverage':
        return <CoveragePage />;
      case 'manage':
        return <ManageTab />;
      case 'about':
        return <AboutPage />;
      default:
        return <StudyPage />;
    }
  };

  return (
    <SettingsProvider>
      <MainLayout activeTab={activeTab} onTabChange={setActiveTab}>
        {renderTabContent()}
      </MainLayout>
    </SettingsProvider>
  );
}

export default App;
