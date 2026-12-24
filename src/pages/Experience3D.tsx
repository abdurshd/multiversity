/* Full-screen cinematic 3D experience: /experience/:chapterId */
import { Component, Suspense, lazy, type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Canvas, useFrame } from '@react-three/fiber';
import { EffectComposer, Bloom, N8AO, SMAA, ToneMapping, Vignette, HueSaturation, BrightnessContrast } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import { useExperience, useCurrentBeat } from '../experience/store';
import { getExperienceScript } from '../experience/scripts';
import { localizeScript } from '../experience/localizeScript';
import { WitnessStreet, ArrivalWitness } from '../experience/story/WitnessStreet';
import { useMuster } from '../experience/story/forces';
import { withWitness } from '../experience/story/arrival';
import { openReview } from '../experience/story/review';
import { useVisit } from '../experience/story/visit';
import { WorldScene } from '../experience/world/WorldScene';
import { BattleView } from '../experience/battle/BattleView';
import { battleDeployment } from '../experience/battle/deployment';
import { UnionSceneBoundary } from '../experience/ui/UnionSceneBoundary';
import { UnionCamera } from '../experience/director/UnionCamera';
import { CameraDirector } from '../experience/director/CameraDirector';
import { ExperienceOverlay } from '../experience/ui/Overlay';
import { installSurfaces } from '../experience/look/surfaces';
import '../experience/ui/timur.css';
import { RussianSceneBoundary } from '../experience/russia/RussianSceneBoundary';
import { LeninStory } from '../experience/ui/LeninCouncil';
import { LeninSceneBoundary } from '../experience/ui/LeninSceneBoundary';
import type { EnvironmentId, ExperienceScript } from '../experience/types';
import { loadExperienceTranslations } from '../i18n';
import { finishLesson } from '../experience/tutorial';
import { readRun } from '../experience/progress';
import { resumeRun, trackRun } from '../experience/saveGame';
import { EpisodeLoading } from '../components/common/EpisodeStatus';
import { canRenderUnion3D } from '../experience/ui/unionWebGL';
import { hasExperience } from '../experience/available';
import { placeOf } from '../experience/earth/places';
import { Globe2 } from 'lucide-react';

/** Episodes that ship their own overlay layout instead of the shared chronicle HUD. */
const CUSTOM_UI_EPISODES = new Set(['russian-empire', 'lenin-revolution', 'ussr-collapse']);

const RealPlace = lazy(() => import('../experience/earth/RealPlace'));

installSurfaces();

/** Coarse device tier: phones and low-core machines skip the costly passes. */
function useQualityTier(): 'low' | 'high' {
    return useMemo(() => {
        if (typeof window === 'undefined') return 'high';
        const small = window.innerWidth < 768;
        const cores = navigator.hardwareConcurrency ?? 8;
        return small || cores <= 4 ? 'low' : 'high';
    }, []);
}

class ChronicleSceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
    state = { failed: false };
    static getDerivedStateFromError() { return { failed: true }; }
    render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

function SceneHealth({ expensive, onReady, onSlow }: {
    expensive: boolean;
    onReady: () => void;
    onSlow: () => void;
}) {
    const limits = useRef({ frames: 0, slow: 0 });
    useFrame((_, delta) => {
        const current = limits.current;
        if (current.frames === 1) onReady();
        current.frames++;
        if (!expensive || current.frames < 20 || document.hidden) return;
        current.slow = delta > 0.065 ? current.slow + 1 : Math.max(0, current.slow - 2);
        if (current.slow === 24) onSlow();
    });
    return null;
}

