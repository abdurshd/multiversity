/* Full-screen cinematic 3D experience: /experience/:chapterId */
import AiExperience from '../experience/ai/AiExperience';
import { Component, Suspense, type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Canvas, useFrame } from '@react-three/fiber';
import { EffectComposer, Bloom, N8AO, SMAA, ToneMapping, Vignette, HueSaturation } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import { useExperience, useCurrentBeat } from '../experience/store';
import { getExperienceScript } from '../experience/scripts';
import { localizeScript } from '../experience/localizeScript';
import { WorldScene } from '../experience/world/WorldScene';
import { BattleView } from '../experience/battle/BattleView';
import { battleDeployment } from '../experience/battle/deployment';
import { UnionSceneBoundary } from '../experience/ui/UnionSceneBoundary';
import { UnionCamera } from '../experience/director/UnionCamera';
import { CameraDirector } from '../experience/director/CameraDirector';
import { ExperienceOverlay } from '../experience/ui/Overlay';
import '../experience/ui/timur.css';
import { RussianSceneBoundary } from '../experience/russia/RussianSceneBoundary';
import { LeninSceneBoundary } from '../experience/ui/LeninSceneBoundary';
import { CovidExperience } from '../experience/covid/CovidExperience';
import type { EnvironmentId } from '../experience/types';
import { loadExperienceTranslations } from '../i18n';
import { hasExperience } from '../experience/available';

/** Episodes that ship their own overlay layout instead of the shared chronicle HUD. */
const CUSTOM_UI_EPISODES = new Set(['russian-empire', 'lenin-revolution', 'ussr-collapse']);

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
    const battleRunKey = useExperience((s) => s.battleRunKey);
    const lastEnvRef = useRef<EnvironmentId>(opening && opening.kind !== 'ending' ? opening.environment : 'samarkand-day');
    if (beat && beat.kind !== 'ending') lastEnvRef.current = beat.environment;
    const environment = lastEnvRef.current;

    return (
        <>
            <WorldScene environment={environment} />
            {environment === 'samarkand-dusk' && (
                <directionalLight position={[49, 26, 68]} color="#b9d8ff" intensity={0.72} />
            )}
            {beat?.kind === 'battle' && <BattleView key={battleRunKey} config={beat.battle} deployment={battleDeployment(beat)} compact={quality === 'low'} />}
            {script?.chapterId === 'ussr-collapse' ? <UnionCamera /> : <CameraDirector ready={ready} />}
            {/* Game-style grade: contact shadows (AO), bloom only on fire and lights,
                filmic tone mapping, light saturation lift, edge vignette, SMAA. */}
            {quality === 'high' && <EffectComposer multisampling={0} enableNormalPass={false}>
                <N8AO halfRes aoRadius={4} distanceFalloff={1.2} intensity={1.55} quality="medium" color="#252a31" />
                <Bloom intensity={0.5} luminanceThreshold={0.9} luminanceSmoothing={0.2} mipmapBlur />
                <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
                <HueSaturation saturation={0.035} />
                <Vignette offset={0.25} darkness={0.55} />
                <SMAA />
            </EffectComposer>}
        </>
    );
}

function HistoricalExperience3D() {
    const { chapterId } = useParams<{ chapterId: string }>();
    const { t, i18n } = useTranslation('components-experience');
    const script = chapterId ? getExperienceScript(chapterId) : null;
    const loadScript = useExperience((s) => s.loadScript);
    const preset = useQualityTier();
    const [quality, setQuality] = useState(preset);
    const phase = useExperience((s) => s.phase);
    const activeScript = useExperience((s) => s.script?.chapterId);
    const [sceneReady, setSceneReady] = useState(false);
    const [sceneAttempt, setSceneAttempt] = useState(0);
    const markReady = useCallback(() => setSceneReady(true), []);
    const lowerQuality = useCallback(() => setQuality('low'), []);
    const retryScene = () => {
        setSceneReady(false);
        lowerQuality();
        setSceneAttempt((attempt) => attempt + 1);
    };

    // ?beat=<id> opens the episode straight at one scene (handy for authoring and sharing)
    const [searchParams] = useSearchParams();
    const startBeat = searchParams.get('beat');

    useEffect(() => {
        if (phase === 'loading') setSceneReady(false);
    }, [phase]);

    useEffect(() => {
        if (!script || script.chapterId === 'covid-pandemic') return;
        loadScript(localizeScript(script, t));
        if (startBeat && script.beats[startBeat]) useExperience.getState().gotoBeat(startBeat);
    }, [script, loadScript, t, i18n.language, startBeat]);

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

    if (script.chapterId === 'covid-pandemic') return <CovidExperience script={script} />;

    const loaded = activeScript === script.chapterId;
    const lenin = script.chapterId === 'lenin-revolution';
    const showCanvas = loaded && !lenin && phase !== 'loading';
    const retry = (
        <div className="mv-render-fallback">
            <button type="button" className="mv-secondary" onClick={retryScene}>{t('page.retry_scene')}</button>
        </div>
    );
    const scene = showCanvas && (
        <Canvas
            key={sceneAttempt}
            fallback={CUSTOM_UI_EPISODES.has(script.chapterId) ? undefined : retry}
            shadows={quality === 'low' ? false : 'soft'}
            dpr={quality === 'low' ? 1 : [1, 1.5]}
            camera={{ position: [170, 95, 170], fov: 50, near: 0.5, far: 1200 }}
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
    );

    const world = lenin ? <LeninSceneBoundary /> : !showCanvas ? null : script.chapterId === 'ussr-collapse' ? (
        <UnionSceneBoundary enabled>{scene}</UnionSceneBoundary>
    ) : script.chapterId === 'russian-empire' ? (
        <RussianSceneBoundary>{scene}</RussianSceneBoundary>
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
            {loaded && <ExperienceOverlay ready={sceneReady || lenin} />}
            {/* exit */}
            <Link
                to={`/chapters/${script.chapterId}`}
                className="experience-exit absolute top-4 left-4 z-50 px-3 py-1.5 rounded-full bg-slate-950/70 backdrop-blur border border-slate-400/25 text-slate-300 text-sm hover:bg-slate-800/80"
            >
                {t('page.exit', { defaultValue: '← Exit' })}
            </Link>
        </div>
    );
}

export default function Experience3D() {
    const { chapterId } = useParams<{ chapterId: string }>();
    const wanted = chapterId && hasExperience(chapterId) ? chapterId : null;
    const [loaded, setLoaded] = useState<string | null>(null);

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
        loadExperienceTranslations(wanted).finally(() => {
            if (active) setLoaded(wanted);
        });
        return () => {
            active = false;
        };
    }, [wanted]);

    if (wanted && loaded !== wanted) {
        return <div className="fixed inset-0 z-[60] bg-slate-950" aria-busy="true">
            <div className="mv-cover" style={{
                backgroundImage: `linear-gradient(180deg, #111a2366, #111a23e6), url("/images/chapters/${wanted}/main.png")`,
            }} />
        </div>;
    }
    return chapterId === 'ai-revolution' ? <AiExperience /> : <HistoricalExperience3D key={chapterId} />;
}
