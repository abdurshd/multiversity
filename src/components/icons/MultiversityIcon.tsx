export default function MultiversityIcon({className}:{className?:string}) {
  return <svg viewBox="0 0 48 48" className={className} aria-hidden="true" fill="none" stroke="currentColor">
    <circle cx="24" cy="24" r="18"/>
    <circle cx="24" cy="24" r="21" strokeDasharray="1 3.12"/>
    <path d="M24 1 28 20 47 24 28 28 24 47 20 28 1 24 20 20Z" fill="currentColor"/>
    <path d="m9 9 15 11L39 9 28 24l11 15-15-11L9 39l11-15Z"/>
    <circle cx="24" cy="24" r="3" fill="#101819"/>
  </svg>;
}
