/**
 * gameMessages.ts
 *
 * Centralized prompt and validation messages for Percentimate.
 */

export const MSG_INVALID_GUESS = 'Enter a whole number from 0 to 100.'
export const MSG_INVALID_SURVEY_ANSWER = 'Please choose Yes or No to see your results.'
export const MSG_GUESS_FIRST = 'Lock in your percentage estimate first.'
export const MSG_ALREADY_COMPLETED = "You already completed today's Percentimate!"
export const MSG_SURVEY_PROMPT_INTRO = 'One quick question for future players:'
export const MSG_LOCK_IN_CTA = (guess?: number | null): string =>
  guess !== null && guess !== undefined && Number.isFinite(guess)
    ? `Lock in ${guess}%`
    : 'Lock in guess'

export const GAME_MESSAGES = {
  invalidGuess: MSG_INVALID_GUESS,
  invalidSurveyAnswer: MSG_INVALID_SURVEY_ANSWER,
  guessFirst: MSG_GUESS_FIRST,
  alreadyCompleted: MSG_ALREADY_COMPLETED,
  surveyPromptIntro: MSG_SURVEY_PROMPT_INTRO,
  lockInCta: MSG_LOCK_IN_CTA,
} as const
