/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Text-to-speech helper utilizing the browser's native window.speechSynthesis API.
 */
export function speakWord(text: string): boolean {
  if (typeof window === 'undefined' || !window.speechSynthesis) {
    return false;
  }

  try {
    // Cancel any ongoing speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US'; // Default to US English
    
    // Attempt to locate a natural English voice if available
    const voices = window.speechSynthesis.getVoices();
    const englishVoice = voices.find(v => v.lang.startsWith('en-US') || v.lang.startsWith('en-GB'));
    if (englishVoice) {
      utterance.voice = englishVoice;
    }
    
    utterance.rate = 0.85; // Slightly slower, elegant articulation for learning
    utterance.pitch = 1.0;
    
    window.speechSynthesis.speak(utterance);
    return true;
  } catch (error) {
    console.error('Speech synthesis failed:', error);
    return false;
  }
}
