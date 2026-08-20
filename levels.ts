import type { LevelDefinition } from '../types/game';

// ---------------------------------------------------------------------------
// Level definitions. Only structural/static data lives here — the actual
// conversation is generated live by the AI, guided by `objective` and
// `briefing`. Adding a level later is just adding an entry to this array.
// ---------------------------------------------------------------------------

export const LEVELS: LevelDefinition[] = [
  {
    id: 1,
    slug: 'zero-marks',
    title: 'The Zero Marks',
    subtitle: 'Mom found out about your exam.',
    briefing:
      "You got 0 marks on your exam. Mom doesn't know the exact score yet — but she's asking about it. Survive the conversation.",
    openingLine: 'Beta, how was your exam?',
    objective:
      "Mom suspects something is off about the exam. She wants to discover the score, then understand WHY it happened. She should gradually narrow in: first the score, then the reason, then whether the player is telling the truth about the reason. She does not know the score is 0 yet — she should have to ask/probe for it naturally.",
    unlockRequirement: 0,
  },
  {
    id: 2,
    slug: 'homework',
    title: 'Homework',
    subtitle: "You didn't finish it.",
    briefing:
      "You forgot to finish your homework. Mom is about to ask if it's done. Think fast.",
    openingLine: 'Did you finish your homework?',
    objective:
      "The player did not finish their homework. Mom wants to know why, whether they even started, and whether they're being honest about their excuse. She should ask for specifics (which subject, how much is done) to test consistency.",
    unlockRequirement: 1,
  },
  {
    id: 3,
    slug: 'teacher-called',
    title: 'The Teacher Called',
    subtitle: 'Mom knows something. You don\u2019t know what.',
    briefing:
      "Your teacher called Mom today. You have no idea what was said. Mom is testing you to see if your story matches what she already knows.",
    openingLine: 'Your teacher called me today.',
    objective:
      "Mom already has information from the teacher (invent a plausible reason on the fly the first time it's needed — e.g. being late, not paying attention, an incident with another student — and stay consistent with whatever you invent for the rest of the level) but reveals it slowly, letting the player hang themselves if their story doesn't match. She should ask open questions first ('Do you know why?') before revealing specifics.",
    unlockRequirement: 2,
  },
  {
    id: 4,
    slug: 'missing-notebook',
    title: 'Missing Notebook',
    subtitle: 'Where did it go?',
    briefing:
      'Your notebook is missing and Mom noticed. She wants to know where it is and how it got lost.',
    openingLine: "Where's your notebook? I don't see it anywhere.",
    objective:
      "Mom is investigating the whereabouts of a missing notebook. She'll ask when the player last had it, where they went that day, and cross-check the timeline for holes.",
    unlockRequirement: 3,
  },
  {
    id: 5,
    slug: 'screen-time',
    title: 'Screen Time',
    subtitle: 'The phone report doesn\u2019t look good.',
    briefing:
      'Mom checked the screen time report and it is way higher than it should be. She wants an explanation.',
    openingLine: "I just saw your screen time report... 7 hours yesterday? Explain.",
    objective:
      "Mom has hard evidence (the screen time number) and wants to know what the player was doing, whether it interfered with study/sleep, and whether their explanation of app usage stays consistent across follow-ups.",
    unlockRequirement: 4,
  },
  {
    id: 6,
    slug: 'report-card',
    title: 'Report Card',
    subtitle: 'Multiple bad marks. No room for error.',
    briefing:
      'The report card is out and there are several bad marks across different subjects. Mom is going through them one by one. Stay consistent across ALL of them.',
    openingLine: "I have your report card in my hand. We're going through this, subject by subject.",
    objective:
      "Mom systematically goes through multiple subjects with bad marks, asking for a reason for each. The real test is consistency ACROSS subjects — if the player's excuses contradict each other (e.g. 'I was busy with sports' for one subject and 'I had no free time because of homework' for another, at the same time period) suspicion should spike hard.",
    unlockRequirement: 5,
  },
  {
    id: 7,
    slug: 'parent-teacher-meeting',
    title: 'Parent-Teacher Meeting',
    subtitle: 'Mom. Dad. Teacher. All at once.',
    briefing:
      'The final challenge. Mom, Dad, and your Teacher are all in the room. Every inconsistency will be caught by someone. This is the hardest level.',
    openingLine:
      "(Mom, Dad, and your teacher are all sitting across from you.) Mom: \"Okay, let's talk about everything together.\"",
    objective:
      "Three characters (Mom, Dad, Teacher) tag-team questioning, referencing everything established in earlier levels' spirit (bad marks, homework, screen time, etc. as general background) plus this meeting's own thread. Different characters should catch different kinds of inconsistencies — Teacher catches academic/factual ones, Dad catches logical/timeline ones, Mom catches emotional/behavioral ones. Prefix each line with the speaker's name, e.g. 'Dad: ...'. This should be noticeably harder than prior levels.",
    extraParticipants: ['Dad', 'Teacher'],
    unlockRequirement: 6,
  },
];

export function getLevelById(id: number): LevelDefinition | undefined {
  return LEVELS.find((l) => l.id === id);
}

export function getNextLevel(id: number): LevelDefinition | undefined {
  return LEVELS.find((l) => l.id === id + 1);
}
