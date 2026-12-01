import { useState } from 'react';
import { ArrowUpRight, UserRound } from 'lucide-react';
import type { Person } from '../../types';

export function CharacterPortrait({ character, className = '' }: { character: Person; className?: string }) {
  const [broken, setBroken] = useState(false);
  return (
    <span aria-hidden="true" className={`grid aspect-square shrink-0 place-items-center overflow-hidden rounded-full border border-sky-300/30 bg-[radial-gradient(circle_at_50%_28%,#25476b,#142239_75%)] text-sky-200 ${className}`}>
      {character.image && !broken ? (
        <img src={character.image} alt="" loading="lazy" className="h-full w-full object-cover" onError={() => setBroken(true)} />
      ) : (
        <UserRound className="size-1/2" strokeWidth={1.25} />
      )}
    </span>
  );
}

export default function AnimatedCharacter({ character, onInteract }: {
  character: Person;
  onInteract: (character: Person) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onInteract(character)}
      aria-haspopup="dialog"
      className="group flex h-full w-full items-start gap-3 rounded-xl border border-slate-700 bg-slate-900 p-3 text-left transition-colors hover:border-sky-300/60 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300 sm:p-4"
    >
      <CharacterPortrait character={character} className="size-12 sm:size-14" />
      <span className="min-w-0 flex-1">
        <span className="block break-words font-semibold text-white [word-break:keep-all]">{character.name}</span>
        <span className="mt-0.5 block text-sm leading-snug text-slate-300 [word-break:keep-all]">{character.role}</span>
      </span>
      <ArrowUpRight aria-hidden="true" className="size-4 shrink-0 text-sky-300" />
    </button>
  );
}
