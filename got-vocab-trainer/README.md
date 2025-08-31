# GOT Vocab Trainer

**A Game of Thrones Themed Vocabulary Trainer for English Learners**

An immersive, single-page web application that helps fans of the Game of Thrones series expand their English vocabulary using subtitles from the show. Learn words and phrases in the familiar context of Westeros while mastering the English language.

## 📖 Project Overview

GOT Vocab Trainer is designed to help English learners (B1-C1 level) achieve ~90% vocabulary comprehension of the Game of Thrones series by studying the most frequent words and phrases. The application leverages the power of contextual learning, spaced repetition, and modern text-to-speech technology to create an engaging educational experience.

### Key Features

- **Subtitle-Based Learning**: Import `.srt` files from Game of Thrones episodes to create personalized vocabulary decks
- **Flexible Study Methods**: Learn by frequency, episodes, or thematic categories
- **Spaced Repetition**: Built-in SM-2 algorithm for optimal memory retention
- **High-Quality Pronunciation**: Integration with OpenAI TTS and browser TTS for accurate pronunciation
- **Immersive Design**: Dark, medieval-inspired UI that captures the atmosphere of the series
- **Coverage Analysis**: Analyze any text to see how much vocabulary you've mastered
- **Offline-First**: Runs entirely in the browser with local storage

## 🎯 Vision & Goals

**Vision**: Create an engaging and effective tool for Game of Thrones fans to expand their vocabulary while learning words and phrases in a familiar, immersive context.

**Primary Goal**: Help users achieve ~90% vocabulary comprehension of the series through frequency-based learning of the most common words and phrases.

**Secondary Goals**:
- Provide automatic vocabulary deck creation from subtitles
- Implement effective memorization techniques (spaced repetition)
- Ensure high-quality pronunciation with modern TTS services
- Create an interactive and user-friendly learning experience

## 🚀 Getting Started

### Prerequisites

- Node.js (version 18 or higher)
- Modern web browser with JavaScript enabled

### Installation

1. Clone the repository:
```bash
git clone https://github.com/your-username/got-vocab-trainer.git
cd got-vocab-trainer
```

2. Navigate to the project directory:
```bash
cd got-vocab-trainer
```

3. Install dependencies:
```bash
npm install
```

4. Start the development server:
```bash
npm run dev
```

5. Open your browser and navigate to `http://localhost:5173`

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run test` - Run tests
- `npm run test:ui` - Run tests with UI
- `npm run lint` - Run ESLint

## 🏗️ Technical Architecture

### Tech Stack

- **Frontend Framework**: React 19.1.1
- **Language**: TypeScript
- **Build Tool**: Vite 7.1.2
- **Styling**: Tailwind CSS 4.1.12
- **Testing**: Vitest 3.2.4 with jsdom
- **Additional Libraries**: clsx, tailwind-merge

### Project Structure

```
/got-vocab-trainer
├── docs/                    # Documentation files
│   ├── PRD.md              # Product Requirements Document
│   ├── Architecture.md     # Technical architecture
│   ├── UI_UX_Design_Spec.md # Design specifications
│   └── ROADMAP.md          # Development roadmap
├── public/                 # Static assets
├── src/
│   ├── assets/            # Images and media files
│   ├── components/        # Reusable UI components
│   │   ├── layout/        # Layout components (Sidebar, MainLayout)
│   │   └── ui/            # Basic elements (Button, Card, Slider, Input)
│   ├── context/           # React Context providers
│   ├── features/          # Feature-specific components
│   │   ├── study/         # Study page components
│   │   ├── build/         # Deck building components
│   │   ├── coverage/      # Coverage analysis components
│   │   ├── manage/        # Management components
│   │   └── about/         # About page components
│   ├── hooks/             # Custom React hooks
│   ├── lib/               # Pure business logic
│   │   ├── text.ts        # Text parsing and normalization
│   │   ├── scheduler.ts   # Spaced repetition algorithm
│   │   ├── tts.ts         # Text-to-speech functionality
│   │   └── themes.ts      # Thematic vocabulary sets
│   ├── styles/            # Global styles
│   ├── App.tsx           # Root component
│   └── main.tsx          # Application entry point
├── package.json
├── vite.config.ts
├── tsconfig.json
└── tailwind.config.js
```

### Architecture Principles

- **Component-Based**: Built with reusable React components
- **Unidirectional Data Flow**: Data flows from parent to child components
- **Separation of Concerns**: Business logic separated from presentation layer
- **Local State Management**: Uses React Context and custom hooks
- **Client-Side Storage**: All data stored in localStorage

## 🎨 Design System

### Visual Style

- **Color Palette**:
  - Background: `#121212` (Very dark, near-black)
  - Surface: `#1E1E1E` (Slightly lighter for depth)
  - Primary Text: `#E0E0E0` (Light gray for readability)
  - Secondary Text: `#A0A0A0` (Muted gray for hints)
  - Accent Gold: `#D4AF37` (Medieval gold for primary actions)
  - Borders: `#333333` (Subtle separators)

