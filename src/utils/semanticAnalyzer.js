import { SEMANTIC_TONE_MAP } from './semanticToneMap';

export function analyzeSemantics(transcript = '') {
  const tags = new Set();
  const words = transcript.toLowerCase().split(/\W+/);

  for (const [tone, keywords] of Object.entries(SEMANTIC_TONE_MAP)) {
    if (keywords.some(keyword => words.includes(keyword))) {
      tags.add(tone);
    }
  }

  const tagArray = Array.from(tags);

  return {
    tone_tag: tagArray[0] || 'Default',
    all_tags: tagArray
  };
}
