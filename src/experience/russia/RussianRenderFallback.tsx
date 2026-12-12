import { useEffect } from 'react';
import { useRussiaText } from './text';

export function RussianRenderFallback({ready}:{ready:()=>void}) {
    useEffect(ready,[ready]);
    const t = useRussiaText();
    return <div className="russia-render-fallback"><p role="status">{t.fallback}</p></div>;
}
