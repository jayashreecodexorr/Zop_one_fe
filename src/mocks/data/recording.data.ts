/** A short tone as a WAV data link, so a call recording plays without a file or a server. */
const SAMPLE_RATE = 8000;
const SECONDS = 3;
const PITCH_HZ = 440;
const HEADER_BYTES = 44;

const buildRecording = (): string => {
  const samples = SAMPLE_RATE * SECONDS;
  const view = new DataView(new ArrayBuffer(HEADER_BYTES + samples));
  const text = (offset: number, value: string) =>
    [...value].forEach((char, index) => view.setUint8(offset + index, char.charCodeAt(0)));
  text(0, 'RIFF');
  view.setUint32(4, 36 + samples, true);
  text(8, 'WAVE');
  text(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, SAMPLE_RATE, true);
  view.setUint32(28, SAMPLE_RATE, true);
  view.setUint16(32, 1, true);
  view.setUint16(34, 8, true);
  text(36, 'data');
  view.setUint32(40, samples, true);
  for (let index = 0; index < samples; index += 1) {
    const wave = Math.sin((2 * Math.PI * PITCH_HZ * index) / SAMPLE_RATE);
    view.setUint8(HEADER_BYTES + index, Math.round(128 + 40 * wave));
  }
  const bytes = new Uint8Array(view.buffer);
  let binary = '';
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return `data:audio/wav;base64,${btoa(binary)}`;
};

export const RECORDING_URL = buildRecording();
