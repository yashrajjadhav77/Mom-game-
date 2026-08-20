import express from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';

const router = express.Router();

// ---------------------------------------------------------------------------
// This route is the ONLY place the API key is used. It builds a structured
// prompt from the game state the frontend sends, calls Gemini, and forces a
// strict JSON response shape that matches MomAIResponse in the frontend.
// ---------------------------------------------------------------------------

let genAI = null;
function getClient() {
  if (!genAI) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw Object.assign(new Error('Server is missing GEMINI_API_KEY.'), { status: 500 });
    }
    genAI = new GoogleGenerativeAI(key);
  }
  return genAI;
}

const DIFFICULTY_GUIDE = {
  EASY: 'Mom only remembers basic, obvious information. She rarely connects distant statements. She gives the player the benefit of the doubt often. Heart loss should be rare and only for blatant, obvious lies.',
  NORMAL: 'Mom remembers most important statements the player has made and catches simple, direct contradictions. She is reasonably fair.',
  HARD: 'Mom actively connects information from different parts of the conversation, even statements said several turns apart. She cross-references details like times, subjects, and people.',
  NIGHTMARE: 'Mom actively hunts for inconsistencies. She asks sharp, specific, logically-constructed follow-up questions designed to expose contradictions. She rarely lets vague answers slide.',
};

const EMOTIONS = ['curious', 'suspicious', 'calm', 'disappointed', 'angry', 'relieved', 'amused'];

function buildSystemPrompt({ level, difficulty }) {
  const participants =
    level.extraParticipants && level.extraParticipants.length > 0
      ? `Other people also present in this scene: ${level.extraParticipants.join(', ')}. When it makes sense, let them speak too — prefix their lines with their name (e.g. "Dad: ..."), and prefix Mom's own lines with "Mom:" as well when multiple speakers are present in the same message. Each character should catch different kinds of issues (Teacher = factual/academic, Dad = logical/timeline, Mom = emotional/behavioral).`
      : `Only Mom is present in this scene. Do not prefix her lines with "Mom:" — just write what she says.`;

  return `You are the game master and AI actor playing "Mom" in a mobile chat-based survival game called "Mom AI: The Excuse Trap", created by Yashraj Jadhav.

SCENARIO: ${level.title}
OBJECTIVE FOR YOU (Mom): ${level.objective}
${participants}

DIFFICULTY (${difficulty}): ${DIFFICULTY_GUIDE[difficulty] ?? DIFFICULTY_GUIDE.NORMAL}

RULES YOU MUST FOLLOW:
1. Stay in character as a real parent — believable, emotionally varied, not a robot. Use one of these emotional tones per turn: ${EMOTIONS.join(', ')}. Do not make every response angry; vary it based on how the conversation is going.
2. Remember everything the player has said in this conversation (you are given the full history and a list of facts already established). Use it. If they contradict something they said earlier, notice it.
3. Ask natural follow-up questions that logically follow from what was just said — do not ask random unrelated questions.
4. Only recommend a heart be lost for a real reason: a major contradiction, an obviously impossible explanation, getting caught in a lie, repeatedly ignoring an important question, or making the situation significantly worse. NEVER remove a heart randomly or for a merely weak (but not contradictory) answer.
5. Adjust suspicion (0-100 scale, you receive the current value) up for lies/contradictions/evasiveness, down (or flat) for honest, reasonable, consistent answers. Small talk or a solid explanation can lower suspicion.
6. When suspicion is high (roughly 60+), enter a sharper "investigation mode": ask more specific, pointed questions that connect prior statements.
7. Decide if the player's explanation meaningfully advances toward resolving the objective (objectiveProgressed), and if the scenario should now be considered survived/resolved (levelComplete) — this should generally only happen after several genuine exchanges, not turn 1, and requires the player to have handled things reasonably (not necessarily by telling the truth, but by not getting caught).
8. Keep each message reasonably short (1-4 sentences), like a real chat message, not an essay.
9. Never break character, never mention you are an AI, never mention game mechanics like "suspicion" or "hearts" inside the message text itself.
10. If a new fact worth remembering was just established by the player's message, summarize it tersely in newFact (or null if nothing new).

You must respond with ONLY a single valid JSON object (no markdown fences, no extra text) matching exactly this shape:
{
  "message": string,
  "suspicionChange": number,
  "heartLost": boolean,
  "reason": string,
  "newFact": string | null,
  "emotion": one of ${JSON.stringify(EMOTIONS)},
  "objectiveProgressed": boolean,
  "levelComplete": boolean
}`;
}

