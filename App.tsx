import React, { lazy, Suspense } from 'react';
import { CharacterWithImage } from './types';
import LoadingSpinner from './components/LoadingSpinner';
import { useAppState } from './hooks/useAppState';

const GeneratorView = lazy(() => import('./components/GeneratorView'));
const GalleryView = lazy(() => import('./components/GalleryView'));
const SagaPlayer = lazy(() => import('./components/SagaPlayer'));
const ChroniclesView = lazy(() => import('./components/ChroniclesView'));

const App = () => {
    const {
        activeView,
        setActiveView,
        character,
        imageUrl,
        isLoading,
        isImageLoading,
        error,
        heroName,
        setHeroName,
        gallery,
        setGallery,
        sagas,
        activeSagaHero,
        navRequest,
        handleGenerate,
        handleStartSaga,
        handleExitSaga,
        handleSagaUpdate,
        handleChronicleNav
    } = useAppState();

    const renderMainView = () => {
        switch (activeView) {
            case 'generator':
                return (
                    <GeneratorView 
                        character={character as CharacterWithImage | null}
                        imageUrl={imageUrl}
                        isLoading={isLoading}
                        isImageLoading={isImageLoading}
                        error={error}
                        heroName={heroName}
                        setHeroName={setHeroName}
                        handleGenerate={handleGenerate}
                        handleStartSaga={handleStartSaga}
                    />
                );
            case 'gallery':
                return (
                    <GalleryView 
                        gallery={gallery}
                        setGallery={setGallery}
                        handleStartSaga={handleStartSaga}
                        sagas={sagas}
                        navRequest={navRequest}
                    />
                );
            case 'codex':
                return <ChroniclesView onNavigate={handleChronicleNav} />;
            default:
              return null;
        }
    };

    return (
        <Suspense fallback={<div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh'}}><LoadingSpinner /></div>}>
            {activeSagaHero ? (
                <SagaPlayer 
                    hero={activeSagaHero}
                    saga={sagas[activeSagaHero.id] || null}
                    onSagaUpdate={handleSagaUpdate}
                    onExit={handleExitSaga}
                />
            ) : (
                <main className="app-container">
                    <header className="app-header">
                        <h1 className="app-title">Épicos de la Fe</h1>
                        <h2 className="app-subtitle">Personajes Forjados por la Palabra, Listos para ser conocidos</h2>
                    </header>
                    
                    <nav className="app-nav">
                        <button 
                            className={`nav-button ${activeView === 'generator' ? 'nav-button-active' : ''}`}
                            onClick={() => setActiveView('generator')}
                            aria-pressed={activeView === 'generator'}
                        >
                            Inicio
                        </button>
                        <button 
                            className={`nav-button ${activeView === 'gallery' ? 'nav-button-active' : ''}`}
                            onClick={() => setActiveView('gallery')}
                            aria-pressed={activeView === 'gallery'}
                        >
                            Personajes (Galería)
                        </button>
                        <button 
                            className={`nav-button ${activeView === 'codex' ? 'nav-button-active' : ''}`}
                            onClick={() => setActiveView('codex')}
                            aria-pressed={activeView === 'codex'}
                        >
                            Crónicas
                        </button>
                    </nav>

                    <div key={activeView} className="fade-in" style={{width: '100%'}}>
                        {renderMainView()}
                    </div>
                </main>
            )}
        </Suspense>
    );
};

export default App;