function SceneContent({ quality, ready }: { quality: 'low' | 'high'; ready: boolean }) {
    const beat = useCurrentBeat();
    const script = useExperience(s => s.script);
    const opening = script?.beats[script.startBeat];
    const visit = useVisit();
    const battleRunKey = useExperience((s) => s.battleRunKey);
    const lastEnvRef = useRef<EnvironmentId>(opening && opening.kind !== 'ending' ? opening.environment : 'samarkand-day');
    if (beat && beat.kind !== 'ending') lastEnvRef.current = beat.environment;
    const environment = lastEnvRef.current;
    const battle = beat?.kind === 'battle' ? beat.battle : null;
    const forces=useMuster(battle);
    const tint = battle?.era === 'modern' ? -.1 : -.03;

    return (
        <>
            {visit ? <WitnessStreet/> : <>
            <WorldScene environment={environment} fine={quality === 'high'} />
            <ArrivalWitness/>
            {environment === 'samarkand-dusk' && (
                <directionalLight position={[49, 26, 68]} color="#b9d8ff" intensity={0.72} />
            )}
            {beat?.kind === 'battle' && <BattleView key={battleRunKey} config={forces?.config ?? beat.battle} deployment={battleDeployment(beat)} compact={quality === 'low'} />}
            {script?.chapterId === 'ussr-collapse' ? <UnionCamera /> : <CameraDirector ready={ready} />}
            </>}
            {/* Game-style grade: contact shadows (AO), bloom only on fire and lights,
                filmic tone mapping, light saturation lift, edge vignette, SMAA. */}
            {quality === 'high' && <EffectComposer multisampling={0} enableNormalPass={false}>
                <N8AO halfRes aoRadius={2.8} distanceFalloff={1.1} intensity={1.35} quality="medium" color="#252a31" />
                <Bloom intensity={0.38} luminanceThreshold={1.04} luminanceSmoothing={0.2} mipmapBlur />
                <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
                <HueSaturation saturation={tint} />
                <BrightnessContrast contrast={battle ? .07 : .05} brightness={-.018} />
                <Vignette offset={0.24} darkness={beat?.kind === 'battle' ? .3 : .38} />
                <SMAA />
            </EffectComposer>}
        </>
    );
}

