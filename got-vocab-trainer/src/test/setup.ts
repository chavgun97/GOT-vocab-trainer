import { expect, afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'
import * as matchers from '@testing-library/jest-dom/matchers'

// Extend Vitest's expect with jest-dom matchers
expect.extend(matchers)

// Cleanup after each test case
afterEach(() => {
  cleanup()
})

// Mock window.speechSynthesis for TTS tests
Object.defineProperty(window, 'speechSynthesis', {
  writable: true,
  value: {
    speak: vi.fn(),
    cancel: vi.fn(),
    pause: vi.fn(),
    resume: vi.fn(),
    getVoices: vi.fn(() => []),
  },
})

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
  length: 0,
  key: vi.fn(),
}

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
})

// Mock File API
global.File = class File {
  name: string
  size: number
  type: string
  lastModified: number
  
  constructor(chunks: BlobPart[], name: string, options?: FilePropertyBag) {
    this.name = name
    this.size = chunks.reduce((acc, chunk) => acc + chunk.toString().length, 0)
    this.type = options?.type || ''
    this.lastModified = options?.lastModified || Date.now()
  }
  
  text() {
    return Promise.resolve('')
  }
  
  stream() {
    return new ReadableStream()
  }
  
  arrayBuffer() {
    return Promise.resolve(new ArrayBuffer(0))
  }
  
  slice() {
    return new Blob()
  }
} as any