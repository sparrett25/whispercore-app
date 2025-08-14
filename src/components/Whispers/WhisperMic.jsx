import React, { useRef, useImperativeHandle, useEffect, forwardRef } from 'react';
import { convertToWav } from '../../utils/convertToWav';

const WhisperMic = forwardRef(({ onAudioCapture, onRecordStart, onRecordStop, onReady }, ref) => {
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const streamRef = useRef(null);

  useImperativeHandle(ref, () => ({
    async startCapture() {
      if (!mediaRecorderRef.current) {
        console.warn('MediaRecorder not ready.');
        return;
      }
      audioChunksRef.current = [];
      mediaRecorderRef.current.start();
      onRecordStart?.();
    },
    stopCapture() {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
        onRecordStop?.();
      }
    }
  }));

  useEffect(() => {
    async function initMic() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;

        const mediaRecorder = new MediaRecorder(stream);
        mediaRecorderRef.current = mediaRecorder;

        mediaRecorder.ondataavailable = (e) => {
          if (e.data.size > 0) {
            audioChunksRef.current.push(e.data);
          }
        };

        mediaRecorder.onstop = async () => {
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          const wavBlob = await convertToWav(audioBlob);
          onAudioCapture?.(wavBlob);
        };

        // ✅ Signal readiness to WhisperInterface
        onReady?.();
      } catch (err) {
        console.error('Error accessing microphone:', err);
      }
    }

    initMic();

    return () => {
      mediaRecorderRef.current = null;
      streamRef.current?.getTracks().forEach(track => track.stop());
    };
  }, []);

  return null;
});

export default WhisperMic;
