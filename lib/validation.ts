import { Role, Transcript } from 'ultravox-client';

export interface ValidationResult {
  isValid: boolean;
  missingInfo: string[];
}

export const VALIDATION_CRITERIA = {
  MIN_USER_TURNS: 3,
  MIN_USER_WORDS: 50,
};

export function validateConversation(transcripts: Transcript[]): ValidationResult {
  const userTranscripts = transcripts.filter((t) => t.speaker === Role.USER);
  const userTurns = userTranscripts.length;
  
  const userWords = userTranscripts.reduce((count, t) => {
    if (!t.text) return count;
    return count + t.text.trim().split(/\s+/).length;
  }, 0);

  const missingInfo: string[] = [];

  if (userTurns < VALIDATION_CRITERIA.MIN_USER_TURNS) {
    missingInfo.push(`Conversation is too short (${userTurns}/${VALIDATION_CRITERIA.MIN_USER_TURNS} turns)`);
  }

  if (userWords < VALIDATION_CRITERIA.MIN_USER_WORDS) {
    missingInfo.push(`Need more details (${userWords}/${VALIDATION_CRITERIA.MIN_USER_WORDS} words)`);
  }

  // Check if the user really said anything meaningful? 
  // For now, word count covers it.

  return {
    isValid: missingInfo.length === 0,
    missingInfo,
  };
}
