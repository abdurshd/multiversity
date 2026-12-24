import { BookOpen, ExternalLink } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import SiteDialog from '../../components/common/SiteDialog';

const city = [
    ['Ohio State · Clavijo', 'https://origins.osu.edu/milestones/september-2012-castilian-samarkand-1404'],
    [
        'Encyclopædia Iranica · Samarqand',
        'https://www.iranicaonline.org/articles/samarqand/i-history-and-archaeology/',
    ],
    [
        'E. Paskaleva · Bibi Khanum',
        'https://edspace.american.edu/silkroadjournal/wp-content/uploads/sites/984/2017/09/SilkRoad_10_2012_paskaleva.pdf',
    ],
    ['St Andrews · Ulugh Beg', 'https://mathshistory.st-andrews.ac.uk/Biographies/Ulugh_Beg/'],
];
const road = [
    [
        'UNESCO · History of Civilizations of Central Asia, IV, 331',
        'https://www.kroraina.com/vojnikov/ist_sr_a_4_1.pdf#page=331',
    ],
    ['UNESCO · IV, 346–347', 'https://www.kroraina.com/vojnikov/ist_sr_a_4_1.pdf#page=346'],
    ['Encyclopædia Iranica · Otrar', 'https://www.iranicaonline.org/articles/otrar/'],
];

export function TimurHistory({
    beat,
    reading,
    setReading,
}: {
    beat: string;
    reading: boolean;
    setReading: (open: boolean) => void;
}) {
    const { t } = useTranslation('experience-timur-legacy', { keyPrefix: 'fieldNotes' });
    const scene = beat === 'intro' ? 'city' : beat === 'east-march' || beat === 'otrar-death' ? 'road' : 'fiction';
    return (
        <>
            <div className="chronicle-ribbon">
                {scene !== 'fiction' && <span>{t(scene)}</span>}
                <button type="button" onClick={() => setReading(true)} aria-haspopup="dialog">
                    <BookOpen size={16} aria-hidden />
                    {t('notes')}
                </button>
            </div>
            {reading && (
                <SiteDialog title={t('notes')} onClose={() => setReading(false)}>
                    <section className="chronicle-study">
                        {scene !== 'fiction' && <h3>{t(scene)}</h3>}
                        <p>{t(scene + 'Text')}</p>
                        <p>{t('date')}</p>
                        {beat === 'otrar-death' && <p>{t('legacy')}</p>}
                        {(scene === 'city' ? city : road).map(([label, href]) => (
                            <a href={href} target="_blank" rel="noreferrer" key={href}>
                                {label}
                                <ExternalLink size={14} aria-hidden />
                            </a>
                        ))}
                    </section>
                </SiteDialog>
            )}
        </>
    );
}
