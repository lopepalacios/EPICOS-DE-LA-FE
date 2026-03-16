import { Character, SagaLogEntry, SagaContent } from '../types';

export async function generateCharacterData(heroName: string, masterPrompt: string): Promise<Character> {
    const response = await fetch('/api/generate-character', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ heroName, masterPrompt })
    });

    if (!response.ok) {
        throw new Error(`Failed to generate character data: ${response.statusText}`);
    }

    const data = await response.json();
    return data;
}

export async function generateCharacterImage(prompt: string): Promise<string> {
    const response = await fetch('/api/generate-character-image', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ prompt })
    });

    if (!response.ok) {
        throw new Error(`Failed to generate character image: ${response.statusText}`);
    }

    const data = await response.json();
    if (!data.imageUrl) {
         throw new Error("No image URL returned by the backend API for character.");
    }
    return data.imageUrl;
}

export async function generateSagaImage(narrative: string, character: Character): Promise<string> {
    const response = await fetch('/api/generate-saga-image', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ narrative, character })
    });

    if (!response.ok) {
        throw new Error(`Failed to generate saga image: ${response.statusText}`);
    }

    const data = await response.json();
    if (!data.imageUrl) {
         throw new Error("No image URL returned by the backend API for saga.");
    }
    return data.imageUrl;
}

export async function generateSagaContinuation(
    character: Character, 
    storyLog: SagaLogEntry[],
    playerChoice: string
): Promise<{ content: SagaContent[]; choices: string[]; isFinalChapter: boolean }> {
    const response = await fetch('/api/generate-saga-continuation', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ character, storyLog, playerChoice })
    });

    if (!response.ok) {
        throw new Error(`Failed to generate saga continuation: ${response.statusText}`);
    }

    const data = await response.json();
    return data;
}