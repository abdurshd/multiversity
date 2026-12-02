import { useRussiaText } from './text';

export function RussianRenderFallback() {
    const t = useRussiaText();
    return <div className="russia-render-fallback"><p role="status">{t.fallback}</p></div>;
}
