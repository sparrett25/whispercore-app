
// File: src/utils/speech.ts

function formatTextByMode(text: string, mode: string): string {
  switch (mode) {
    case "Sacred Whisper":
      return text
        .replace(/([,;])/g, '$1...')
        .replace(/(\.|\!|\?)/g, '$1  ')
        .replace(/\b(and|but|so|because)\b/gi, '...$1...')
        .trim();
    case "Brief Reflection":
      return text.replace(/\b(I am|You are|It is)\b/gi, '').trim();
    case "Teaching Voice":
      return text;
    case "Echo-Only":
      return `You said: “${text}”`;
    case "Silent Presence":
      return ''; // Should not be spoken
    default:
      return text;
  }
}

export const speakText = async (text: string, responseMode: string = "Teaching Voice") => {
  try {
    const voice = "nora"; // Unified voice

    const phrasedText = formatTextByMode(text, responseMode);
    if (!phrasedText) return; // skip silent presence

    const response = await fetch("https://api.openai.com/v1/audio/speech", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${import.meta.env.VITE_OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "tts-1",
        voice,
        input: phrasedText,
      }),
    });

    if (!response.ok) {
      throw new Error("Voice synthesis failed.");
    }

    const audioBlob = await response.blob();
    const audioUrl = URL.createObjectURL(audioBlob);
    const audio = new Audio(audioUrl);
    await audio.play();
  } catch (error) {
    console.error("Error playing voice response:", error);
  }
};
