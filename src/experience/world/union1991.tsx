import { WireService } from './Dispatches';
import { useCurrentBeat, useExperience } from '../store';
import { Hall } from './union1991/hall';
import { Square } from './union1991/square';

export function Union1991({ hall = false }: { hall?: boolean }) {
    const beat = useCurrentBeat();
    const ending = useExperience(state => state.ending?.id);
    const shortage = useExperience(state => state.flags.includes('local'));
    return <>
        <WireService hall={hall} />
        {hall ? <Hall record={beat?.id === 'december' || ending === 'record'} />
            : <Square late={beat?.id === 'departure' || beat?.kind === 'ending'} shortage={shortage} />}
    </>;
}
