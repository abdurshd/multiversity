import { useEffect, useState } from "react";
import * as THREE from "three";
import type { Vec3 } from "../types";

export type ScreenRow = {
  label: string;
  value?: string;
  accent?: string;
  fill?: number;
  startsAt?: number;
};
export type ScreenContent = {
  title: string;
  rows: ScreenRow[];
  accent: string;
};

function trimText(
  context: CanvasRenderingContext2D,
  text: string,
  width: number,
) {
  if (context.measureText(text).width <= width) return text;
  const characters = Array.from(text);
  while (
    characters.length > 1 &&
    context.measureText(characters.join("") + "…").width > width
  ) {
    characters.pop();
  }
  return characters.join("") + "…";
}

export function AiDisplay({
  at,
  width,
  height,
  content,
}: {
  at: Vec3;
  width: number;
  height: number;
  content: ScreenContent;
}) {
  const [{ texture, context }] = useState(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 288;
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    return { texture: map, context: canvas.getContext("2d") };
  });
  useEffect(() => () => texture.dispose(), [texture]);
  useEffect(() => {
    if (!context) return;
    const { accent, title, rows } = content;
    const fade = context.createLinearGradient(0, 0, 512, 288);
    fade.addColorStop(0, "#173044");
    fade.addColorStop(1, "#091725");
    context.fillStyle = fade;
    context.fillRect(0, 0, 512, 288);
    context.fillStyle = accent;
    context.fillRect(0, 0, 512, 7);
    context.beginPath();
    context.arc(32, 40, 6, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#f0fafb";
    context.font = "700 25px system-ui, sans-serif";
    context.fillText(trimText(context, title, 438), 50, 49);
    context.fillStyle = "#acc6d440";
    context.fillRect(24, 67, 464, 2);
    const step = rows.length >= 3 ? 61 : 84;
    const compact = rows.length >= 3;
    rows.forEach(
      ({ label, value, accent: rowColor, fill, startsAt }, index) => {
        const y = 99 + step * index;
        context.fillStyle = rowColor ?? accent;
        context.fillRect(26, y - 15, 5, compact ? 37 : 47);
        context.fillStyle = "#eef7f8";
        context.font = "650 23px system-ui, sans-serif";
        context.fillText(trimText(context, label, 438), 43, y + 1);
        if (value) {
          context.fillStyle = "#b4d5dd";
          context.font = "500 17px system-ui, sans-serif";
          context.fillText(trimText(context, value, 435), 43, y + 23);
        } else if (fill !== undefined) {
          context.fillStyle = "#314958";
          context.fillRect(43, y + 12, 420, 10);
          context.fillStyle = rowColor ?? accent;
          context.fillRect(43, y + 12, 420 * (startsAt ?? fill), 10);
        }
      },
    );
    texture.needsUpdate = true;
    const growing = rows.findIndex((row) => row.startsAt !== undefined);
    if (growing < 0) return;
    const row = rows[growing];
    const y = 111 + step * growing;
    let tick = 0;
    const animation = window.setInterval(() => {
      tick++;
      const fill = THREE.MathUtils.lerp(
        row.startsAt ?? 0,
        row.fill ?? 1,
        tick / 10,
      );
      context.fillStyle = row.accent ?? accent;
      context.fillRect(43, y, 420 * fill, 10);
      texture.needsUpdate = true;
      if (tick === 10) window.clearInterval(animation);
    }, 440);
    return () => window.clearInterval(animation);
  }, [content, context, texture]);
  return (
    <mesh position={at}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  );
}
