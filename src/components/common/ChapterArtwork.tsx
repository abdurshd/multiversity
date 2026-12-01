import { useState } from 'react';

const compositions: Record<string, string> = {
  'timur-legacy': 'object-[62%_55%]',
  'us-independence': 'object-[50%_52%]',
  'french-revolution': 'object-[50%_64%]',
  'russian-empire': 'object-[44%_54%]',
  'lincoln-era': 'object-[48%_55%]',
  'world-war-1': 'object-[57%_65%] brightness-125',
  'lenin-revolution': 'object-[53%_50%]',
  'hitler-rise': 'object-[55%_48%]',
  'world-war-2': 'object-[50%_51%]',
  'korea-destiny': 'object-[48%_50%]',
  'cold-war': 'object-[53%_64%] brightness-110',
  'ussr-collapse': 'object-[55%_54%]',
  'covid-pandemic': 'object-[50%_62%]',
  'ai-revolution': 'object-[50%_51%]',
  'future-earth': 'object-[50%_54%]',
};

export default function ChapterArtwork({ id, src, priority, eager }: {
  id: string;
  src: string;
  priority?: boolean;
  eager?: boolean;
}) {
  const [loadedSrc, setLoadedSrc] = useState('');

  return (
    <img
      src={src}
      alt=""
      loading={eager || priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
      onLoad={() => setLoadedSrc(src)}
      className={`absolute inset-0 h-full w-full object-cover motion-safe:transition-opacity motion-safe:duration-200 ${loadedSrc === src ? 'opacity-100' : 'opacity-0'} ${compositions[id] ?? 'object-center'}`}
    />
  );
}
