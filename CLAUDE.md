# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**GOT Vocab Trainer** is a React/TypeScript single-page application for learning English vocabulary using Game of Thrones subtitles. The project is currently in the planning phase with comprehensive documentation but no implementation yet.

## Development Commands

*Note: The actual project hasn't been initialized yet. Based on the planned tech stack:*

- **Build**: `npm run build` (when implemented with Vite)
- **Dev server**: `npm run dev` (when implemented with Vite)  
- **Tests**: `npm test` (when implemented with Vitest)
- **Lint**: `npm run lint` (when implemented)
- **Type check**: `npm run typecheck` (when implemented)

## Architecture Overview

### Tech Stack
- **Framework**: React with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Testing**: Vitest with jsdom
- **State Management**: React Context + custom hooks (no Redux/Zustand)
- **Storage**: localStorage only (client-side)

### Core Application Structure

The app follows a component-based architecture with 5 main tabs:

1. **STUDY**: Flashcard learning interface with SM-2 spaced repetition
2. **BUILD**: Import .srt files and generate vocabulary decks
3. **COVERAGE**: Analyze text coverage against learned vocabulary  
4. **MANAGE**: Settings, TTS configuration, deck management
5. **ABOUT**: Documentation and usage guide

### Key Directory Structure (Planned)

```
src/
├── components/
│   ├── layout/          # Sidebar, MainLayout
│   └── ui/              # Button, Card, Slider, Input
├── context/             # SettingsContext
├── features/            # Tab-specific components
│   ├── study/           # StudyPage, Flashcard
│   ├── build/           # BuildPage, FileUpload  
│   ├── manage/          # Management interface
│   └── coverage/        # Text analysis
├── hooks/               # useDeck, useLocalStorage
├── lib/                 # Pure business logic
│   ├── text.ts          # SRT parsing, tokenization
│   ├── scheduler.ts     # SM-2 spaced repetition
│   ├── tts.ts           # Text-to-speech (OpenAI API)
│   └── themes.ts        # Predefined vocabulary themes
└── styles/              # Global styles, Tailwind config
```

### Data Models

**DeckItem**:
- `id`: string (hash of term)  
- `term`: string
- `type`: 'word' | 'phrase'
- `source`: string (episode ID like 's01e02')
- `themes`: string[] (thematic categories)
- Plus SM-2 fields: `ease`, `interval`, `due`, `reps`, `lapses`

**Key Features to Implement**:
- Three deck generation modes: by frequency, by episodes, by themes
- SM-2 spaced repetition algorithm  
- OpenAI TTS integration with browser TTS fallback
- Episode-based word tracking from subtitle files
- Thematic vocabulary categorization

### Design System

- **Theme**: Dark Game of Thrones inspired
- **Colors**: 
  - Background: `#121212`
  - Surface: `#1E1E1E` 
  - Primary text: `#E0E0E0`
  - Accent (gold): `#D4AF37`
- **Fonts**: 
  - Headers: Cinzel (fantasy feel)
  - Body: Lato/Inter (readability)

## Development Guidelines

- **State Management**: Use React Context for global state (settings), custom hooks for deck/corpus data
- **Component Architecture**: Separate business logic (lib/) from UI components
- **File Processing**: All subtitle processing happens client-side
- **Data Flow**: Unidirectional - hooks manage localStorage sync automatically
- **Testing**: Unit tests required for all lib/ modules before UI implementation

## Implementation Roadmap

**Phase 1**: Core logic modules (text parsing, scheduler, TTS) + tests
**Phase 2**: Basic UI structure + BUILD/STUDY tabs + browser TTS  
**Phase 3**: Episode/theme-based generation + OpenAI TTS
**Phase 4**: Polish, advanced features, full testing

The project emphasizes creating an immersive, theme-appropriate learning experience while maintaining clean separation between business logic and React components.