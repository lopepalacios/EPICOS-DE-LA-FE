import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockGenerateContent = vi.fn();

vi.mock('@google/genai', () => {
  return {
    GoogleGenAI: class MockGoogleGenAI {
      models = {
        generateContent: (...args: any[]) => mockGenerateContent(...args),
      };
    },
    Type: {
      OBJECT: 'OBJECT',
      STRING: 'STRING',
      ARRAY: 'ARRAY',
      BOOLEAN: 'BOOLEAN',
    },
  };
});

import * as geminiService from './geminiService';

describe('generateSagaContinuation', () => {
  const mockCharacter = {
    heroe: 'Test Hero',
    titulo: 'The Tester',
    rol: 'Hero',
    debilidadAlma: { descripcion: 'Bugs' },
    habilidades: { talentos: [], dones: [] },
    arcoDetallado: { titulo: 'The Test Arc' },
  } as any;
  const mockStoryLog = [];
  const playerChoice = 'Test Choice';

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should successfully parse and return saga continuation data on valid response', async () => {
    const mockData = {
      content: [{ type: 'narrative', text: 'It works.' }],
      choices: ['Choice 1', 'Choice 2'],
      isFinalChapter: false,
    };
    mockGenerateContent.mockResolvedValue({
      text: JSON.stringify(mockData),
    });

    const result = await geminiService.generateSagaContinuation(mockCharacter, mockStoryLog as any, playerChoice);

    expect(result).toEqual(mockData);
    expect(mockGenerateContent).toHaveBeenCalledTimes(1);
  });

  it('should throw an error when API response is empty', async () => {
    mockGenerateContent.mockResolvedValue({ text: '' });

    await expect(geminiService.generateSagaContinuation(mockCharacter, mockStoryLog as any, playerChoice))
      .rejects
      .toThrow('Received empty response from API for saga continuation.');
    expect(mockGenerateContent).toHaveBeenCalledTimes(1);
  });

  it('should throw an error when JSON parsing fails', async () => {
    const invalidJson = 'invalid json {';
    mockGenerateContent.mockResolvedValue({ text: invalidJson });

    // Mock console.error to avoid polluting test output
    const consoleErrorMock = vi.spyOn(console, 'error').mockImplementation(() => {});

    await expect(geminiService.generateSagaContinuation(mockCharacter, mockStoryLog as any, playerChoice))
      .rejects
      .toThrow('Could not parse saga data from the API.');

    expect(mockGenerateContent).toHaveBeenCalledTimes(1);
    expect(consoleErrorMock).toHaveBeenCalledWith(
      'Failed to parse JSON response for saga:',
      invalidJson,
      expect.any(Error)
    );

    consoleErrorMock.mockRestore();
  });
});
