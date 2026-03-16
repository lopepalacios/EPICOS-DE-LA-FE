import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import audioService from '../audioService';

describe('AudioService Initialization Error Handling', () => {
    let originalAudioContext: any;
    let originalWebkitAudioContext: any;
    let consoleErrorSpy: any;

    beforeEach(() => {
        // Save original implementations
        originalAudioContext = window.AudioContext;
        originalWebkitAudioContext = (window as any).webkitAudioContext;

        // Mock console.error to avoid noise in test output
        consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

        // Reset the audioService's internal context to test init()
        // We use any to bypass private access for testing purposes
        (audioService as any).audioContext = null;
        (audioService as any).mainGain = null;
    });

    afterEach(() => {
        // Restore original implementations
        window.AudioContext = originalAudioContext;
        (window as any).webkitAudioContext = originalWebkitAudioContext;
        consoleErrorSpy.mockRestore();
    });

    it('should handle missing AudioContext gracefully', () => {
        // Remove AudioContext from window
        window.AudioContext = undefined as any;
        (window as any).webkitAudioContext = undefined;

        // Call init indirectly through playSound or another public method
        const result = (audioService as any).init();

        // verify that it fails and logs an error
        expect(result).toBe(false);
        expect(consoleErrorSpy).toHaveBeenCalledWith("Web Audio API is not supported in this browser", expect.any(TypeError));
    });

    it('should handle error when AudioContext constructor throws', () => {
        // Mock AudioContext to throw an error on instantiation
        const mockError = new Error('Simulated AudioContext creation error');
        window.AudioContext = class {
            constructor() {
                throw mockError;
            }
        } as any;

        const result = (audioService as any).init();

        expect(result).toBe(false);
        expect(consoleErrorSpy).toHaveBeenCalledWith("Web Audio API is not supported in this browser", mockError);
    });

    it('should handle error when createGain throws', () => {
        // Mock AudioContext to succeed, but throw on createGain
        const mockError = new Error('Simulated createGain error');
        window.AudioContext = class {
            destination = {};
            createGain() {
                throw mockError;
            }
        } as any;

        const result = (audioService as any).init();

        expect(result).toBe(false);
        expect(consoleErrorSpy).toHaveBeenCalledWith("Web Audio API is not supported in this browser", mockError);
    });
});
