import React, { useState } from 'react'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Slider } from '../ui/Slider'
import { useSettings } from '@/contexts/SettingsContext'
import { useDeck } from '@/hooks'

export const ManageTab: React.FC = () => {
  const { settings, updateTTSSettings } = useSettings()
  const { currentDeck, allDecks, loadDeck, updateDeck, getProgressStats } = useDeck()
  const [apiKey, setApiKey] = useState(settings.tts.openaiApiKey || '')
  const [testMsg, setTestMsg] = useState<string>('')

  const stats = currentDeck ? getProgressStats(currentDeck.id) : null

  const testBrowserTTS = () => {
    try {
      const utterance = new SpeechSynthesisUtterance('Winter is coming')
      utterance.rate = settings.tts.speed || 1
      utterance.volume = settings.tts.volume ?? 0.8
      speechSynthesis.speak(utterance)
      setTestMsg('Played sample with Browser TTS')
    } catch {
      setTestMsg('Browser TTS not available')
    }
  }

  return (
    <div className="space-y-6">
      {/* Deck management */}
      <Card>
        <div className="p-6 grid gap-6 md:grid-cols-2">
          <div>
            <h3 className="text-lg font-cinzel text-got-gold mb-3">Deck</h3>
            <div className="flex items-center gap-3 mb-3">
              <select
                className="got-input"
                value={currentDeck?.id || ''}
                onChange={(e) => loadDeck(e.target.value)}
              >
                {allDecks.length === 0 && <option value="">No decks</option>}
                {allDecks.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            {currentDeck && stats && (
              <p className="text-sm text-got-text-secondary">New {stats.new} • Learning {stats.learning} • Review {stats.review} • Mastered {stats.mastered}</p>
            )}
          </div>
          {currentDeck && (
            <div>
              <h4 className="text-sm font-semibold text-got-text mb-2">Study Settings</h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
                <div className="col-span-2">
                  <label className="block text-sm text-got-text mb-1">Cards per session: {currentDeck.settings.cardsPerSession}</label>
                  <Slider
                    value={currentDeck.settings.cardsPerSession}
                    onChange={(v) => updateDeck(currentDeck.id, { settings: { ...currentDeck.settings, cardsPerSession: v } })}
                    min={5}
                    max={100}
                    step={5}
                  />
                </div>
                <div>
                  <label className="block text-sm text-got-text mb-1">Mode</label>
                  <select
                    className="got-input"
                    value={currentDeck.settings.reviewMode}
                    onChange={(e) => updateDeck(currentDeck.id, { settings: { ...currentDeck.settings, reviewMode: e.target.value as any } })}
                  >
                    <option value="due">Due</option>
                    <option value="new">New</option>
                    <option value="all">All</option>
                  </select>
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <input
                    id="shuffle"
                    type="checkbox"
                    className="w-4 h-4"
                    checked={currentDeck.settings.shuffleCards}
                    onChange={(e) => updateDeck(currentDeck.id, { settings: { ...currentDeck.settings, shuffleCards: e.target.checked } })}
                  />
                  <label htmlFor="shuffle" className="text-sm text-got-text">Shuffle cards</label>
                </div>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* TTS settings */}
      <Card>
        <div className="p-6 space-y-4">
          <h3 className="text-lg font-cinzel text-got-gold">TTS Settings</h3>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="block text-sm text-got-text mb-1">Engine</label>
              <select
                className="got-input"
                value={settings.tts.engine}
                onChange={(e) => updateTTSSettings({ engine: e.target.value as any })}
              >
                <option value="browser">Browser TTS</option>
                <option value="openai">OpenAI TTS (API key)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-got-text mb-1">OpenAI API Key</label>
              <Input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                onBlur={() => updateTTSSettings({ openaiApiKey: apiKey })}
                placeholder="sk-..."
              />
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="block text-sm text-got-text mb-1">Speed: {settings.tts.speed.toFixed(2)}</label>
              <Slider
                value={settings.tts.speed}
                onChange={(v) => updateTTSSettings({ speed: v })}
                min={0.5}
                max={1.5}
                step={0.05}
              />
            </div>
            <div>
              <label className="block text-sm text-got-text mb-1">Volume: {Math.round((settings.tts.volume ?? 0.8) * 100)}%</label>
              <Slider
                value={settings.tts.volume ?? 0.8}
                onChange={(v) => updateTTSSettings({ volume: v })}
                min={0}
                max={1}
                step={0.05}
              />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="secondary" onClick={testBrowserTTS}>Test Browser TTS</Button>
            {testMsg && <span className="text-sm text-got-text-secondary">{testMsg}</span>}
          </div>
        </div>
      </Card>
    </div>
  )
}

export default ManageTab

