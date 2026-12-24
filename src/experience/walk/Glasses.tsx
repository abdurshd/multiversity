/** What the eyes see through a pair of big binoculars: two rounds of light that melt into one. */
export function Glasses() {
    return <svg className="mv-glasses" viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
            <mask id="mv-eyes" style={{ maskType: 'luminance' }}><rect width="160" height="90" fill="#fff" /><circle cx="58" cy="40" r="42" fill="#000" /><circle cx="102" cy="40" r="42" fill="#000" /></mask>
            <filter id="mv-soft"><feGaussianBlur stdDeviation="1.1" /></filter>
        </defs>
        <g filter="url(#mv-soft)"><rect x="-6" y="-6" width="172" height="102" fill="#05080b" mask="url(#mv-eyes)" /></g>
        <path d="M80 37v6M77 40h6M56 40h12M92 40h12" stroke="#0b1216" strokeWidth=".18" opacity=".7" />
    </svg>;
}