- **Typography**:
  - **Headers**: Cinzel (Google Fonts) - Fantasy serif font
  - **Body Text**: Lato or Inter (Google Fonts) - Clean, readable sans-serif

- **Design Philosophy**:
  - **Immersive**: Dark, medieval-inspired theme
  - **Content-Focused**: Interface doesn't distract from learning
  - **Intuitive**: Key actions are obvious and accessible
  - **Responsive**: Smooth animations and quick feedback

## 📚 Core Features

### 1. STUDY Tab
- **Flashcard Learning**: Interactive cards with words/phrases
- **Filtering Options**: Study by all words, specific episodes, or themes
- **Spaced Repetition**: SM-2 algorithm for optimal retention
- **Audio Support**: Text-to-speech for pronunciation
- **Progress Tracking**: Session and overall progress indicators
- **Keyboard Shortcuts**: Space to reveal answer, 1-4 for difficulty rating

### 2. BUILD Tab
- **File Import**: Drag-and-drop or click to upload `.srt` files
- **Three Generation Modes**:
  - **Frequency-Based**: Create decks from most common words
  - **Episode-Based**: Generate decks from specific episodes
  - **Theme-Based**: Create decks around specific topics (Houses, Geography, etc.)
- **Customizable Parameters**: Deck size, phrase ratio adjustments

### 3. COVERAGE Tab
- **Text Analysis**: Paste any text to analyze vocabulary coverage
- **Progress Visualization**: Shows percentage of known vs unknown words
- **Learning Insights**: Identify gaps in vocabulary knowledge

### 4. MANAGE Tab
- **Deck Management**: Search, filter, and organize vocabulary
- **TTS Settings**: Configure text-to-speech preferences
- **Progress Overview**: Review learning statistics and performance

### 5. ABOUT Tab
- **Methodology Overview**: Explanation of learning approach
- **Usage Guide**: Instructions for optimal use of the application

## 🔧 Data Models

### DeckItem
```typescript
interface DeckItem {
  id: string;           // Hash of term
  term: string;         // Word or phrase
  type: 'word' | 'phrase';
  source: string;       // Episode identifier (e.g., 's01e01')
  themes: string[];     // Associated themes
  translation: string;
  occurrences: number;
  examples: string[];
  ease: number;         // SM-2 ease factor
  interval: number;     // Days until next review
  due: Date;           // Next review date
  reps: number;        // Number of repetitions
  lapses: number;      // Number of failed reviews
}
```

### Corpus
- Structured object linking words to episodes and themes
- Supports frequency analysis and episode-based filtering

### ThematicVocabularies
- Predefined JSON collections of theme-specific vocabulary
- Categories include Houses, Geography, Military terms, etc.

## 🗺️ Development Roadmap

### Phase 1: Foundation (MVP)
- [x] Project setup with Vite + React + TypeScript
- [x] Tailwind CSS configuration
- [x] Core business logic modules
- [ ] Basic file import and parsing
- [ ] Frequency-based deck generation
- [ ] Basic study interface with SM-2 algorithm
- [ ] Browser TTS integration

### Phase 2: Enhanced Features
- [ ] Episode-based and theme-based deck generation
- [ ] OpenAI TTS integration
- [ ] Advanced filtering and study options
- [ ] Coverage analysis with text highlighting
- [ ] Improved UI/UX with animations

### Phase 3: Advanced Functionality
- [ ] Export capabilities (Anki integration)
- [ ] Cloud synchronization
- [ ] Advanced progress analytics
- [ ] Mobile responsiveness optimization

### Phase 4: Polish & Testing
- [ ] Comprehensive testing suite
- [ ] Performance optimization
- [ ] Bug fixes and stability improvements
- [ ] Documentation completion

## 🤝 Contributing

We welcome contributions to improve GOT Vocab Trainer! Please feel free to:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow the existing code style and conventions
- Write tests for new functionality
- Update documentation as needed
- Ensure responsive design principles are maintained
- Test across different browsers and devices

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- **George R.R. Martin** - For creating the rich world of A Song of Ice and Fire
- **HBO** - For the Game of Thrones television adaptation
- **The Community** - For subtitle files and translations that make this project possible

---

**Valar Morghulis. Valar Dohaeris.** 
*All men must learn. All men must practice.*

*Built with ❤️ for the Game of Thrones community and English language learners worldwide.*