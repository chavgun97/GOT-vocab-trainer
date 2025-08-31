import React, { useMemo, useState, useEffect } from 'react'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import Flashcard from '../ui/Flashcard'
import { useDeck } from '@/hooks'
import { calculateSM2, gradeToSM2 } from '@/lib'

const EmptyState: React.FC<{ onGoBuild?: () => void }> = ({ onGoBuild }) => (
  <div className="got-card p-8 text-center">
    <h2 className="text-3xl font-cinzel text-got-gold mb-4">Study Mode</h2>
    <p className="text-got-text-secondary mb-6">No deck loaded yet</p>
    {onGoBuild && (
      <Button variant="primary" onClick={onGoBuild}>Create a deck in BUILD</Button>
    )}
  </div>
)

export const StudyTab: React.FC = () => {
  const {
    allDecks,
    currentDeck,
    loadDeck,
    getItemsForStudy,
    startStudySession,
    endStudySession,
    updateProgress,
    getProgressStats,
  } = useDeck()

  const [sessionId, setSessionId] = useState<string | null>(null)
  const [queueIds, setQueueIds] = useState<string[]>([])
  const [index, setIndex] = useState(0)
  const [correct, setCorrect] = useState(0)
  const [startedAt, setStartedAt] = useState<Date | null>(null)

  const activeItem = useMemo(() => {
    if (!currentDeck) return null
    const id = queueIds[index]
    return currentDeck.items.find(i => i.id === id) || null
  }, [currentDeck, queueIds, index])

  const stats = useMemo(() => currentDeck ? getProgressStats(currentDeck.id) : null, [currentDeck, getProgressStats])

  const begin = () => {
    if (!currentDeck) return
    const session = startStudySession(currentDeck.id)
    setSessionId(session.id)
    const mode = currentDeck.settings.reviewMode
    const count = currentDeck.settings.cardsPerSession
    const items = getItemsForStudy(currentDeck.id, mode, count)
    setQueueIds(items.map(i => i.id))
    setIndex(0)
    setCorrect(0)
    setStartedAt(new Date())
  }

  const handleRate = (rating: 'again' | 'hard' | 'good' | 'easy') => {
    if (!currentDeck || !activeItem) return
    const progress = currentDeck.progress.find(p => p.itemId === activeItem.id)
    if (!progress) return
    const sm2 = calculateSM2(progress, gradeToSM2(rating))
    updateProgress(currentDeck.id, activeItem.id, {
      easeFactor: sm2.easeFactor,
      interval: sm2.interval,
      repetitions: sm2.repetitions,
      nextReview: sm2.nextReview,
      lastReviewed: new Date(),
      stage: sm2.stage,
    })
    if (rating === 'good' || rating === 'easy') setCorrect(c => c + 1)
  }

  const finished = sessionId && index >= queueIds.length

  useEffect(() => {
    if (!finished || !currentDeck || !sessionId) return
    const total = queueIds.length
    const durationMs = startedAt ? Date.now() - startedAt.getTime() : 0
    endStudySession(currentDeck.id, sessionId, {
      totalCards: total,
      completedCards: total,
      correctAnswers: correct,
      averageResponseTime: total ? Math.round(durationMs / total) : 0,
    })
  }, [finished])

  if (!currentDeck) {
    return (
      <div className="space-y-6">
        <EmptyState />
        {allDecks.length > 0 && (
          <Card>
            <div className="p-6">
              <h3 className="text-lg font-cinzel text-got-gold mb-3">Choose a deck</h3>
              <div className="flex items-center space-x-3">
                <select
                  className="got-input"
                  onChange={(e) => loadDeck(e.target.value)}
                  defaultValue=""
                >
                  <option value="" disabled>Select deck…</option>
                  {allDecks.map(d => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
                <Button onClick={() => { const id = (document.querySelector('select') as HTMLSelectElement)?.value; if (id) loadDeck(id) }}>Load</Button>
              </div>
            </div>
          </Card>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <div className="p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h3 className="text-xl font-cinzel text-got-gold">{currentDeck.name}</h3>
            <p className="text-sm text-got-text-secondary">Mode: {currentDeck.settings.reviewMode.toUpperCase()} • Cards/session: {currentDeck.settings.cardsPerSession}</p>
            {stats && (
              <p className="text-xs text-got-text-secondary mt-1">New {stats.new} • Learning {stats.learning} • Review {stats.review} • Mastered {stats.mastered}</p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <select
              className="got-input"
              value={currentDeck.id}
              onChange={(e) => loadDeck(e.target.value)}
            >
              {allDecks.map(d => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
            <Button variant="primary" onClick={begin} disabled={!!sessionId && !finished}>
              {(!sessionId || finished) ? 'Start Session' : 'Session In Progress'}
            </Button>
          </div>
        </div>
      </Card>

      {/* Session area */}
      {sessionId && !finished && activeItem && (
        <Flashcard
          word={activeItem.word}
          examples={activeItem.example ? [activeItem.example] : []}
          source={activeItem.episodeId ? `Episode ${activeItem.episodeId}` : 'Deck'}
          type={'word'}
          onRate={handleRate}
          onNext={() => setIndex(i => i + 1)}
          className="max-w-2xl mx-auto"
        />)
      }

      {sessionId && finished && (
        <Card>
          <div className="p-8 text-center">
            <h3 className="text-2xl font-cinzel text-got-gold mb-2">Session Complete</h3>
            <p className="text-got-text-secondary mb-6">Correct answers: {correct} / {queueIds.length}</p>
            <Button variant="primary" onClick={begin}>Start Another Session</Button>
          </div>
        </Card>
      )}
    </div>
  )
}

export default StudyTab
