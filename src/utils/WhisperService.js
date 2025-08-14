// WhisperService.js
export async function transcribeAudio(fileBlob) {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error('Missing OpenAI Whisper API key');
  }

  console.log('Sending file to Whisper:', fileBlob);

  const formData = new FormData();
  formData.append('file', fileBlob);
  formData.append('model', 'whisper-1');
  formData.append('language', 'en');

  const response = await fetch('https://api.openai.com/v1/audio/transcriptions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
    },
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json(); // ✅ Moved here
    throw new Error(errorData?.error?.message || 'Unknown error from Whisper');
  }

  const result = await response.json();
  console.log('Whisper API response:', result);

  return result.text || '[No transcription returned]';
}
