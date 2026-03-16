import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import SagaPlayer from './SagaPlayer';
import * as geminiService from '../services/geminiService';
import audioService from '../services/audioService';
import { CharacterWithImage, Saga } from '../types';
import { vi } from 'vitest';

vi.mock('../services/geminiService', () => ({
  generateSagaContinuation: vi.fn(),
  generateSagaImage: vi.fn(),
}));

vi.mock('../services/audioService', () => ({
  default: {
    playSound: vi.fn(),
    isMuted: vi.fn().mockReturnValue(false),
    toggleMute: vi.fn(),
    playBackgroundMusic: vi.fn(),
    stopAllAudio: vi.fn(),
    setMusicVolume: vi.fn()
  }
}));

const mockHero: CharacterWithImage = {
  id: '1',
  name: 'Test Hero',
  class: 'Warrior',
  appearance: 'Strong',
  virtue: 'Courage',
  flaw: 'Pride',
  background: 'A fighter',
  equipment: ['Sword'],
  imageUrl: 'test-image.jpg',
};

const mockSaga: Saga = {
  id: 'saga1',
  heroId: '1',
  title: 'A Test Saga',
  log: [
    {
      content: [{ text: 'The journey begins.', isHighlight: false }],
      imageUrl: 'start.jpg',
    }
  ],
  currentChoices: ['Go left', 'Go right'],
  isComplete: false,
  createdAt: Date.now(),
  updatedAt: Date.now(),
};

describe('SagaPlayer Error Handling', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('displays an error message when generateSagaContinuation fails', async () => {
    // Suppress console.error output for the intentional test error
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    const mockError = new Error('Network error or API failure');
    vi.mocked(geminiService.generateSagaContinuation).mockRejectedValueOnce(mockError);

    render(
      <SagaPlayer
        hero={mockHero}
        saga={mockSaga}
        onSagaUpdate={vi.fn().mockReturnValue({ success: true })}
        onExit={vi.fn()}
      />
    );

    const choiceButton = screen.getByText('Go left');
    fireEvent.click(choiceButton);

    await waitFor(() => {
      expect(screen.getByText('Error:')).toBeInTheDocument();
      expect(screen.getByText(/Network error or API failure/)).toBeInTheDocument();
    }, { timeout: 2000 });

    expect(screen.queryByText('El Vínculo teje el destino...')).not.toBeInTheDocument();

    consoleSpy.mockRestore();
  });
});
