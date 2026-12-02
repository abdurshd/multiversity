import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useTranslation } from "react-i18next";
import * as THREE from "three";
import { useCurrentBeat, useExperience } from "../store";
import type { Beat, Vec3 } from "../types";
import { AiDisplay, type ScreenContent } from "./AiDisplay";
import { getRecoveryProgress, reviewAiStation } from "./state";

type Block = { p: Vec3; s: Vec3 };
const cream = "#c5bba5";
const slate = "#283c49";
const dark = "#142531";
const pine = "#956746";
const teal = "#6de5c9";
const cyan = "#70d9ed";
const amber = "#ffc483";
const crimson = "#ff7773";
const blue = "#88bcff";
const muted = "#526979";
const beam = "#d8e9e9";
const aisleColors: Record<string, string> = {
  [blue]: "#284b72",
  [crimson]: "#6d3e44",
  [amber]: "#625246",
  [cyan]: "#2a5364",
  [teal]: "#244d52",
};

function Box({
  p,
  s,
  color = cream,
  glow,
  metal = 0.08,
  shadow = false,
}: Block & {
  color?: string;
  glow?: boolean;
  metal?: number;
  shadow?: boolean;
}) {
  return (
    <mesh position={p} castShadow={shadow} receiveShadow>
      <boxGeometry args={s} />
      <meshStandardMaterial
        color={color}
        roughness={metal > 0.25 ? 0.45 : 0.76}
        metalness={metal}
        emissive={glow ? color : "#000"}
        emissiveIntensity={glow ? 0.85 : 0}
      />
    </mesh>
  );
}

function Blocks({
  blocks,
  color,
  glow = false,
  shadow = false,
  surface,
}: {
  blocks: Block[];
  color: string;
  glow?: boolean;
  shadow?: boolean;
  surface?: THREE.Texture;
}) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    if (!mesh.current) return;
    const dummy = new THREE.Object3D();
    blocks.forEach(({ p, s }, i) => {
      dummy.position.set(...p);
      dummy.scale.set(...s);
      dummy.updateMatrix();
      mesh.current?.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
    mesh.current.computeBoundingSphere();
  }, [blocks]);
  return (
    <instancedMesh
      ref={mesh}
      args={[undefined, undefined, blocks.length]}
      castShadow={shadow}
      receiveShadow
    >
      <boxGeometry />
      <meshStandardMaterial
        color={color}
        roughness={0.71}
        metalness={0.18}
        emissive={glow ? color : "#000"}
        emissiveIntensity={glow ? 0.75 : 0}
        bumpMap={surface}
        bumpScale={0.09}
      />
    </instancedMesh>
  );
}

type Character = "mina" | "jon" | "worker" | "resident";
const people = {
  mina: { coat: "#356267", shirt: "#dae0d3", skin: "#d4a383", hair: "#221c22" },
  jon: { coat: "#4f6491", shirt: "#b9cddd", skin: "#8f5a3e", hair: "#201b24" },
  worker: {
    coat: "#b17046",
    shirt: "#edcaaa",
    skin: "#b77e66",
    hair: "#40333c",
  },
  resident: {
    coat: "#75586f",
    shirt: "#d1b4c6",
    skin: "#d4a989",
    hair: "#4a3436",
  },
};

