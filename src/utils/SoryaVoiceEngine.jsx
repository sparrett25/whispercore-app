let currentAudio = null;

export async function speak(text) {
  const voice = "nova";
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY;

  if (!apiKey || !text) return null;

  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }

  try {
    const response = await fetch("https://api.openai.com/v1/audio/speech", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "tts-1",
        input: text,
        voice: voice
      })
    });

    if (!response.ok) {
      console.warn("[SoryaVoice] Failed to fetch audio.");
      return null;
    }

    const audioBlob = await response.blob();
    const audioUrl = URL.createObjectURL(audioBlob);
    const audio = new Audio(audioUrl);
    currentAudio = audio;

    audio.play();
    return audio;
  } catch (error) {
    console.error("[SoryaVoice] Error:", error);
    currentAudio = null;
    return null;
  }
}

export function stopSpeaking() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
}
