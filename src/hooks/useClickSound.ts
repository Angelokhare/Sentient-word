import { useRef } from 'react';

const useClickSound = (url: string, throttleDelay = 100) => {
  const audioContextRef = useRef<AudioContext | null>(null);
  const bufferRef = useRef<AudioBuffer | null>(null);
  const lastPlayRef = useRef<number>(0);

  // Load sound once
  if (!audioContextRef.current && typeof window !== 'undefined') {
    audioContextRef.current = new AudioContext();
    fetch(url)
      .then(res => res.arrayBuffer())
      .then(data =>
        audioContextRef.current!.decodeAudioData(data, buffer => {
          bufferRef.current = buffer;
        })
      );
  }

  const playClick = () => {
    const now = Date.now();
    if (now - lastPlayRef.current < throttleDelay) return;

    lastPlayRef.current = now;

    const ctx = audioContextRef.current;
    const buffer = bufferRef.current;
    if (!ctx || !buffer) return;

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.start(0);
  };

  return { playClick };
};

export default useClickSound;