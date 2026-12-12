import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import './map.css';

/** A native dialog keeps Escape, focus trapping and focus return even inside transformed cards. */
export function ExpandableMap({ children }: { children: ReactNode }) {
    const { t } = useTranslation('components-simulation');
    const dialog = useRef<HTMLDialogElement>(null);
    const [expanded, setExpanded] = useState(false);
    useLayoutEffect(() => {
        const panel = dialog.current;
        if (expanded && panel) panel.scrollLeft = (panel.scrollWidth - panel.clientWidth) / 2;
    }, [expanded]);
    return <div className="mv-map-frame">
        {!expanded && children}
        <button type="button" className="mv-map-toggle" aria-label={t('atlas.expand')} onClick={() => {
            dialog.current?.showModal();
            setExpanded(true);
        }}><Maximize2 size={20} /></button>
        <dialog ref={dialog} className="mv-map-dialog" aria-label={t('pages-timeline-explorer:buttons.campaign')} onClose={() => setExpanded(false)}>
            {expanded && children}
            <button type="button" className="mv-map-toggle" aria-label={t('atlas.close')} onClick={() => dialog.current?.close()}><Minimize2 size={20} /></button>
        </dialog>
    </div>;
}