function HistoricalExperience3D({ script }: { script: ExperienceScript | null }) {
    const { t, i18n } = useTranslation('components-experience');
    const loadScript = useExperience((s) => s.loadScript);
    const preset = useQualityTier();
    const [quality, setQuality] = useState(preset);
    const phase = useExperience((s) => s.phase);
    const activeScript = useExperience((s) => s.script?.chapterId);
    const [recovered, setRecovered] = useState(false);
    const [sceneReady, setSceneReady] = useState(false);
    const [sceneAttempt, setSceneAttempt] = useState(0);
    const markReady = useCallback(() => setSceneReady(true), []);
    const lowerQuality = useCallback(() => setQuality('low'), []);
    const retryScene = () => {
        setSceneReady(false);
        lowerQuality();
        setSupported(canRenderUnion3D());
        setSceneAttempt((attempt) => attempt + 1);
    };

    useEffect(() => {
        if (!recovered) return;
        const timer = window.setTimeout(() => setRecovered(false), 6000);
        return () => window.clearTimeout(timer);
    }, [recovered]);

    // ?beat=<id> opens the episode straight at one scene (handy for authoring and sharing)
    const [searchParams, setSearchParams] = useSearchParams();
    const startBeat = searchParams.get('beat');
    const reviewFlags=import.meta.env.DEV && startBeat ? searchParams.get('flags'):null;
    const record=import.meta.env.DEV && searchParams.get('record')==='1';
    const fresh = searchParams.get('new') === '1';
    const visit = useVisit();
    const beat = useCurrentBeat();
    const [away, setAway] = useState(false);
    const auto = searchParams.get('play') === '1' || fresh;
    const entry = useRef<string | null>(null);
    const [supported,setSupported]=useState(()=>!script || (CUSTOM_UI_EPISODES.has(script.chapterId) && script.chapterId!=='lenin-revolution') || canRenderUnion3D());

    useEffect(() => {
        if (phase === 'loading') setSceneReady(false);
        else if(!startBeat) finishLesson('intro');
    }, [phase,startBeat]);

    useEffect(() => {
        if (!script) return;
        const localized=withWitness(localizeScript(script,t),t);
        const key=JSON.stringify([script.chapterId,startBeat,auto,reviewFlags,record]);
        if (entry.current===key) {
            const ending=useExperience.getState().ending;
            useExperience.setState({script:localized,ending:localized.endings.find(e=>e.id===ending?.id)??null});
            return;
        }
        entry.current=key;
        loadScript(localized);
        if (startBeat && script.beats[startBeat]?.id===startBeat) {
            if(import.meta.env.DEV && (reviewFlags!==null || record))openReview(localized,startBeat,reviewFlags??'',record);
            else useExperience.getState().gotoBeat(startBeat);
        }
        else if (fresh || !resumeRun(localized)) {
            if (!fresh && readRun(script.chapterId)) setRecovered(true);
            if (auto) useExperience.getState().begin();
        }
        // Consume an explicit restart once. Refreshing later resumes the new run.
        if (fresh && !startBeat) {
            const params = new URLSearchParams(searchParams);
            params.delete('new');
            params.set('play', '1');
            setSearchParams(params, { replace: true });
        }
    }, [script, loadScript, t, i18n.language, startBeat, auto, fresh, reviewFlags, record, searchParams, setSearchParams]);

    useEffect(()=>{
        if(script && !startBeat) return trackRun(script.chapterId);
    },[script,startBeat]);

    if (!script) {
        return (
            <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-6">
                <span className="text-5xl">🌀</span>
                <h1 className="text-2xl font-bold mt-4 text-slate-800 dark:text-slate-100">
                    {t('page.unavailable_title', { defaultValue: 'This chronicle is still being written' })}
                </h1>
                <p className="text-slate-500 dark:text-slate-400 mt-2 max-w-md">
                    {t('page.unavailable_description', {
                        defaultValue:
                            "The immersive 3D episode for this chapter isn't ready yet. Twelve other chapters already have one, starting with Timur's Legacy.",
                    })}
                </p>
                <div className="flex gap-3 mt-6">
                    <Link
                        to="/experience/timur-legacy"
                        className="px-6 py-2.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-600 text-white font-semibold"
                    >
                        {t('page.play_timur', { defaultValue: '⚔ Play Timur\'s Legacy' })}
                    </Link>
                    <Link
                        to="/chapters"
                        className="px-6 py-2.5 rounded-full border border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300"
                    >
                        {t('page.all_chapters', { defaultValue: 'All Chapters' })}
                    </Link>
                </div>
            </div>
        );
    }

    const loaded = activeScript === script.chapterId;
    const place = beat && beat.kind !== 'ending' && !visit && phase !== 'loading' ? placeOf(beat.environment) : undefined;
    const lenin = script.chapterId === 'lenin-revolution';
    const showCanvas = loaded && (!lenin || !!visit) && phase !== 'loading';
    const retry = (
        <div className="mv-render-fallback">
            <p role="alert">{t('journey.retry')}</p>
            <button type="button" className="mv-secondary" onClick={retryScene}>{t('page.retry_scene')}</button>
        </div>
    );
    const scene = showCanvas && (!supported ? retry : (
        <Canvas
            key={sceneAttempt}
            frameloop={away ? 'never' : 'always'}
            fallback={CUSTOM_UI_EPISODES.has(script.chapterId) ? undefined : retry}
            shadows={quality === 'low' ? false : 'soft'}
            dpr={quality === 'low' ? 1 : [1, 1.5]}
            camera={{ position: [170, 95, 170], fov: 50, near: 0.5, far: 4200 }}
            gl={{ antialias: quality === 'low', powerPreference: 'high-performance' }}
            onCreated={({ gl }) => {
                const context = gl.getContext();
                const info = context.getExtension('WEBGL_debug_renderer_info');
                const renderer = info ? String(context.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
                if (/swiftshader|llvmpipe|software/i.test(renderer)) lowerQuality();
            }}
        >
            <Suspense fallback={null}>
                <SceneContent quality={quality} ready={sceneReady} />
                <SceneHealth expensive={quality === 'high'} onReady={markReady} onSlow={lowerQuality} />
            </Suspense>
        </Canvas>
    ));

    const world = lenin && !visit ? <LeninSceneBoundary /> : !showCanvas ? null : script.chapterId === 'ussr-collapse' ? (
        <UnionSceneBoundary enabled ready={markReady}>{scene}</UnionSceneBoundary>
    ) : script.chapterId === 'russian-empire' ? (
        <RussianSceneBoundary ready={markReady}>{scene}</RussianSceneBoundary>
    ) : (
        <ChronicleSceneBoundary key={sceneAttempt} fallback={retry}>{scene}</ChronicleSceneBoundary>
    );

    return (
        <div data-phase={phase} lang={i18n.resolvedLanguage ?? i18n.language}
            className={`mv-experience fixed inset-0 z-[60] bg-slate-950 ${CUSTOM_UI_EPISODES.has(script.chapterId) ? '' : 'chronicle-experience'} ${script.chapterId === 'timur-legacy' ? 'timur-experience' : script.chapterId === 'russian-empire' ? 'russia-experience' : ''}`}>
            {(!showCanvas || !sceneReady) && (
                <div className="mv-cover" aria-hidden="true" style={{
                    backgroundImage: `linear-gradient(180deg, #111a2333, #111a23e6), url("/images/chapters/${script.chapterId}/main.png")`,
                }} />
            )}
            {world}
            {recovered && <p className="recovery" role="status">{t('common-nav:atlas.reset')}</p>}
            {lenin && visit && <LeninStory/>}
            {showCanvas && !sceneReady && supported && <EpisodeLoading id={script.chapterId} stage={2}/>}
            {loaded && <ExperienceOverlay ready={sceneReady || lenin} />}
            <div className="experience-corner">
                <Link replace to={`/chapters/${script.chapterId}`}
                    className="experience-exit px-3 py-1.5 rounded-full bg-slate-950/70 backdrop-blur border border-slate-400/25 text-slate-300 text-sm hover:bg-slate-800/80">
                    {t('page.exit', { defaultValue: '← Exit' })}
                </Link>
                {place && <button type="button" className="experience-place" onClick={() => setAway(true)}>
                    <Globe2 size={18} aria-hidden="true"/><span>{t('page.real_place')}</span>
                </button>}
            </div>
            {away && place && <Suspense fallback={null}><RealPlace id={place} onClose={() => setAway(false)}/></Suspense>}
        </div>
    );
}

export default function Experience3D() {
    const { chapterId } = useParams<{ chapterId: string }>();
    const [params]=useSearchParams();
    const previewStage=import.meta.env.DEV ? Number(params.get('loading')):0;
    const wanted = chapterId && hasExperience(chapterId) ? chapterId : null;
    const [loaded, setLoaded] = useState<ExperienceScript | null>(null);
    const [failed, setFailed] = useState<string>();
    const [attempt, setAttempt] = useState(0);
    const { t } = useTranslation('components-experience');

    // The episode is a fixed full-screen layer over the site; stop the page behind it from
    // scrolling (wheel zoom and touch drags otherwise scroll the hidden footer).
    useEffect(() => {
        const previous = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = previous;
        };
    }, []);

    useEffect(() => {
        if (!wanted) return;
        let active = true;
        Promise.all([getExperienceScript(wanted), loadExperienceTranslations(wanted)]).then(([script]) => {
            if (!active) return;
            if (script) setLoaded(script);
            else setFailed(wanted);
        }).catch(() => { if (active) setFailed(wanted); });
        return () => {
            active = false;
        };
    }, [wanted, attempt]);

    if (wanted && (previewStage===1 || previewStage===2 || previewStage===3)) {
        return <div className="mv-experience fixed inset-0 z-[60] bg-slate-950">
            <div className="mv-cover" style={{backgroundImage:'url(/images/chapters/'+wanted+'/main.png)'}}/>
            <EpisodeLoading id={wanted} stage={previewStage===1?0:previewStage===2?1:2}/>
            <Link className="experience-exit absolute left-4 top-4 z-50 min-h-11 rounded-full bg-slate-950/90 p-3 text-white"
                to={'/chapters/'+wanted}>{t('page.exit')}</Link>
        </div>;
    }
    if (wanted && failed === wanted) {
        return <div className="mv-experience fixed inset-0 z-[60] grid place-content-center gap-4 bg-slate-950 text-white">
            <button type="button" className="mv-secondary min-h-11" onClick={() => {
                setFailed(undefined);
                setAttempt(i => i + 1);
            }}>{t('page.retry_scene')}</button>
            <Link className="grid min-h-11 place-items-center" to={`/chapters/${wanted}`}>{t('page.exit')}</Link>
        </div>;
    }
    if (wanted && loaded?.chapterId !== wanted) {
        return <div className="fixed inset-0 z-[60] bg-slate-950">
            <EpisodeLoading id={wanted} stage={1}/>
            <div className="mv-cover" style={{
                backgroundImage: `linear-gradient(180deg, #111a2366, #111a23e6), url("/images/chapters/${wanted}/main.png")`,
            }} />
        </div>;
    }
    return <HistoricalExperience3D key={chapterId} script={wanted ? loaded : null} />;
}
