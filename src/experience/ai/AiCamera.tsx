import { useEffect, useMemo, useRef } from "react";
import { OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import type { OrbitControls as Controls } from "three-stdlib";
import * as THREE from "three";
import { useCurrentBeat, useExperience } from "../store";
import type { Vec3 } from "../types";
import { useAiView } from "./state";

const establishing = {
  position: [6, 11, 25],
  target: [-2, 2.4, -3],
} satisfies { position: Vec3; target: Vec3 };
const endings: Record<string, { position: Vec3; target: Vec3 }> = {
  staged: { position: [6, 4.5, 10], target: [0, 1.8, -2.5] },
  hold: { position: [-3, 5.5, 11], target: [0, 1.6, -5] },
  exposure: { position: [7.5, 4.8, 8], target: [6, 2.2, 1] },
  closed: { position: [-6, 3.4, 8], target: [0, 1.6, -3] },
  repair: { position: [1, 6, 13], target: [0, 1.2, -3] },
};

export function AiCamera({
  reducedMotion,
  preview,
}: {
  reducedMotion: boolean;
  preview?: string;
}) {
  const { camera, size } = useThree();
  const controls = useRef<Controls>(null);
  const beat = useCurrentBeat();
  const phase = useExperience((s) => s.phase);
  const active = useExperience((s) => s.activeHotspotId);
  const ending = useExperience((s) => s.ending?.id);
  const command = useAiView((s) => s.command);
  const revision = useAiView((s) => s.revision);
  const consumedRevision = useRef(revision);
  const time = useRef(0);
  const framed = useRef(false);
  const destination = useRef(new THREE.Vector3());
  const target = useRef(new THREE.Vector3());
  const moving = useRef(true);
  const shot =
    beat?.kind === "cinematic" && phase === "cinematic" ? beat.shots[0] : null;
  const curves = useMemo(
    () =>
      shot && {
        position: new THREE.CatmullRomCurve3(
          shot.path.map((p) => new THREE.Vector3(...p)),
        ),
        look: new THREE.CatmullRomCurve3(
          (shot.lookPath.length > 1
            ? shot.lookPath
            : [shot.lookPath[0], shot.lookPath[0]]
          ).map((p) => new THREE.Vector3(...p)),
        ),
      },
    [shot],
  );

  useEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;
    const mobile = size.width < 768 && size.height > 500;
    camera.fov = mobile
      ? beat?.kind === "explore" && !active
        ? 77
        : 54
      : (shot?.fov ?? 42);
    camera.setViewOffset(
      size.width,
      size.height,
      mobile ? 0 : size.width * (phase === "loading" ? 0.04 : 0.175),
      mobile ? size.height * (phase === "choice" ? 0.27 : 0.24) : 0,
      size.width,
      size.height,
    );
  }, [active, beat?.kind, camera, phase, shot, size]);

  useEffect(() => {
    let framing = establishing;
    if (phase === "ending" && ending) framing = endings[ending] ?? establishing;
    else if (beat?.kind === "choice" || beat?.kind === "explore")
      framing = beat.camera;
    const station =
      beat?.kind === "explore"
        ? beat.hotspots.find((h) => h.id === active)
        : null;
    destination.current.set(...(shot?.path[0] ?? framing.position));
    target.current.set(...(shot?.lookPath[0] ?? framing.target));
    if (station) {
      target.current.set(...station.position);
      target.current.y -= 0.6;
      destination.current
        .copy(target.current)
        .add(new THREE.Vector3(2.25, 2.6, 6.5));
    } else if (preview && beat?.kind === "choice") {
      destination.current.x += [
        "hold",
        "isolate",
        "internal",
        "systems",
      ].includes(preview)
        ? -1.4
        : 1.5;
      destination.current.z -= 1.6;
    }
    time.current = 0;
    moving.current = true;
  }, [active, beat, ending, phase, preview, shot]);

  useEffect(() => {
    if (revision === consumedRevision.current) return;
    consumedRevision.current = revision;
    if (beat?.kind !== "explore" || !controls.current) return;
    if (command === "home") {
      useExperience.getState().openHotspot(null);
      destination.current.set(...beat.camera.position);
      target.current.set(...beat.camera.target);
    } else {
      target.current.copy(controls.current.target);
      destination.current.copy(camera.position).sub(target.current);
      destination.current.setLength(
        THREE.MathUtils.clamp(
          destination.current.length() * (command === "in" ? 0.8 : 1.25),
          5.5,
          48,
        ),
      );
      destination.current.add(target.current);
    }
    moving.current = true;
  }, [revision, command, camera, beat]);

  useFrame((_, delta) => {
    if (!controls.current) return;
    const orbitTarget = controls.current.target;
    if (shot && curves && !reducedMotion) {
      time.current = Math.min(
        shot.duration,
        time.current + Math.min(delta, 0.1),
      );
      const u = time.current / shot.duration;
      const smooth = u * u * (3 - 2 * u);
      curves.position.getPoint(smooth, destination.current);
      curves.look.getPoint(smooth, target.current);
      moving.current = true;
    }
    if (!moving.current) return;
    const snap = reducedMotion || !framed.current;
    const factor = snap ? 1 : 1 - Math.exp(-6 * Math.min(delta, 0.1));
    camera.position.lerp(destination.current, factor);
    orbitTarget.lerp(target.current, factor);
    controls.current.update();
    framed.current = true;
    if (
      camera.position.distanceToSquared(destination.current) < 0.001 &&
      orbitTarget.distanceToSquared(target.current) < 0.001
    )
      moving.current = false;
  });
  return (
    <OrbitControls
      ref={controls}
      enabled={phase === "explore" && !active}
      enablePan={false}
      enableDamping={!reducedMotion}
      minDistance={5.5}
      maxDistance={48}
      minPolarAngle={0.22}
      maxPolarAngle={Math.PI * 0.49}
      touches={{ ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN }}
    />
  );
}
