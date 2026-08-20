import { useGameState } from './hooks/useGameState';
import { getLevelById, getNextLevel } from './game/levels';
import MainMenu from './components/MainMenu';
import LevelsScreen from './components/LevelsScreen';
import HowToPlayScreen from './components/HowToPlayScreen';
import SettingsScreen from './components/SettingsScreen';
import ChatScreen from './components/ChatScreen';
import LevelCompleteScreen from './components/LevelCompleteScreen';
import GameOverScreen from './components/GameOverScreen';

export default function App() {
  const {
    save,
    screen,
    run,
    aiThinking,
    aiError,
    lastWarning,
    lastScore,
    goTo,
    startLevel,
    retryLevel,
    sendPlayerMessage,
    changeSettings,
    clearAiError,
    backToMenu,
    backToLevels,
  } = useGameState();

  return (
    <div className="app-frame">
      {screen === 'main-menu' && <MainMenu hearts={save.hearts} onNavigate={goTo} />}

      {screen === 'levels' && (
        <LevelsScreen save={save} onBack={backToMenu} onSelectLevel={startLevel} />
      )}

      {screen === 'how-to-play' && <HowToPlayScreen onBack={backToMenu} />}

      {screen === 'settings' && (
        <SettingsScreen settings={save.settings} onBack={backToMenu} onChange={changeSettings} />
      )}

      {screen === 'chat' && run && (
        <ChatScreen
          run={run}
          aiThinking={aiThinking}
          aiError={aiError}
          lastWarning={lastWarning}
          onSend={sendPlayerMessage}
          onBack={backToLevels}
          onDismissError={clearAiError}
        />
      )}

      {screen === 'level-complete' && run && (
        <LevelCompleteScreen
          run={run}
          score={lastScore}
          onNextLevel={() => {
            const next = getNextLevel(run.level.id);
            if (next) startLevel(next);
          }}
          onBackToLevels={backToLevels}
        />
      )}

      {screen === 'game-over' && run && (
        <GameOverScreen
          run={run}
          canRetry={save.hearts > 0}
          onTryAgain={retryLevel}
          onBackToLevels={backToLevels}
        />
      )}

      {/* Fallback in case run is somehow null on a run-dependent screen */}
      {(screen === 'chat' || screen === 'level-complete' || screen === 'game-over') && !run && (
        <div className="flex items-center justify-center h-full text-gray-500 text-sm">
          <button onClick={() => goTo('levels')} className="underline">
            Something went wrong — back to levels
          </button>
        </div>
      )}
    </div>
  );
}

// Re-exported for potential external use (e.g. testing level lookups).
export { getLevelById };
