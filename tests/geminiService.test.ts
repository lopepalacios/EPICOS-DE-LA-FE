import { describe, it, expect, vi, beforeEach } from 'vitest';

const { mockGenerateContent } = vi.hoisted(() => {
    return {
        mockGenerateContent: vi.fn(),
    };
});

vi.mock('@google/genai', () => {
    return {
        GoogleGenAI: class {
            models = {
                generateContent: mockGenerateContent
            }
        },
        Type: {
            OBJECT: 'OBJECT',
            STRING: 'STRING',
            ARRAY: 'ARRAY',
            BOOLEAN: 'BOOLEAN'
        }
    };
});

import { generateCharacterData } from '../services/geminiService';

describe('generateCharacterData', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should throw an error when the API returns an empty response', async () => {
        mockGenerateContent.mockResolvedValue({
            text: ''
        });

        await expect(generateCharacterData('HeroName', 'Prompt %%HERO_NAME%%'))
            .rejects.toThrow("Received empty response from API for character data.");
    });

    it('should throw an error when the API returns invalid JSON', async () => {
        mockGenerateContent.mockResolvedValue({
            text: 'this is not valid json'
        });

        const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

        await expect(generateCharacterData('HeroName', 'Prompt %%HERO_NAME%%'))
            .rejects.toThrow("Could not parse character data from the API.");

        expect(consoleSpy).toHaveBeenCalledWith(
            "Failed to parse JSON response:",
            "this is not valid json",
            expect.any(Error)
        );

        consoleSpy.mockRestore();
    });
});