function Person({
  at,
  role,
  facing = 0,
  seated = false,
  animate = false,
  reduced,
}: {
  at: Vec3;
  role: Character;
  facing?: number;
  seated?: boolean;
  animate?: boolean;
  reduced: boolean;
}) {
  const { coat, shirt, skin, hair } = people[role];
  const arm = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!head.current || !arm.current) return;
    const t = reduced ? 0 : clock.elapsedTime;
    head.current.rotation.y = Math.sin(t * 0.85 + at[0]) * 0.14;
    head.current.rotation.x = Math.sin(t * 1.15) * 0.04 + (seated ? 0.12 : 0);
    const gesture = animate ? (0.5 + 0.5 * Math.sin(t * 1.6)) ** 3 : 0;
    arm.current.rotation.x = seated
      ? -0.88 - gesture * 0.18
      : -0.19 - gesture * 0.75;
    arm.current.rotation.z = seated ? 0.15 : -0.18 - gesture * 0.64;
  });
  const waist = seated ? 0.51 : 0.91;
  return (
    <group position={at} rotation-y={facing}>
      {[-0.14, 0.14].map((x) => (
        <group key={x}>
          <mesh
            position={[x, seated ? 0.53 : 0.6, seated ? 0.22 : 0]}
            rotation-x={seated ? Math.PI / 2.15 : 0}
          >
            <capsuleGeometry args={[0.105, 0.36, 4, 8]} />
            <meshStandardMaterial color={dark} />
          </mesh>
          <mesh position={[x, 0.25, seated ? 0.44 : 0.045]}>
            <capsuleGeometry args={[0.085, 0.35, 4, 8]} />
            <meshStandardMaterial color={slate} />
          </mesh>
          <Box
            p={[x, 0.075, seated ? 0.49 : 0.09]}
            s={[0.2, 0.13, 0.34]}
            color="#253035"
          />
        </group>
      ))}
      <group position-y={waist}>
        <mesh position-y={0.31} scale={[1, 1, 0.67]} castShadow>
          <capsuleGeometry args={[0.31, 0.29, 4, 12]} />
          <meshStandardMaterial color={coat} roughness={1} />
        </mesh>
        <Box p={[0.01, 0.44, 0.195]} s={[0.11, 0.4, 0.035]} color={shirt} />
        <Box
          p={[-0.15, 0.47, 0.19]}
          s={[0.1, 0.1, 0.028]}
          color={role === "resident" ? "#e6ae81" : "#a6ebdd"}
        />
        <mesh position={[0, 0.67, 0]}>
          <cylinderGeometry args={[0.095, 0.11, 0.18, 12]} />
          <meshStandardMaterial color={skin} />
        </mesh>
        <group position={[0, 0.86, 0.02]} ref={head}>
          <mesh scale={[0.87, 1.09, 0.87]}>
            <sphereGeometry args={[0.23, 16, 12]} />
            <meshStandardMaterial color={skin} roughness={0.82} />
          </mesh>
          <mesh
            position={[0, 0.08, -0.049]}
            scale={[0.91, role === "jon" ? 0.55 : 0.82, 0.91]}
          >
            <sphereGeometry args={[0.244, 16, 10]} />
            <meshStandardMaterial color={hair} roughness={0.9} />
          </mesh>
          {role === "mina" && (
            <mesh position={[0, -0.1, -0.17]} scale={[1, 1.45, 1]}>
              <sphereGeometry args={[0.146, 10, 8]} />
              <meshStandardMaterial color={hair} />
            </mesh>
          )}
          {[-0.081, 0.081].map((x) => (
            <group key={x}>
              <Box
                p={[x, 0.025, 0.191]}
                s={[0.048, 0.021, 0.016]}
                color={hair}
              />
              {role === "worker" && (
                <Box
                  p={[x, 0.064, 0.19]}
                  s={[0.097, 0.017, 0.022]}
                  color={dark}
                />
              )}
            </group>
          ))}
          <Box
            p={[0, -0.077, 0.188]}
            s={[0.063, 0.012, 0.012]}
            color="#754941"
          />
        </group>
        {[-1, 1].map((side) => (
          <group
            key={side}
            position={[side * 0.28, 0.51, 0]}
            ref={side === (seated ? 1 : -1) ? arm : undefined}
            rotation={[seated ? -0.95 : 0.09, 0, side * 0.24]}
          >
            <mesh position={[side * 0.04, -0.22, 0]}>
              <capsuleGeometry args={[0.094, 0.36, 4, 8]} />
              <meshStandardMaterial color={coat} />
            </mesh>
            <mesh
              position={[side * 0.04, -0.47, 0.02]}
              scale={[0.8, 1.06, 0.84]}
            >
              <sphereGeometry args={[0.085, 10, 8]} />
              <meshStandardMaterial color={skin} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

function Plant({
  at,
  tall = false,
  scale = 1,
  reduced,
}: {
  at: Vec3;
  tall?: boolean;
  scale?: number;
  reduced: boolean;
}) {
  const crown = useRef<THREE.Group>(null);
  const clusters = tall
    ? [
        [0, 0.55, 0, 0.91],
        [-0.62, 0.15, 0.15, 0.68],
        [0.51, 0.25, -0.28, 0.76],
        [0, 0.09, 0.52, 0.63],
        [-0.18, 0.96, 0.03, 0.61],
      ]
    : [
        [-0.36, 0, 0, 0.47],
        [0.35, 0.09, -0.04, 0.49],
        [0.05, 0.19, -0.35, 0.48],
        [0.03, 0.04, 0.33, 0.43],
      ];
  useFrame(({ clock }) => {
    if (crown.current)
      crown.current.rotation.z = reduced
        ? 0
        : Math.sin(clock.elapsedTime * 0.86 + at[0]) * 0.035;
  });
  return (
    <group position={at} scale={scale}>
      <mesh position-y={0.29}>
        <cylinderGeometry
          args={[tall ? 0.67 : 0.76, tall ? 0.51 : 0.68, 0.57, 12]}
        />
        <meshStandardMaterial
          color={tall ? "#9d9a86" : "#b2805a"}
          roughness={0.88}
        />
      </mesh>
      <mesh position-y={0.579}>
        <cylinderGeometry
          args={[tall ? 0.65 : 0.73, tall ? 0.65 : 0.73, 0.02, 12]}
        />
        <meshStandardMaterial color="#4d3b2e" />
      </mesh>
      {tall && (
        <mesh position-y={1.57} rotation-z={0.06} castShadow>
          <cylinderGeometry args={[0.054, 0.11, 2.08, 8]} />
          <meshStandardMaterial color="#71533a" />
        </mesh>
      )}
      <group position-y={tall ? 2.66 : 0.98} ref={crown}>
        {clusters.map(([x, y, z, size], i) => (
          <mesh
            key={i}
            position={[x, y, z]}
            scale={[1.13, tall ? 0.93 : 0.72, 0.94]}
            castShadow
          >
            <icosahedronGeometry args={[size, tall ? 2 : 1]} />
            <meshStandardMaterial
              color={["#557954", "#3d654f", "#698658", "#547c65", "#80905a"][i]}
              roughness={1}
              flatShading
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function Chair({
  at,
  fabric = "#496675",
  rotation = 0,
}: {
  at: Vec3;
  fabric?: string;
  rotation?: number;
}) {
  return (
    <group position={at} rotation-y={rotation}>
      <Box p={[0, 0.51, 0]} s={[0.62, 0.13, 0.59]} color={fabric} />
      <Box p={[0, 0.83, 0.28]} s={[0.58, 0.55, 0.095]} color={fabric} />
      <Box p={[0, 0.25, 0]} s={[0.09, 0.42, 0.09]} color={dark} />
      <Box p={[0, 0.08, 0]} s={[0.65, 0.06, 0.1]} color={dark} />
      <Box p={[0, 0.08, 0]} s={[0.1, 0.06, 0.65]} color={dark} />
    </group>
  );
}

const formLines = [0.02, 0.13, 0.25].map((z) => ({
  p: [0, 0.03, z] as Vec3,
  s: [0.45, 0.005, 0.025] as Vec3,
}));
function Form({ at, rotation }: { at: Vec3; rotation: number }) {
  return (
    <group position={at} rotation-y={rotation}>
      <Box p={[0, 0, 0]} s={[0.65, 0.033, 0.84]} color="#e1e2cf" />
      <Box p={[-0.045, 0.024, -0.23]} s={[0.42, 0.01, 0.11]} color="#477664" />
      <Blocks blocks={formLines} color="#81968e" />
    </group>
  );
}

const keycaps = Array.from({ length: 27 }, (_, i): Block => ({
  p: [((i % 9) - 4) * 0.101, 1.155, 0.19 + Math.floor(i / 9) * 0.083],
  s: [0.086, 0.017, 0.06],
}));

function Desk({
  at,
  kind,
  screen,
  secondary,
  rotation = 0,
  chair = true,
}: {
  at: Vec3;
  kind: "lab" | "forum" | "operations" | "review";
  screen?: ScreenContent;
  secondary?: ScreenContent;
  rotation?: number;
  chair?: boolean;
}) {
  const operations = kind === "operations";
  const work = operations || kind === "lab";
  const width = operations ? 3.8 : kind === "review" ? 4.7 : 3.3;
  return (
    <group position={at} rotation-y={rotation}>
      <Box
        p={[0, 1.01, 0]}
        s={[width, 0.16, work ? 1.48 : 1.78]}
        color={operations ? "#465e6b" : pine}
        shadow
      />
      <Box
        p={[0, 0.94, 0.75]}
        s={[width - 0.04, 0.06, 0.04]}
        color={operations ? "#91a6b1" : "#b98a62"}
      />
      {[-1, 1].map((side) => (
        <group key={side} position-x={side * (width / 2 - 0.28)}>
          <Box
            p={[0, 0.48, 0]}
            s={[operations ? 0.34 : 0.11, 0.95, work ? 1.04 : 0.82]}
            color={slate}
          />
          <Box p={[0, 0.056, 0]} s={[0.34, 0.075, 1.32]} color={dark} />
        </group>
      ))}
      {operations && (
        <Box p={[0, 0.63, -0.49]} s={[width - 0.5, 0.58, 0.25]} color={dark} />
      )}
      {screen && (
        <group position-x={secondary ? -0.91 : 0}>
          <Box p={[0, 1.22, -0.22]} s={[0.16, 0.32, 0.16]} color={dark} />
          <Box
            p={[0, 1.68, -0.28]}
            s={[secondary ? 1.75 : 2.05, 1.03, 0.13]}
            color={dark}
          />
          <AiDisplay
            at={[0, 1.69, -0.205]}
            width={secondary ? 1.65 : 1.95}
            height={0.92}
            content={screen}
          />
        </group>
      )}
      {secondary && (
        <group position-x={0.91}>
          <Box p={[0, 1.22, -0.22]} s={[0.16, 0.32, 0.16]} color={dark} />
          <Box p={[0, 1.68, -0.28]} s={[1.75, 1.03, 0.13]} color={dark} />
          <AiDisplay
            at={[0, 1.69, -0.205]}
            width={1.65}
            height={0.92}
            content={secondary}
          />
        </group>
      )}
      {screen && (
        <>
          <Box p={[0, 1.118, 0.273]} s={[1.04, 0.05, 0.33]} color={dark} />
          <Blocks blocks={keycaps} color="#657d84" />
          <Box p={[0.68, 1.12, 0.31]} s={[0.15, 0.07, 0.22]} color={dark} />
        </>
      )}
      {!work && (
        <>
          <Form at={[-0.63, 1.12, 0.13]} rotation={-0.2} />
          <Form at={[0.41, 1.12, -0.07]} rotation={0.12} />
        </>
      )}
      {chair && <Chair at={[0, 0, 1.13]} />}
    </group>
  );
}

const campusSlats = Array.from({ length: 45 }, (_, i): Block => ({
  p: [-16 + i * 0.76, 3, -8.65],
  s: [0.16, 5.75, 0.33],
})).filter(({ p: [x] }) => x < -11 || x > -3);
const solar = Array.from({ length: 14 }, (_, i): Block => ({
  p: [-11.8 + (i % 7) * 3.96, 6.35, -7.3 + Math.floor(i / 7) * 2.1],
  s: [3.78, 0.07, 1.94],
}));
const pavers = Array.from({ length: 165 }, (_, i): Block => ({
  p: [-16.7 + (i % 15) * 2.43, 0.024, -9.5 + Math.floor(i / 15) * 2.93],
  s: [2.385, 0.12, 2.865],
}));
const skyline = Array.from({ length: 23 }, (_, i): Block => ({
  p: [-55 + i * 5.2, 3 + (i % 5) * 1.15, -34 - (i % 3) * 7],
  s: [3 + (i % 5), 7 + (i % 5) * 2.3, 7],
}));

function Basin({ reduced }: { reduced: boolean }) {
  const ripples = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ripples.current)
      ripples.current.position.z = reduced
        ? 0
        : Math.sin(clock.elapsedTime * 0.66) * 0.18;
  });
  return (
    <group position={[-1, 0, 1.3]}>
      <Box p={[0, 0.18, 0]} s={[8.7, 0.35, 1.64]} color="#657b73" />
      <Box
        p={[0, 0.35, 0]}
        s={[8.3, 0.05, 1.27]}
        color="#3b8b92"
        metal={0.58}
      />
      <Blocks
        blocks={[-0.72, 0.72].map((z) => ({
          p: [0, 0.41, z],
          s: [8.7, 0.16, 0.18],
        }))}
        color="#98a99a"
      />
      <Blocks
        blocks={[-4.27, 4.27].map((x) => ({
          p: [x, 0.41, 0],
          s: [0.16, 0.16, 1.3],
        }))}
        color="#98a99a"
      />
      <group ref={ripples}>
        <Blocks
          blocks={Array.from({ length: 7 }, (_, i) => ({
            p: [-3.5 + i * 1.09, 0.379, ((i % 3) - 1) * 0.26],
            s: [0.55 + (i % 3) * 0.28, 0.009, 0.02],
          }))}
          color="#a0ddd7"
        />
      </group>
    </group>
  );
}

function Campus({ reduced, lab }: { reduced: boolean; lab: ScreenContent }) {
  const [surface] = useState(() => {
    const pixels = new Uint8Array(64 * 64);
    let seed = 47;
    for (let i = 0; i < pixels.length; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      pixels[i] = 105 + (seed >>> 27);
    }
    const map = new THREE.DataTexture(pixels, 64, 64, THREE.RedFormat);
    map.minFilter = THREE.LinearMipmapLinearFilter;
    map.magFilter = THREE.LinearFilter;
    map.generateMipmaps = true;
    map.needsUpdate = true;
    return map;
  });
  useEffect(() => () => surface.dispose(), [surface]);
  return (
    <group>
      <Box p={[0, -0.7, 0]} s={[58, 1.15, 43]} color="#728b7e" />
      <Box p={[0, -0.23, 11]} s={[30, 0.24, 46]} color="#6b7b72" />
      <Blocks blocks={skyline} color="#839b9f" />
      <Blocks
        blocks={pavers.filter((_, i) => i % 7 !== 2)}
        color="#9d9e8b"
        surface={surface}
      />
      <Blocks
        blocks={pavers.filter((_, i) => i % 7 === 2)}
        color="#a9aa95"
        surface={surface}
      />
      <Box p={[0, 3, -9]} s={[34, 6, 0.42]} color="#374f5b" />
      <Blocks blocks={campusSlats} color={pine} shadow />
      <Box
        p={[-7.4, 2.67, -8.71]}
        s={[6.3, 5.15, 0.17]}
        color="#5b7f8d"
        metal={0.24}
      />
      <Box
        p={[-7.4, 3.76, -8.61]}
        s={[6.23, 2.9, 0.028]}
        color="#7b9ba2"
        metal={0.2}
      />
      <Box p={[-7.4, 2.32, -8.57]} s={[6.3, 0.075, 0.08]} color="#aab1a5" />
      <Box p={[-7.4, 1.08, -8.59]} s={[6.22, 0.26, 0.055]} color="#75969a" />
      <Blocks
        blocks={[-10.4, -8.9, -7.4, -5.9, -4.4].map((x) => ({
          p: [x, 2.7, -8.57],
          s: [0.074, 5, 0.075],
        }))}
        color="#b1b6ab"
      />
      <Box p={[0, 6.12, -5.8]} s={[34.6, 0.36, 8]} color="#b9b5a2" shadow />
      <Box p={[0, 5.91, -1.82]} s={[34.7, 0.28, 0.17]} color="#665a4d" />
      <Blocks blocks={solar} color="#304d63" />
      <Blocks
        blocks={[-15.5, -5.1, 5.1, 15.5].map((x) => ({
          p: [x, 3, -2.9],
          s: [0.26, 5.9, 0.26],
        }))}
        color="#ded2bc"
        shadow
      />
      <Blocks
        blocks={[-15.5, -5.1, 5.1, 15.5].flatMap((x) =>
          [0.3, 5.67].map((y) => ({
            p: [x, y, -2.9],
            s: [0.42, 0.22, 0.42],
          })),
        )}
        color="#73858a"
      />
      <Blocks
        blocks={[-8, 8].map((x) => ({
          p: [x, 0.105, -3],
          s: [5.4, 0.16, 4.7],
        }))}
        color="#c0b9a5"
      />
      <Blocks
        blocks={[-8, 8].map((x) => ({
          p: [x, 0.198, -0.85],
          s: [5.15, 0.019, 0.072],
        }))}
        color="#567c75"
      />
      <Desk at={[-8, 0.19, -3]} kind="lab" screen={lab} />
      <Person
        at={[-6.25, 0.19, -3.2]}
        role="mina"
        facing={-0.45}
        animate
        reduced={reduced}
      />
      <Desk at={[8, 0.19, -3]} kind="forum" />
      <Person
        at={[6.18, 0.19, -3.3]}
        role="worker"
        facing={0.6}
        animate
        reduced={reduced}
      />
      <Desk at={[0, 0.075, 6]} kind="forum" chair={false} />
      <Person
        at={[1.9, 0.075, 5.6]}
        role="resident"
        facing={-0.4}
        animate
        reduced={reduced}
      />
      <Basin reduced={reduced} />
      {[-14.5, 14.5].flatMap((x) =>
        [-6.6, 1.4, 10.1].map((z, i) => (
          <Plant
            key={`${x}:${z}`}
            at={[x, 0.1, z]}
            scale={0.92 + i * 0.14}
            tall
            reduced={reduced}
          />
        )),
      )}
      {[-8, 8].map((x) => (
        <group key={x} position={[x, 0, 8.6]}>
          <Blocks
            blocks={[-1.63, 1.63].map((leg) => ({
              p: [leg, 0.32, 0],
              s: [0.42, 0.56, 0.82],
            }))}
            color="#647780"
          />
          <Blocks
            blocks={[-0.35, 0, 0.35].map((z) => ({
              p: [0, 0.64, z],
              s: [4.3, 0.14, 0.28],
            }))}
            color={pine}
            shadow
          />
        </group>
      ))}
    </group>
  );
}

const controlFloor = Array.from({ length: 13 }, (_, i): Block => ({
  p: [-13 + i * 2.1, 0.011, 0],
  s: [0.027, 0.02, 24],
}));
const acoustic = Array.from({ length: 21 }, (_, i): Block => ({
  p: [-12.8 + i * 1.22, 3.2, -8.67],
  s: [0.28, 6.4, 0.15],
}));

function Door({ at, accent }: { at: Vec3; accent: string }) {
  return (
    <group position={at}>
      <Box p={[0, 2.15, 0]} s={[2.26, 4.35, 0.21]} color={dark} />
      <Box
        p={[0, 2.11, 0.13]}
        s={[1.94, 4.04, 0.12]}
        color="#3c5a68"
        metal={0.48}
      />
      <Box p={[0, 2.84, 0.21]} s={[0.58, 0.99, 0.045]} color="#192c37" />
      <Box
        p={[0.62, 1.2, 0.23]}
        s={[0.12, 0.48, 0.105]}
        color="#a1aeb0"
        metal={0.55}
      />
      <Box p={[0, 4.14, 0.22]} s={[1.53, 0.11, 0.04]} color={accent} glow />
      <Box p={[1.27, 1.42, 0.05]} s={[0.18, 0.3, 0.1]} color={slate} />
      <Box p={[1.27, 1.5, 0.11]} s={[0.07, 0.05, 0.018]} color={accent} glow />
    </group>
  );
}

function ControlRoom({
  board,
  secondary,
  review,
  closed,
  open,
  reduced,
}: {
  board: ScreenContent;
  secondary: ScreenContent;
  review: boolean;
  closed: boolean;
  open: boolean;
  reduced: boolean;
}) {
  return (
    <>
      <Box p={[0, -0.25, 0]} s={[29, 0.5, 25]} color="#5e6970" />
      <Blocks blocks={controlFloor} color="#415465" />
      <Box p={[0, 3.5, -9]} s={[29, 7, 0.4]} color="#2c414d" />
      <Blocks blocks={acoustic} color="#293a42" />
      <Box p={[-14.25, 2.8, -0.3]} s={[0.28, 5.6, 17.2]} color="#485d69" />
      <Box p={[14.25, 2.8, -3.4]} s={[0.28, 5.6, 11]} color="#405461" />
      <Door at={[-10.7, 0, -8.53]} accent={closed ? blue : teal} />
      <Box p={[0, 0.26, -8.6]} s={[28.8, 0.5, 0.24]} color={dark} />
      <Box p={[0, 6.23, -8.61]} s={[25.5, 0.32, 0.47]} color={dark} />
      <Box
        p={[0, 6.08, -8.34]}
        s={[25.2, 0.09, 0.08]}
        color={closed ? blue : amber}
        glow
      />
      <pointLight
        color={closed ? blue : "#f1b982"}
        intensity={42}
        distance={16}
        position={[0, 5.8, -7.5]}
      />
      {[
        { x: 0, display: board },
        { x: 7.5, display: secondary },
      ].map(({ x, display }) => (
        <group key={x} position-x={x}>
          <Box p={[0, 3.5, -8.49]} s={[6.96, 3.93, 0.24]} color={dark} />
          <AiDisplay
            at={[0, 3.5, -8.35]}
            width={6.67}
            height={3.74}
            content={display}
          />
        </group>
      ))}
      <Blocks
        blocks={[
          { p: [-5, 0.03, 3], s: [0.065, 0.025, 10] },
          { p: [-3.7, 0.03, -2], s: [2.66, 0.025, 0.065] },
        ]}
        color={board.accent}
        glow
      />
      <Desk
        at={[-5.7, 0, -4]}
        kind="operations"
        screen={board}
        rotation={0.14}
      />
      {review ? (
        <>
          <Desk at={[0, 0, -2.8]} kind="review" chair={false} />
          <Chair at={[-1.25, 0, -1.51]} />
          <Chair at={[1.25, 0, -1.51]} />
          <Chair at={[0, 0, -4.01]} rotation={Math.PI} />
          <Person
            at={[0, 0, -4.01]}
            role="mina"
            seated
            animate
            facing={0.05}
            reduced={reduced}
          />
          {open && (
            <>
              <Person
                at={[-1.25, 0, -1.51]}
                role="worker"
                seated
                facing={2.85}
                animate
                reduced={reduced}
              />
              <Person
                at={[1.25, 0, -1.51]}
                role="resident"
                seated
                facing={3.55}
                reduced={reduced}
              />
            </>
          )}
          {closed && (
            <Person
              at={[-1.25, 0, -1.51]}
              role="jon"
              seated
              facing={2.85}
              reduced={reduced}
            />
          )}
        </>
      ) : (
        <>
          <Desk at={[1.5, 0, -2.4]} kind="operations" screen={secondary} />
          <Person
            at={[1.5, 0, -1.27]}
            role="mina"
            seated
            facing={Math.PI}
            reduced={reduced}
          />
          <Person
            at={[-3.0, 0, -4.1]}
            role="jon"
            facing={0.5}
            animate
            reduced={reduced}
          />
        </>
      )}
      <Plant at={[-10.2, 0, -5.3]} tall reduced={reduced} />
      <Plant at={[5.35, 0, -3.7]} reduced={reduced} />
    </>
  );
}

const racks = [-10.8, -3.2, 3.2, 10.8].flatMap((x) =>
  [-7.55, -4.05, -0.55]
    .filter((z) => z !== -0.55 || Math.abs(x) > 5)
    .map((z) => ({ x, z })),
);
const rackBodies = racks.map(({ x, z }): Block => ({
  p: [x, 2.03, z],
  s: [1.73, 4.05, 1.73],
}));
const rackPosts = racks.flatMap(({ x, z }) =>
  [-0.79, 0.79].map((dx) => ({
    p: [x + dx, 2.05, z + 0.89] as Vec3,
    s: [0.085, 3.85, 0.08] as Vec3,
  })),
);
const rackBlades = racks.flatMap(({ x, z }) =>
  Array.from({ length: 9 }, (_, i): Block => ({
    p: [x, 0.47 + i * 0.385, z + 0.878],
    s: [1.46, 0.26, 0.105],
  })),
);
const rackGrilles = rackBlades.map(({ p: [x, y, z] }): Block => ({
  p: [x - 0.12, y, z + 0.061],
  s: [1.07, 0.047, 0.04],
}));
const diodes = rackBlades.map(({ p: [x, y, z] }): Block => ({
  p: [x + 0.58, y, z + 0.063],
  s: [0.093, 0.071, 0.039],
}));
const serverSeams = Array.from({ length: 28 }, (_, i): Block =>
  i < 15
    ? { p: [-14 + i * 2, 0.01, 0], s: [0.032, 0.027, 24] }
    : { p: [0, 0.01, (i - 21) * 1.8], s: [28, 0.027, 0.036] },
);
const lanes = Array.from({ length: 11 }, (_, i): Block => ({
  p: [0, 0.047, -6.8 + i * 1.33],
  s: [0.16, 0.025, 0.57],
}));

function Traffic({
  color,
  restored,
  reduced,
  many,
  wide,
}: {
  color: string;
  restored: boolean;
  reduced: boolean;
  many: boolean;
  wide: boolean;
}) {
  const lights = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const count = many ? 14 : 5;
  useFrame(({ clock }) => {
    if (!lights.current) return;
    const time = reduced ? 0 : clock.elapsedTime * (many ? 2.9 : 1.4);
    for (let i = 0; i < count; i++) {
      const travel = (i * 1.54 + time) % 13;
      const x = restored
        ? Math.max(0, travel - 6) * 0.83
        : wide
          ? i % 2 === 0
            ? -0.91
            : 0.91
          : 0;
      dummy.position.set(
        x,
        0.071,
        restored ? Math.min(0.7, -5.35 + travel) : -5.35 + travel,
      );
      dummy.updateMatrix();
      lights.current.setMatrixAt(i, dummy.matrix);
    }
    lights.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh
      ref={lights}
      args={[undefined, undefined, count]}
      frustumCulled={false}
    >
      <boxGeometry args={[0.17, 0.042, 0.32]} />
      <meshBasicMaterial color={color} />
    </instancedMesh>
  );
}

function DataCenter({
  accent,
  offline,
  wide,
  progress,
  response,
  trace,
  route,
  support,
  records,
  reduced,
}: {
  accent: string;
  offline: boolean;
  wide: boolean;
  progress: number;
  response?: string;
  trace: ScreenContent;
  route: ScreenContent;
  support: ScreenContent;
  records: ScreenContent;
  reduced: boolean;
}) {
  const frozen = response === "rollback" || progress === 1;
  const isolated = response === "isolate" || offline;
  const active = !frozen;
  const train = offline ? blue : accent;
  return (
    <group>
      <Box
        p={[0, -0.24, 0]}
        s={[30, 0.48, 25.5]}
        color={offline ? "#40586e" : "#465963"}
      />
      <Blocks blocks={serverSeams} color="#233d4b" />
      <Box p={[0, 3.8, -10.2]} s={[30, 7.6, 0.4]} color="#324854" />
      <Box p={[0, 0.35, -9.9]} s={[30, 0.7, 0.22]} color={dark} />
      <Box p={[0, 5.79, -9.91]} s={[30, 0.28, 0.24]} color="#69808b" />
      <Blocks
        blocks={[-8.3, -5.1, -1.9, 1.9, 5.1, 8.3].map((x) => ({
          p: [x, 3.28, -9.94],
          s: [2.66, 4.84, 0.12],
        }))}
        color="#3a5362"
      />
      <Door at={[-13, 0, -9.86]} accent={isolated ? blue : accent} />
      <Door at={[13, 0, -9.86]} accent={accent} />
      <Blocks blocks={rackBodies} color={dark} shadow />
      <Blocks blocks={rackPosts} color="#889499" />
      <Blocks blocks={rackBlades} color="#324858" />
      <Blocks blocks={rackGrilles} color="#112a39" />
      <Blocks blocks={diodes.filter((_, i) => i % 3 === 0)} color={blue} glow />
      <Blocks
        blocks={diodes.filter((_, i) => i % 3 !== 0)}
        color={accent}
        glow
      />
      {[-9.5, 0, 9.5].map((x) => (
        <group key={x} position-x={x}>
          <Box p={[0, 5.8, -1.5]} s={[0.46, 0.2, 17.4]} color={slate} />
          <Box
            p={[0, 5.68, -1.5]}
            s={[0.27, 0.076, 17.1]}
            color={offline ? "#a7d4ff" : beam}
            glow
          />
          <Blocks
            blocks={[-8, -3, 2, 7].map((z) => ({
              p: [0, 6.2, z],
              s: [0.093, 0.8, 0.093],
            }))}
            color="#69808b"
          />
        </group>
      ))}
      <Box
        p={[0, 0.029, -0.65]}
        s={[wide ? 2.7 : 1.25, 0.035, 16.8]}
        color={frozen ? "#594b3d" : aisleColors[accent]}
      />
      <Blocks blocks={lanes} color={frozen ? "#b39163" : "#7f9c9e"} />
      {wide && (
        <Blocks
          blocks={[-1.38, 1.38].map((x) => ({
            p: [x, 0.048, -0.63],
            s: [0.055, 0.013, 16.7],
          }))}
          color={accent}
          glow
        />
      )}
      {progress > 1 && (
        <Box p={[3, 0.049, 0.7]} s={[5.8, 0.024, 0.11]} color={accent} glow />
      )}
      {active && (
        <Traffic
          color={accent}
          restored={progress > 1}
          many={wide && progress === 0 && !isolated}
          wide={wide && !isolated}
          reduced={reduced}
        />
      )}
      {offline && (
        <group position={[0, 0, -5]}>
          <Box p={[0, 0.1, 0]} s={[4.35, 0.2, 3.05]} color="#263d60" />
          <Blocks
            blocks={[-2.14, 2.14].map((x) => ({
              p: [x, 0.23, 0],
              s: [0.06, 0.052, 3.1],
            }))}
            color={blue}
            glow
          />
          <pointLight
            position={[0, 2, 0]}
            color={blue}
            intensity={27}
            distance={9}
          />
        </group>
      )}
      <group position-z={-9.88}>
        <Box p={[0, 4.56, 0.07]} s={[5.05, 2.77, 0.16]} color={dark} />
        <AiDisplay
          at={[0, 4.56, 0.16]}
          width={4.8}
          height={2.6}
          content={route}
        />
      </group>
      <Desk at={[-6, 0, 1]} kind="operations" screen={trace} />
      <Desk at={[0, offline ? 0.2 : 0, -5]} kind="operations" screen={route} />
      <Desk
        at={[6, 0, 1]}
        kind="operations"
        screen={support}
        secondary={wide ? records : undefined}
      />
      <Person
        at={[-4.03, 0, 0.95]}
        role="jon"
        facing={0.54}
        animate
        reduced={reduced}
      />
      <Person
        at={[6, 0, 2.13]}
        role="worker"
        seated
        facing={Math.PI}
        animate
        reduced={reduced}
      />
      {offline && (
        <Person
          at={[1.84, 0.2, -4.56]}
          role="mina"
          facing={-0.68}
          animate
          reduced={reduced}
        />
      )}
      <pointLight
        position={[-5.6, 3.2, 2.65]}
        color={train}
        intensity={24}
        distance={10}
      />
      <pointLight
        position={[6.8, 4, 2.65]}
        color={wide ? crimson : train}
        intensity={31}
        distance={11}
      />
    </group>
  );
}

export function AiWorld({
  environment,
  beat: localizedBeat,
  preview,
  reducedMotion = false,
}: {
  environment: string;
  beat?: Beat | null;
  preview?: string;
  reducedMotion?: boolean;
}) {
  const currentBeat = useCurrentBeat();
  const keyLight = useRef<THREE.DirectionalLight>(null);
  const beat = localizedBeat ?? currentBeat;
  const { t } = useTranslation("experience-ai-revolution");
  const tr = (key: string) => t(`ui.world.${key}`);
  const flags = useExperience((s) => s.flags);
  const visited = useExperience((s) => s.visitedHotspots);
  const phase = useExperience((s) => s.phase);
  const active = useExperience((s) => s.activeHotspotId);
  const ending = useExperience((s) => s.ending?.id);
  const progress = getRecoveryProgress(visited);
  const scope =
    beat?.id === "release"
      ? preview
      : ["pilot", "hold", "wide"].find((item) => flags.includes(item));
  const offline = scope === "hold";
  const wide = scope === "wide";
  const response =
    beat?.id === "response"
      ? preview
      : ["isolate", "continue"].find((item) => flags.includes(item));
  const accent =
    response === "isolate"
      ? blue
      : response === "rollback" || progress === 1
        ? amber
        : progress === 3
          ? teal
          : progress === 2
            ? cyan
            : offline
              ? blue
              : wide || response === "continue"
                ? crimson
                : amber;
  const review = beat?.id === "accountability" || phase === "ending";
  const open = preview === "public" || flags.includes("accountable");
  const closed = preview === "internal" || flags.includes("closed");
  useLayoutEffect(() => {
    if (keyLight.current) keyLight.current.shadow.needsUpdate = true;
  }, [environment, review, open, closed, offline]);
  const tests = ["language", "permissions", "recovery"];
  const funded =
    beat?.kind === "choice" && beat.id === "evaluation"
      ? beat.options.find((option) => option.id === preview)?.flags
      : flags;
  const testBoard: ScreenContent = {
    title: tr("tests"),
    accent: teal,
    rows: tests.map((test) => ({
      label: t(`ui.tests.${test}.label`),
      value: t(
        `ui.${!funded ? "pending" : funded.includes(`tested-${test}`) ? "funded" : "omitted"}`,
      ),
      accent: funded?.includes(`tested-${test}`) ? teal : muted,
    })),
  };
  const scopeBoard: ScreenContent = {
    title: tr("release"),
    accent: scope ? accent : blue,
    rows: [
      {
        label: tr(scope ?? "selectScope"),
        value: scope
          ? tr(offline ? "offline" : wide ? "writes" : "readOnly")
          : undefined,
      },
    ],
  };
  const reviewBoard: ScreenContent = {
    title: tr(ending === "repair" ? "repair" : "review"),
    accent: closed ? blue : teal,
    rows: closed
      ? [
          { label: tr("internal") },
          { label: tr("appealsClosed"), accent: amber },
        ]
      : open
        ? [{ label: tr("seats") }, { label: tr("appeals") }]
        : [{ label: tr("pendingReview") }],
  };
  const routes = offline
    ? ["offline", "testFreeze", "testRestore", "testVerify"]
    : ["running", "freeze", "restore", "verify"];
  const route: ScreenContent = {
    title: tr(offline ? "hold" : "console"),
    accent,
    rows: [
      {
        label: tr(response ?? routes[progress]),
        value:
          progress >= 2 ? tr(offline ? "testQueue" : "support") : undefined,
      },
    ],
  };
  const trace: ScreenContent = {
    title: tr("trace"),
    accent,
    rows: [
      { label: tr(offline ? "testAddress" : "falseAddress") },
      {
        label: tr(
          progress > 0
            ? "evidenceSaved"
            : offline || wide
              ? "recordCheck"
              : "readOnly",
        ),
        accent: progress > 0 ? teal : undefined,
      },
    ],
  };
  const overloaded =
    wide && progress === 0 && response !== "isolate" && response !== "rollback";
  const support: ScreenContent = {
    title: tr("support"),
    accent,
    rows: [
      ...(progress === 3 ? [{ label: tr(routes[3]), accent: teal }] : []),
      {
        label: tr(
          ending === "exposure"
            ? "exposure"
            : offline
              ? "testQueue"
              : progress > 1 || response === "isolate"
                ? "correctionQueue"
                : wide
                  ? overloaded
                    ? "queueRising"
                    : "queueBacklog"
                  : "acknowledged",
        ),
        fill: offline ? 0.38 : overloaded ? 0.94 : wide ? 0.66 : 0.31,
        startsAt:
          overloaded && !reducedMotion && beat?.id === "wide-signal"
            ? 0.42
            : undefined,
      },
    ],
  };
  const records: ScreenContent = {
    title: tr("trace"),
    accent: crimson,
    rows: [{ label: tr("recordCheck"), fill: 0.62 }],
  };
  const lab: ScreenContent = {
    title: tr("lab"),
    accent: teal,
    rows: [
      { label: tr("regional"), value: "24 / 40" },
      { label: t("ui.tests.language.finding"), fill: 0.6 },
    ],
  };
  const outside = environment === "ai-campus";
  const dataCenter = environment === "ai-datacenter";
  const sky = outside ? "#a4bfc2" : offline ? "#132747" : "#11232e";
  return (
    <>
      <color attach="background" args={[sky]} />
      <fog attach="fog" args={[sky, outside ? 30 : 20, outside ? 95 : 58]} />
      <hemisphereLight args={["#dceefa", "#77645e", outside ? 2.0 : 1.35]} />
      <directionalLight
        ref={keyLight}
        position={[-10, 18, 14]}
        color={outside ? "#ffe3ae" : "#e5f0ff"}
        intensity={outside ? 2.8 : 1.65}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-22}
        shadow-camera-right={22}
        shadow-camera-top={21}
        shadow-camera-bottom={-20}
        shadow-normalBias={0.036}
        shadow-autoUpdate={false}
      />
      {!outside && (
        <directionalLight
          position={[8, 6, -5]}
          color={offline ? blue : "#71cfe7"}
          intensity={0.6}
        />
      )}
      {outside ? (
        <Campus reduced={reducedMotion} lab={lab} />
      ) : dataCenter ? (
        <DataCenter
          accent={accent}
          offline={offline}
          wide={wide}
          progress={progress}
          response={response}
          trace={trace}
          route={route}
          support={support}
          records={records}
          reduced={reducedMotion}
        />
      ) : (
        <ControlRoom
          board={
            review
              ? reviewBoard
              : beat?.id === "release"
                ? scopeBoard
                : testBoard
          }
          secondary={
            review
              ? closed
                ? reviewBoard
                : scopeBoard
              : beat?.id === "release"
                ? testBoard
                : scopeBoard
          }
          review={review}
          closed={closed}
          open={open}
          reduced={reducedMotion}
        />
      )}
      {phase === "explore" &&
        beat?.kind === "explore" &&
        !active &&
        beat.hotspots.map((hotspot, index) => {
          const done = visited.includes(`${beat.id}:${hotspot.id}`);
          const locked = beat.id === "recovery-check" && index > progress;
          return (
            <Html
              key={`${beat.id}:${hotspot.id}`}
              position={[
                hotspot.position[0],
                hotspot.position[1] + 0.73,
                hotspot.position[2],
              ]}
              center
              zIndexRange={[10, 1]}
            >
              <button
                tabIndex={-1}
                className={`ai-marker ${done ? "is-done" : ""}`}
                disabled={locked}
                onClick={() => reviewAiStation(beat.id, hotspot.id)}
              >
                <span aria-hidden="true">{done ? "✓" : "◇"}</span>
                {hotspot.label}
              </button>
            </Html>
          );
        })}
    </>
  );
}
