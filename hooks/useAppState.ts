import { useState, useEffect } from 'react';
import { Character, CharacterWithImage, Saga } from '../types';
import { generateCharacterData, generateCharacterImage } from '../services/geminiService';
import { defaultMasterPrompt, saveSagasToLocalStorage } from '../constants';

export const useAppState = () => {
    const [activeView, setActiveView] = useState<'generator' | 'gallery' | 'codex'>('generator');

    // State for the generator
    const [character, setCharacter] = useState<Character | null>(null);
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isImageLoading, setIsImageLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [heroName, setHeroName] = useState<string>('');

    // State for the gallery
    const [gallery, setGallery] = useState<CharacterWithImage[]>([]);

    // State for Sagas
    const [sagas, setSagas] = useState<{ [heroId: string]: Saga }>({});
    const [activeSagaHero, setActiveSagaHero] = useState<CharacterWithImage | null>(null);

    // State for navigation from chronicles
    const [navRequest, setNavRequest] = useState<{ heroName: string; sectionTitle: string } | null>(null);

    // Load from localStorage on initial render
    useEffect(() => {
        try {
            const savedGallery = localStorage.getItem('heroGallery');
            if (savedGallery) setGallery(JSON.parse(savedGallery));

            const savedSagas = localStorage.getItem('heroSagas');
            if (savedSagas) setSagas(JSON.parse(savedSagas));
        } catch (err) {
            console.error("Failed to load from localStorage", err);
        }
    }, []);

    // Save gallery to localStorage
    useEffect(() => {
        try {
            localStorage.setItem('heroGallery', JSON.stringify(gallery));
        } catch (err) {
            console.error("Failed to save gallery to localStorage", err);
        }
    }, [gallery]);

    useEffect(() => {
        // Clear navRequest if user navigates away from gallery manually
        if (activeView !== 'gallery' && navRequest) {
            setNavRequest(null);
        }
    }, [activeView, navRequest]);


    const handleGenerate = async () => {
        if (!heroName.trim()) {
            setError("Por favor, introduce el nombre de un héroe.");
            return;
        }
        setIsLoading(true);
        setIsImageLoading(false);
        setError(null);
        setCharacter(null);
        setImageUrl(null);

        try {
            const charData = await generateCharacterData(heroName, defaultMasterPrompt);
            setCharacter(charData);
            setIsLoading(false);

            setIsImageLoading(true);
            const imgUrl = await generateCharacterImage(charData.imagenPrompt);
            setImageUrl(imgUrl);

            const newHero: CharacterWithImage = {
                id: `${Date.now()}-${charData.heroe.replace(/\s+/g, '-')}`,
                ...charData,
                imageUrl: imgUrl,
            };
            setGallery(prevGallery => [newHero, ...prevGallery]);
            // Also update the character state to be the full CharacterWithImage
            setCharacter(newHero);

        } catch (err) {
            setError(err instanceof Error ? err.message : "Ocurrió un error desconocido al generar el héroe.");
            setIsLoading(false);
        } finally {
            setIsImageLoading(false);
        }
    };

    const handleStartSaga = (hero: CharacterWithImage) => {
        setActiveSagaHero(hero);
    };

    const handleExitSaga = () => {
        setActiveSagaHero(null);
    };

    const handleSagaUpdate = (updatedSaga: Saga): { success: boolean; message?: string } => {
        const newSagas = { ...sagas, [updatedSaga.heroId]: updatedSaga };
        setSagas(newSagas);
        return saveSagasToLocalStorage(newSagas);
    };

    const handleChronicleNav = (heroName: string, sectionTitle: string) => {
        const hero = gallery.find(h => h.heroe.toLowerCase().trim() === heroName.toLowerCase().trim());
        if (!hero) {
            setActiveView('generator');
            setHeroName(heroName);
            setError(`"${heroName}" no está en tu galería. ¡Genéralo para ver su crónica completa!`);
            setNavRequest(null);
        } else {
            setActiveView('gallery');
            setNavRequest({ heroName, sectionTitle });
        }
    };

    return {
        activeView,
        setActiveView,
        character,
        setCharacter,
        imageUrl,
        setImageUrl,
        isLoading,
        setIsLoading,
        isImageLoading,
        setIsImageLoading,
        error,
        setError,
        heroName,
        setHeroName,
        gallery,
        setGallery,
        sagas,
        setSagas,
        activeSagaHero,
        setActiveSagaHero,
        navRequest,
        setNavRequest,
        handleGenerate,
        handleStartSaga,
        handleExitSaga,
        handleSagaUpdate,
        handleChronicleNav
    };
};