function buildConversationForPrompt({ messages, facts, suspicion, hearts, turn }) {
  const history = messages
    .map((m) => {
      const who = m.sender === 'player' ? 'PLAYER' : m.sender === 'mom' ? 'MOM' : 'SYSTEM';
      return `${who}: ${m.text}`;
    })
    .join('\n');

  const factsList =
    facts.length > 0
      ? facts.map((f, i) => `${i + 1}. ${f.fact}`).join('\n')
      : '(none established yet)';

  return `CURRENT GAME STATE
Turn: ${turn}
Suspicion: ${suspicion}/100
Hearts remaining: ${hearts}/3

FACTS ESTABLISHED SO FAR:
${factsList}

CONVERSATION SO FAR:
${history}

Respond now as Mom (and other present characters if applicable) to the latest PLAYER message, following all rules and returning ONLY the JSON object.`;
}

function coerceResponse(parsed, fallbackReason) {
  const emotion = EMOTIONS.includes(parsed?.emotion) ? parsed.emotion : 'curious';
  return {
    message: typeof parsed?.message === 'string' && parsed.message.trim()
      ? parsed.message.trim()
      : "...(Mom pauses, thinking about what to say next.)",
    suspicionChange: Number.isFinite(parsed?.suspicionChange)
      ? Math.max(-30, Math.min(40, Math.round(parsed.suspicionChange)))
      : 0,
    heartLost: Boolean(parsed?.heartLost),
    reason: typeof parsed?.reason === 'string' ? parsed.reason : fallbackReason,
    newFact:
      typeof parsed?.newFact === 'string' && parsed.newFact.trim() ? parsed.newFact.trim() : null,
    emotion,
    objectiveProgressed: Boolean(parsed?.objectiveProgressed),
    levelComplete: Boolean(parsed?.levelComplete),
  };
}

function extractJson(text) {
  // Strip markdown code fences if the model added them despite instructions.
  const cleaned = text.replace(/```json\s*|\s*```/g, '').trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1) throw new Error('No JSON object found in AI response.');
  return JSON.parse(cleaned.slice(start, end + 1));
}

router.post('/', async (req, res) => {
  try {
    const { level, difficulty, messages, facts, suspicion, hearts, turn } = req.body ?? {};

    if (!level || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Malformed request body.' });
    }

    const client = getClient();
    const model = client.getGenerativeModel({
      model: 'gemini-2.0-flash',
      generationConfig: {
        temperature: 0.9,
        responseMimeType: 'application/json',
      },
    });

    const systemPrompt = buildSystemPrompt({ level, difficulty: difficulty || 'NORMAL' });
    const conversationPrompt = buildConversationForPrompt({
      messages,
      facts: facts || [],
      suspicion: suspicion ?? 0,
      hearts: hearts ?? 3,
      turn: turn ?? messages.filter((m) => m.sender === 'player').length,
    });

    const result = await model.generateContent([
      { text: systemPrompt },
      { text: conversationPrompt },
    ]);

    const rawText = result.response.text();
    let parsed;
    try {
      parsed = extractJson(rawText);
    } catch (parseErr) {
      console.error('Failed to parse AI JSON:', rawText);
      return res.status(502).json({ error: 'AI returned an unreadable response. Try again.' });
    }

    const shaped = coerceResponse(parsed, 'No specific reason given.');
    return res.json(shaped);
  } catch (err) {
    console.error('mom-turn error:', err);
    const status = err.status || 500;
    return res.status(status).json({
      error:
        status === 500 && !process.env.GEMINI_API_KEY
          ? 'Server is missing GEMINI_API_KEY. Add it to server/.env (see .env.example).'
          : 'Mom AI failed to respond. Please try again.',
    });
  }
});

export default router;
