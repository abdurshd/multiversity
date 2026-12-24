import { Component, useEffect, useRef, useState, type ComponentType, type PropsWithChildren } from 'react';
import { ArrivalWitness } from '../story/WitnessStreet';
import { Canvas, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useExperience } from '../store';
import { LeninWorld } from '../world/petrograd';
import { LeninStory } from './LeninCouncil';
import { leninRendererTier } from './leninWebGL';
import './lenin.css';

export function LeninRendererFallback() {
    return <div className="lenin-render-fallback" aria-hidden="true" />;
}

class LeninRenderBoundary extends Component<PropsWithChildren, { failed: boolean }> {
    state = { failed: false };
    static getDerivedStateFromError() { return { failed: true }; }
    render() { return this.state.failed ? <LeninRendererFallback /> : this.props.children; }
}

function SoftwareFrameClock() {
    const invalidate = useThree((state) => state.invalidate);
    useEffect(() => {
        const timer = window.setInterval(invalidate, 42);
        return () => window.clearInterval(timer);
    }, [invalidate]);
    return null;
}

function LeninRenderer() {
    const [tier] = useState(leninRendererTier);
    const software = tier === 'software';
    const [lost, setLost] = useState(false);
    const canvasHost = useRef<HTMLDivElement>(null);
    const [animate, setAnimate] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    useEffect(() => {
        const setting = window.matchMedia('(prefers-reduced-motion: reduce)');
        const changed = () => setAnimate(!setting.matches);
        setting.addEventListener('change', changed);
        return () => setting.removeEventListener('change', changed);
    }, []);
    useEffect(() => {
        const element = canvasHost.current;
        if (!element) return;
        const handleLost = (event: Event) => {
            event.preventDefault();
            setLost(true);
        };
        const handleRestored = () => setLost(false);
        element.addEventListener('webglcontextlost', handleLost, true);
        element.addEventListener('webglcontextrestored', handleRestored, true);
        return () => {
            element.removeEventListener('webglcontextlost', handleLost, true);
            element.removeEventListener('webglcontextrestored', handleRestored, true);
        };
    }, []);
    if (tier === 'unavailable') return <LeninRendererFallback />;

    return <>
        <div className="lenin-canvas" ref={canvasHost}>
            <Canvas shadows={software ? false : 'basic'} dpr={software ? .78 : [1, 1.25]}
                camera={{ position: [7, 6, 24], fov: 46, near: .11, far: 4200 }}
                frameloop={animate && !software ? 'always' : 'demand'}
                gl={{ antialias: !software, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.12 }}>
                {software && animate && <SoftwareFrameClock />}
                <ArrivalWitness/><LeninWorld animate={animate} shadows={!software} />
            </Canvas>
        </div>
        {lost && <LeninRendererFallback />}
    </>;
}

/** The route supplies its shared canvas here. This episode owns its framing and
 * renders a lighter canvas while keeping all story controls outside the renderer. */
export const LeninSceneBoundary: ComponentType<PropsWithChildren> = function LeninSceneBoundary() {
    const loaded = useExperience((s) => s.script?.chapterId === 'lenin-revolution');
    if (!loaded) return null;
    return <>
        <LeninRenderBoundary><LeninRenderer /></LeninRenderBoundary>
        <LeninStory />
    </>;
};
