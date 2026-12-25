import { useCurrentBeat, useExperience } from '../store';
import { WireService } from './Dispatches';
import { Barricades } from './places/Barricades';
import { FreightBoard } from './places/FreightBoard';
import { Hall, HallRoom } from './union1991/hall';
import { Exchange } from './union1991/night';
import { Square } from './union1991/square';

/** The set is measured in metres; the story's people and cameras stand in a scene this much larger. */
const METRE = 1.75;

/** The last year of the Union: the square before the council building, or the negotiating hall inside. */
export function Union1991({ hall = false }: { hall?: boolean }) {
    const beat = useCurrentBeat();
    const ending = useExperience((state) => state.ending?.id);
    /** The Union ends in December unless the republics agree on an association of their own. */
    const over = useExperience((state) => state.flags.includes('record') || state.flags.includes('sovereign')) && (beat?.id === 'departure' || beat?.kind === 'ending');
    const shortage = useExperience((state) => state.flags.includes('local'));
    const late = beat?.id === 'flour-call', snow = late || beat?.id === 'december' || beat?.id === 'settlement' || beat?.id === 'safety' || beat?.id === 'distribution' || beat?.kind === 'ending';
    return <>
        {hall && <HallRoom late={late} snow={snow} />}
        <group scale={METRE}>
        <WireService hall={hall} />
        {hall && (beat?.id === 'winter' || beat?.id === 'distribution') && <FreightBoard restricted={shortage} />}
        {!hall && beat?.id === 'arrival' && <Barricades />}
        {hall && <Exchange late={late} />}
        {hall ? <Hall empty={late} record={beat?.id === 'december' || ending === 'record'} />
            : <Square late={beat?.id === 'departure' || (beat?.kind === 'ending' && ending !== 'committee')} shortage={shortage} falling={over} />}
        </group>
    </>;
}
