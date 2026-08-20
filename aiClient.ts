import type {
  ChatMessage,
  Difficulty,
  KnownFact,
  LevelDefinition,
  MomAIResponse,
} from '../types/game';

// ---------------------------------------------------------------------------
// This module is the ONLY place the frontend talks to "the AI". It calls our
// own backend route (/api/mom-turn), which holds the real API key server
// side. No key, secret, or provider-specific code ever lives here.
// ---------------------------------------------------------------------------

export interface MomTurnRequest {
  level: Pick<LevelDefinition, 'id' | 'title' | 'objective' | 'extraParticipants'>;
  difficulty: Difficulty;
  messages: ChatMessage[];
  facts: KnownFact[];
  suspicion: number;
  hearts: number;
  turn: number;
}

export class AIClientError extends Error {
  constructor(message: string, public readonly cause?: unknown) {
    super(message);
    this.name = 'AIClientError';
  }
}

export async function requestMomTurn(payload: MomTurnRequest): Promise<MomAIResponse> {
  let res: Response;
  try {
    res = await fetch('/api/mom-turn', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch (err) {
    throw new AIClientError(
      "Couldn't reach the server. Is the backend running? (npm run dev:server)",
      err
    );
  }

  if (!res.ok) {
    let detail = '';
    try {
      const body = await res.json();
      detail = body?.error ?? '';
    } catch {
      /* ignore */
    }
    throw new AIClientError(detail || `Mom AI request failed (${res.status})`);
  }

  const data = (await res.json()) as MomAIResponse;
  return data;
}
