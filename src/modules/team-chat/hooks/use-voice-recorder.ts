import { useEffect, useRef, useState } from 'react';
import { notify } from '@/shared/utils/notify';
import { CHAT_TEXT, MAX_VOICE_SECONDS } from '../team-chat.constants';

const TICK_MS = 250;

/** The file name ends as the browser records: Safari makes mp4, Firefox ogg, the others webm. */
const extensionOf = (mimeType: string): string => {
  if (mimeType.includes('mp4')) return 'm4a';
  return mimeType.includes('ogg') ? 'ogg' : 'webm';
};

/**
 * Records a voice note with the microphone. Stop gives the file to `onDone`; Cancel drops it. The
 * recording stops by itself after MAX_VOICE_SECONDS.
 */
export const useVoiceRecorder = (onDone: (file: File) => void) => {
  // Null while not recording
  const [seconds, setSeconds] = useState<number | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const timerRef = useRef<number | undefined>(undefined);
  const keepsRef = useRef(true);
  const onDoneRef = useRef(onDone);

  useEffect(() => {
    onDoneRef.current = onDone;
  });

  const finish = (keeps: boolean) => {
    keepsRef.current = keeps;
    window.clearInterval(timerRef.current);
    if (recorderRef.current?.state === 'recording') recorderRef.current.stop();
  };

  // Leaving the chat drops a recording that was not stopped
  useEffect(() => () => finish(false), []);

  const start = async () => {
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      notify.warning(CHAT_TEXT.MIC_BLOCKED);
      return;
    }
    const recorder = new MediaRecorder(stream);
    const chunks: Blob[] = [];
    recorder.ondataavailable = ({ data }) => chunks.push(data);
    recorder.onstop = () => {
      stream.getTracks().forEach((track) => track.stop());
      setSeconds(null);
      if (!keepsRef.current) return;
      const type = recorder.mimeType || 'audio/webm';
      const name = `voice-note-${Date.now()}.${extensionOf(type)}`;
      onDoneRef.current(new File(chunks, name, { type }));
    };
    recorderRef.current = recorder;
    keepsRef.current = true;
    recorder.start();
    setSeconds(0);
    const startedAt = Date.now();
    timerRef.current = window.setInterval(() => {
      const elapsed = Math.floor((Date.now() - startedAt) / 1000);
      if (elapsed >= MAX_VOICE_SECONDS) finish(true);
      else setSeconds(elapsed);
    }, TICK_MS);
  };

  return { seconds, start, stop: () => finish(true), cancel: () => finish(false) };
};
