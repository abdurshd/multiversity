/* The Earth as CesiumJS draws it: a flight from space down to one real place. */
import { BoundingSphere, Cartesian3, Color, HeadingPitchRange, Math as Angle, Matrix4, Rectangle } from '@cesium/core';
import { buildModuleUrl, CesiumWidget, DirectionalLight, EasingFunction, ImageryLayer, Material, OpenStreetMapImageryProvider, PolylineCollection, SingleTileImageryProvider, Transforms } from '@cesium/engine';
import '@cesium/engine/Build/Widgets/CesiumWidget/CesiumWidget.css';
import { buildCity, groundLevel } from './city';
import { realTerrain } from './ground';
import type { RealPlace } from './places';

export type MapStyle = 'satellite' | 'map';
export interface Globe { style: (next: MapStyle) => void; close: () => void }

// The setter is public in CesiumJS but missing from its types.
(buildModuleUrl as typeof buildModuleUrl & { setBaseUrl: (url: string) => void }).setBaseUrl('/cesium/');

/** A square satellite picture with soft edges, so that it melts into the wider one beneath it. */
async function softPicture(url: string, [lat, lon]: readonly [number, number], half: number) {
    const picture = new Image();
    picture.src = url;
    await picture.decode();
    const side = picture.naturalWidth, canvas = document.createElement('canvas'), pen = canvas.getContext('2d');
    if (!pen) throw new Error('no 2d canvas');
    canvas.width = canvas.height = side;
    pen.drawImage(picture, 0, 0);
    const edge = pen.createRadialGradient(side / 2, side / 2, side * .36, side / 2, side / 2, side * .5);
    edge.addColorStop(0, '#000f');
    edge.addColorStop(1, '#0000');
    pen.globalCompositeOperation = 'destination-in';
    pen.fillStyle = edge;
    pen.fillRect(0, 0, side, side);
    const tall = half / 111132, wide = half / (111320 * Math.cos(lat * Math.PI / 180));
    const blob = await new Promise<Blob | null>(done => canvas.toBlob(done, 'image/webp', .9));
    if (!blob) throw new Error('no picture');
    const address = URL.createObjectURL(blob);
    try {
        return await SingleTileImageryProvider.fromUrl(address, { rectangle: Rectangle.fromDegrees(lon - wide, lat - tall, lon + wide, lat + tall) });
    } finally {
        URL.revokeObjectURL(address);
    }
}

export async function openGlobe(host: HTMLElement, place: RealPlace, { still, fine, arrived }: { still: boolean; fine: boolean; arrived: () => void }): Promise<Globe> {
    const widget = new CesiumWidget(host, {
        baseLayer: ImageryLayer.fromProviderAsync(SingleTileImageryProvider.fromUrl('/geo/earth.webp')),
        terrainProvider: realTerrain(),
        creditContainer: document.createElement('div'),
        shadows: fine,
        msaaSamples: fine ? 4 : 1,
        useBrowserRecommendedResolution: !fine,
    });
    const { scene, camera } = widget, { globe, imageryLayers: layers } = scene;
    let open = true;
    const level = await groundLevel(place), floor = level(0, 0);

    const centre = Cartesian3.fromDegrees(place.lon, place.lat, floor), frame = Transforms.eastNorthUpToFixedFrame(centre);
    // Afternoon sun from the south-west, wherever on Earth we are.
    const south = place.lat < 0 ? 1 : -1, ray = Matrix4.multiplyByPointAsVector(frame, new Cartesian3(.62, -south * .5, -.62), new Cartesian3());
    scene.light = new DirectionalLight({ direction: Cartesian3.normalize(ray, ray), intensity: 2.4 });
    globe.baseColor = Color.fromCssColorString('#0b1a2e');
    globe.maximumScreenSpaceError = fine ? 1.6 : 2.6;
    scene.fog.density = 1.6e-4;
    if (scene.moon) scene.moon.show = false;
    scene.shadowMap.maximumDistance = 2600;
    scene.shadowMap.size = 2048;
    scene.shadowMap.softShadows = true;
    scene.shadowMap.darkness = .45;
    scene.screenSpaceCameraController.minimumZoomDistance = 60;
    scene.screenSpaceCameraController.maximumZoomDistance = 2.4e7;

    const photos: ImageryLayer[] = [];
    let streets: ImageryLayer | undefined, chosen: MapStyle = 'satellite';
    void Promise.allSettled([
        softPicture(`/geo/wide/${place.photo}.webp`, place.centre, 80000),
        softPicture(`/geo/${place.photo}.webp`, place.centre, 8000),
        softPicture(`/geo/near/${place.city}.webp`, [place.lat, place.lon], 1600),
    ]).then(pictures => {
        if (!open) return;
        for (const [i, picture] of pictures.entries()) {
            if (picture.status !== 'fulfilled') continue;
            const layer = layers.addImageryProvider(picture.value, 1 + photos.length);
            layer.brightness = i === 2 ? .94 : .84;
            layer.contrast = 1.06;
            layer.saturation = .86;
            layer.show = chosen === 'satellite';
            photos.push(layer);
        }
    });

    const beacon = scene.primitives.add(new PolylineCollection()) as PolylineCollection;
    beacon.add({
        positions: [centre, Cartesian3.fromDegrees(place.lon, place.lat, floor + 420)],
        width: 14,
        material: Material.fromType('PolylineGlow', { color: Color.fromCssColorString('#ffd98a').withAlpha(.9), glowPower: .22, taperPower: .5 }),
    });
    const skyward = Matrix4.multiplyByPointAsVector(frame, Cartesian3.UNIT_Z, new Cartesian3()), sight = { u_middle: new Cartesian3(), u_up: new Cartesian3() };
    const city = await buildCity(place, level, sight);
    if (open) for (const part of city) scene.primitives.add(part);

    const view = new HeadingPitchRange(Angle.toRadians(20), Angle.toRadians(-27), city.length ? 1050 : 4200);
    let circling = false, before = 0;
    const circle = () => {
        const now = performance.now();
        if (circling) {
            view.heading += Math.min(.1, (now - before) / 1000) * .045;
            camera.lookAt(centre, view);
        }
        before = now;
        Matrix4.multiplyByPoint(camera.viewMatrix, centre, sight.u_middle);
        Matrix4.multiplyByPointAsVector(camera.viewMatrix, skyward, sight.u_up);
    };
    const stop = () => { circling = false; };
    const land = () => {
        if (!open) return;
        camera.lookAt(centre, view);
        circling = !still;
        arrived();
    };
    scene.preRender.addEventListener(circle);
    host.addEventListener('pointerdown', stop);
    host.addEventListener('wheel', stop, { passive: true });
    if (still) land();
    else {
        camera.setView({ destination: Cartesian3.fromDegrees(place.lon - 38, place.lat * .55, 1.5e7) });
        camera.flyToBoundingSphere(new BoundingSphere(centre, 1), { offset: view, duration: 8, easingFunction: EasingFunction.QUADRATIC_IN_OUT, complete: land });
    }

    return {
        style(next) {
            chosen = next;
            if (next === 'map' && !streets) streets = layers.addImageryProvider(new OpenStreetMapImageryProvider({ url: 'https://tile.openstreetmap.org/' }));
            if (streets) streets.show = next === 'map';
            for (const photo of photos) photo.show = next === 'satellite';
        },
        close() {
            open = false;
            host.removeEventListener('pointerdown', stop);
            host.removeEventListener('wheel', stop);
            widget.destroy();
        },
    };
}
