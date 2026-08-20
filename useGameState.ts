import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  ActiveRunState,
  ChatMessage,
  GameScreen,
  KnownFact,
  LevelDefinition,
  SaveData,
} from '../types/game';
import {
  applyHeartRegen,
  completeLevel,
  loadSave,
  loseHeart,
  persistSave,
  updateSettings as updateSettingsInSave,
} from '../game/saveSystem';
import { requestMomTurn, AIClientError } from '../game/aiClient';
import { computeScore } from '../game/scoring';
import { playSfx, setSoundEnabled } from '../game/soundManager';

function uid(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function newRun(level: LevelDefinition, difficulty: SaveData['settings']['difficulty'], hearts: number): ActiveRunState {
  return {
    level,
    messages: [
      {
        id: uid(),
        sender: 'mom',
        text: level.openingLine,
        timestamp: Date.now(),
        isNew: true,
      },
    ],
    facts: [],
    suspicion: 0,
    hearts,
    difficulty,
    stats: {
      startedAt: Date.now(),
      turns: 0,
      contradictions: 0,
      bestStreak: 0,
      currentStreak: 0,
    },
    objectiveProgressed: false,
    emotion: 'curious',
    ended: null,
  };
}

export function useGameState() {
  const [save, setSave] = useState<SaveData>(() => applyHeartRegen(loadSave()));
  const [screen, setScreen] = useState<GameScreen>('main-menu');
  const [run, setRun] = useState<ActiveRunState | null>(null);
  const [aiThinking, setAiThinking] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [lastWarning, setLastWarning] = useState<string | null>(null);
  const [lastScore, setLastScore] = useState(0);
  const requestSeq = useRef(0);

  // Persist save whenever it changes.
  useEffect(() => {
    persistSave(save);
  }, [save]);

  // Keep sound manager in sync with settings.
  useEffect(() => {
    setSoundEnabled(save.settings.soundEnabled);
  }, [save.settings.soundEnabled]);

  // Re-check heart regen periodically and on tab focus.
  useEffect(() => {
    const tick = () => setSave((s) => applyHeartRegen(s));
    const interval = setInterval(tick, 15_000);
    const onFocus = () => tick();
    window.addEventListener('focus', onFocus);
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', onFocus);
    };
  }, []);

  const goTo = useCallback((next: GameScreen) => setScreen(next), []);

  const startLevel = useCallback(
    (level: LevelDefinition) => {
      if (save.hearts <= 0) return;
      setAiError(null);
      setLastWarning(null);
      setRun(newRun(level, save.settings.difficulty, save.hearts));
      setScreen('chat');
    },
    [save.hearts, save.settings.difficulty]
  );

  const retryLevel = useCallback(() => {
    if (!run) return;
    if (save.hearts <= 0) return;
    setAiError(null);
    setLastWarning(null);
    setRun(newRun(run.level, save.settings.difficulty, save.hearts));
    setScreen('chat');
  }, [run, save.hearts, save.settings.difficulty]);

  const sendPlayerMessage = useCallback(
    async (text: string) => {
      if (!run || run.ended || aiThinking) return;
      const trimmed = text.trim();
      if (!trimmed) return;

      const mySeq = ++requestSeq.current;
      setAiError(null);
      setLastWarning(null);
      playSfx('messageSent');

      const playerMsg: ChatMessage = {
        id: uid(),
        sender: 'player',
        text: trimmed,
        timestamp: Date.now(),
      };

      const updatedMessages = [...run.messages, playerMsg];
      const nextTurn = run.stats.turns + 1;

      setRun((r) => (r ? { ...r, messages: updatedMessages, stats: { ...r.stats, turns: nextTurn } } : r));
      setAiThinking(true);

      try {
        const response = await requestMomTurn({
          level: {
            id: run.level.id,
            title: run.level.title,
            objective: run.level.objective,
            extraParticipants: run.level.extraParticipants,
          },
          difficulty: run.difficulty,
          messages: updatedMessages,
          facts: run.facts,
          suspicion: run.suspicion,
          hearts: run.hearts,
          turn: nextTurn,
        });

        // Ignore stale responses if the player somehow triggered another run.
        if (mySeq !== requestSeq.current) return;

        setAiThinking(false);

        const willLoseHeart = response.heartLost && run.hearts > 0;

        if (willLoseHeart) {
          setLastWarning('⚠️ Mom doesn\u2019t believe you...');
          playSfx('warning');
        }

        // Sequence: optionally show warning, then apply the message + effects.
        const applyTurn = () => {
          setRun((r) => {
            if (!r) return r;
            const newSuspicion = Math.max(0, Math.min(100, r.suspicion + response.suspicionChange));
            const newHearts = willLoseHeart ? Math.max(0, r.hearts - 1) : r.hearts;
            const newFacts: KnownFact[] = response.newFact
              ? [...r.facts, { id: uid(), fact: response.newFact, turnIntroduced: nextTurn }]
              : r.facts;

            const suspicionRose = response.suspicionChange > 0;
            const newStreak = suspicionRose ? 0 : r.stats.currentStreak + 1;
            const bestStreak = Math.max(r.stats.bestStreak, newStreak);
            const contradictions = r.stats.contradictions + (willLoseHeart ? 1 : 0);

            const momMsg: ChatMessage = {
              id: uid(),
              sender: 'mom',
              text: response.message,
              timestamp: Date.now(),
              isNew: true,
            };

            const lost = newHearts <= 0;
            const won = !lost && response.levelComplete;

            return {
              ...r,
              messages: [...r.messages, momMsg],
              suspicion: newSuspicion,
              hearts: newHearts,
              facts: newFacts,
              emotion: response.emotion,
              objectiveProgressed: response.objectiveProgressed || r.objectiveProgressed,
              stats: {
                ...r.stats,
                currentStreak: newStreak,
                bestStreak,
                contradictions,
              },
              ended: lost ? 'lost' : won ? 'won' : null,
            };
          });

          if (willLoseHeart) {
            playSfx('heartLost');
            setSave((s) => loseHeart(s));
          } else {
            playSfx('messageReceived');
          }
        };

        if (willLoseHeart) {
          // brief delay so the warning is visible before the heart actually drops
          setTimeout(applyTurn, 900);
        } else {
          applyTurn();
        }
      } catch (err) {
        if (mySeq !== requestSeq.current) return;
        setAiThinking(false);
        const message =
          err instanceof AIClientError ? err.message : 'Something went wrong talking to Mom AI.';
        setAiError(message);
        // Roll back the optimistic turn counter bump since this turn didn't resolve.
        setRun((r) => (r ? { ...r, stats: { ...r.stats, turns: run.stats.turns } } : r));
      }
    },
    [run, aiThinking]
  );

  // React to run ending (win/loss) by transitioning screens + persisting save.
  useEffect(() => {
    if (!run || !run.ended) return;

    if (run.ended === 'won') {
      const score = computeScore(run);
      setLastScore(score);
      playSfx('levelComplete');
      setSave((s) => completeLevel(s, run.level.id, score, run.hearts));
      setScreen('level-complete');
    } else if (run.ended === 'lost') {
      const score = computeScore(run);
      setLastScore(score);
      playSfx('gameOver');
      setScreen('game-over');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run?.ended]);

  const changeSettings = useCallback((partial: Partial<SaveData['settings']>) => {
    setSave((s) => updateSettingsInSave(s, partial));
  }, []);

  const clearWarning = useCallback(() => setLastWarning(null), []);
  const clearAiError = useCallback(() => setAiError(null), []);

  const backToMenu = useCallback(() => {
    setRun(null);
    setScreen('main-menu');
  }, []);

  const backToLevels = useCallback(() => {
    setRun(null);
    setScreen('levels');
  }, []);

  return {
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
    clearWarning,
    clearAiError,
    backToMenu,
    backToLevels,
  };
}

export type UseGameState = ReturnType<typeof useGameState>;
