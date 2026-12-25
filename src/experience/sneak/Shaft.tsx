/* Light in the air: the beam of a torch or a lantern where the night is a little damp or dusty. It points along +z from where it stands. */
import { useEffect, useMemo } from 'react';
import { AdditiveBlending, Color, ConeGeometry, DoubleSide, ShaderMaterial } from 'three';

export function Shaft({ long, half, colour, power }: { long: number; half: number; colour: string; power: number }) {
    const shape = useMemo(() => new ConeGeometry(Math.tan(half) * long, long, 28, 1, true).rotateX(-Math.PI / 2).translate(0, 0, long / 2), [long, half]);
    const cloth = useMemo(() => new ShaderMaterial({
        uniforms: { colour: { value: new Color(colour) }, power: { value: power }, span: { value: long } }, transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide,
        vertexShader: 'varying float away; varying vec3 n; varying vec3 v; uniform float span; void main(){ away = position.z / span; n = normalize(normalMatrix * normal); vec4 p = modelViewMatrix * vec4(position, 1.); v = normalize(-p.xyz); gl_Position = projectionMatrix * p; }',
        // thin at the rim, where one looks through little of it, and gone at the far end
        fragmentShader: 'varying float away; varying vec3 n; varying vec3 v; uniform vec3 colour; uniform float power; void main(){ float rim = abs(dot(normalize(n), v)); gl_FragColor = vec4(colour * power * pow(1. - away, 1.8) * smoothstep(0., .9, rim) * smoothstep(0., .04, away), 1.); }',
    }), [colour, power, long]);
    useEffect(() => () => { shape.dispose(); cloth.dispose(); }, [shape, cloth]);
    return <mesh geometry={shape} material={cloth} renderOrder={4} />;
}
