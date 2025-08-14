// convertToWav.js — Proper Vite-compatible ESM import for ffmpeg.wasm
import { createFFmpeg, fetchFile } from '@ffmpeg/ffmpeg';

const ffmpeg = createFFmpeg({ log: true });

export async function convertToWav(blob) {
  if (!ffmpeg.isLoaded()) {
    await ffmpeg.load();
  }

  const inputName = 'input.webm';
  const outputName = 'output.wav';

  ffmpeg.FS('writeFile', inputName, await fetchFile(blob));
  await ffmpeg.run('-i', inputName, outputName);
  const data = ffmpeg.FS('readFile', outputName);

  console.log('WAV File Size:', data.length);

  return new File([data.buffer], outputName, { type: 'audio/wav' });
}
