/* The camera of a conversation on a walk. It goes from behind the player to a place over his shoulder, from which the other's face is seen;
   a long answer gets a close-up in its middle. For a thing it stands a step behind the player, who looks at it. Then it goes back to where it was. */
import { create } from 'zustand';
import { MathUtils, Object3D, Vector3, type PerspectiveCamera } from 'three';
import { company } from '../people/company';
import { faces, type Face } from '../people/face';
import { hasPack } from '../people/models';
import { daylight, portrait, refocus, subjects } from '../look/subjects';
import { walker } from '../walk/walkState';
import { Stage, type CloseUp } from './stage';

/** Whether the lens is out of the player's hands. */
export const useTalk = create<{ on: boolean }>(() => ({ on: false }));

const UP = new Vector3(0, 1, 0);
const eye = new Vector3(), to = new Vector3(), side = new Vector3(), head = new Vector3(), low = new Vector3(), high = new Vector3(), aim = new Vector3();
const calm = (t: number) => t * t * (3 - 2 * t);
/** Seconds of the way there and back, and those after which the lens goes nearer. */
const GO = .75, BACK = .6, CLOSER = 6.2;
/** Eyes above the ground, in metres. */
const EYES = 1.62;
/** Height of the picture at the other's face, in metres. */
const FRAME = 1.24;

/** Places behind a shoulder, best first: how far back from the player's head, how far to the side, how far up. */
const SHOULDER = [[.8, .66, .1], [.62, .74, .06], [.95, .6, .2], [.5, .86, .02], [.35, .98, .04], [1.15, .72, .3]] as const;
/** The same behind a man with a pack on his back. */
const PACK = [[.3, 1, .04], [.42, 1.12, .08], [.15, 1.06, .04], [.6, 1.3, .14]] as const;
/** Through his own eyes, where there is no room beside him. */
const EYES_ONLY = [[-.22, .1, .03], [-.45, .2, .05], [-.7, .25, .08]] as const;
/** From near the ground, when he looks up at a tower. */
const BELOW = [[2.5, 1.1, -1.05], [2, 1.1, -1], [1.6, 1, -.9], [1.2, .9, -.7]] as const;
/** Places a step behind him when he looks at a thing. */
const BEHIND = [[1.9, 1.2, .26], [1.5, 1.2, .2], [2.3, .95, .45], [1.2, 1.1, .2], [-.5, .3, .05]] as const;

/** The player's own view, to which the lens returns. */
interface Home {
    /** Where it would look now. */
    home: Vector3;
    lens: number;
    /** How much of the way out to the lens no wall stands in. */
    free: number;
    /** The lens also goes to what is no person. */
    things: boolean;
}

export class TalkCamera {
    private stage: Stage | null = null;
    private stop: typeof company.stop = null;
    private state: 'idle' | 'survey' | 'there' | 'back' = 'idle';
    private t = 0;
    private waited = 0;
    private about: Face | null = null;
    private closer: CloseUp | null = null;
    private readonly from = { position: new Vector3(), target: new Vector3(), fov: 50 };
    private readonly shot: CloseUp = { position: new Vector3(), target: new Vector3(), fov: 30 };
    /** From the middle of the player's own view to the lens, as he had it before. */
    private readonly boom = new Vector3();
    private readonly mark = new Object3D();

    constructor(private readonly scene: Object3D, private readonly still: boolean, private readonly tight: boolean) {}

    leave() {
        subjects.delete(this.mark);
        portrait.on = false;
        refocus.lamp = 1;
        company.view = null;
        this.state = 'idle';
        useTalk.setState({ on: false });
    }

    /** Keeps the space between the lens and his face free of passers-by. */
    private clear(camera: PerspectiveCamera) {
        company.view = { eye: this.shot.position, at: this.about!.place, wide: Math.tan(this.shot.fov / 2 * MathUtils.DEG2RAD) * camera.aspect };
    }

    private get me() { return faces().find(face => face !== company.face && Math.hypot(face.place.x - walker.position.x, face.place.z - walker.position.z) < walker.metre * .32) ?? null; }

    /** Measures what stands between the two of them, a little in every picture. */
    private survey(there: Vector3, metre: number) {
        low.copy(walker.position).min(there);
        high.copy(walker.position).max(there);
        low.addScalar(-2.9 * metre).setY(Math.min(walker.position.y, there.y - 2 * metre) - .2 * metre);
        high.addScalar(2.9 * metre).setY(Math.max(walker.position.y + EYES * metre, Math.min(there.y, walker.position.y + 3 * metre)) + .9 * metre);
        this.stage = new Stage(this.scene, low, high, metre);
    }

    /** `loose`: whatever stands right beside the head, such as the back of a chair, may cut into the picture.
        `tight`: between curtains and seats it is enough to see the eyes, if need be with the player's own. */
    private overShoulder(face: Face, camera: PerspectiveCamera, room: 'free' | 'loose' | 'tight' = 'free'): CloseUp | null {
        const stage = this.stage!, m = walker.metre;
        head.copy(walker.position).setY(walker.position.y + EYES * m);
        to.copy(face.place).sub(head).setY(0);
        const far = to.length() / m;
        to.normalize();
        side.copy(to).cross(UP);
        // on the side the lens is on already
        const hand = eye.copy(camera.position).sub(head).dot(side) < 0 ? -1 : 1;
        const stoop = head.y - face.place.y > .27 * m;
        stage.aside = this.me;
        let found: CloseUp | null = null;
        const places = [...hasPack(stage.aside?.who ?? '') ? PACK : [], ...SHOULDER, ...room === 'tight' ? EYES_ONLY : []];
        stage.through = room === 'tight';
        for (const turn of [hand, -hand]) for (const [back, out, up] of places) {
            if (found) break;
            // someone farther off is seen past the player, not from behind him
            // and over somebody small or kneeling the lens leans past his arm
            const behind = far > 2.5 ? -Math.max(.45, far - 2.35) : stoop ? Math.min(.12, back - .5) : back;
            eye.copy(head).addScaledVector(to, -behind * m).addScaledVector(side, turn * out * m);
            eye.y = MathUtils.lerp(head.y, face.place.y, .4) + up * m;
            // the player's own shoulder stays beside the other's face, not before it
            if (behind > 0 && out * far / Math.hypot(far + behind, out) < .35) continue;
            if (stage.taken(eye.x, eye.y, eye.z, (room === 'tight' ? .1 : .2) * m) || !stage.sees(face, eye, side, m, room === 'free' ? .08 : .34, room === 'tight')) continue;
            // somebody who keeps his seat may have his back to the player
            if (!company.turns && aim.copy(eye).sub(face.place).setY(0).normalize().dot(face.ahead) < .3) continue;
            const away = eye.distanceTo(face.place), height = FRAME * face.metre * (this.tight ? 1.25 : 1);
            // the eyes on the upper third, clear of the words below
            found = { position: eye.clone(), target: face.place.clone().setY(face.place.y - height * .2), fov: MathUtils.clamp(2 * Math.atan(height / 2 / away) * MathUtils.RAD2DEG, 16, 52) };
        }
        stage.aside = null;
        stage.through = false;
        return found;
    }

    private atThing(camera: PerspectiveCamera): CloseUp | null {
        const stage = this.stage!, stop = this.stop!, m = walker.metre;
        head.copy(walker.position).setY(walker.position.y + EYES * m);
        to.copy(stop.look).sub(head).setY(0);
        const far = Math.max(.6, to.length() / m);
        to.normalize();
        side.copy(to).cross(UP);
        const hand = eye.copy(camera.position).sub(head).dot(side) < 0 ? -1 : 1;
        // a label hangs over its thing: the eye goes to the thing
        aim.copy(stop.look).setY(MathUtils.clamp(stop.look.y - .5 * m, stop.floor + .7 * m, walker.position.y + (1.35 + far * .4) * m));
        const ahead = to.clone(), tower = (stop.look.y - head.y) / (far * m) > .45;
        if (tower) aim.setY(Math.min(stop.look.y, head.y + far * m));
        for (const turn of [hand, -hand]) for (const [back, out, up] of tower ? [...BELOW, ...BEHIND] : BEHIND) {
            eye.copy(head).addScaledVector(ahead, -back * m).addScaledVector(side, turn * out * m);
            eye.y += up * m;
            if (stage.taken(eye.x, eye.y, eye.z, .2 * m) || stage.way(head, eye, .05, .4) < 1) continue;
            if (tower) {
                // his head stays in the lower part of the picture and the top of the tower in the upper
                const rise = Math.atan2(aim.y - eye.y, Math.hypot(aim.x - eye.x, aim.z - eye.z)), low = Math.atan2(head.y - eye.y, back * m);
                const target = eye.clone().addScaledVector(ahead, m).setY(eye.y + Math.tan((rise + low) / 2 + .06) * m);
                return { position: eye.clone(), target, fov: this.tight ? 66 : MathUtils.clamp((rise - low) * MathUtils.RAD2DEG * 1.5, 44, 62) };
            }
            const target = head.clone().lerp(aim, far > 3 ? .9 : .78);
            // the player keeps his head in the picture, however low the thing lies
            target.y = Math.max(target.y - .12 * m, eye.y - .3 * to.copy(target).sub(eye).setY(0).length());
            return { position: eye.clone(), target, fov: this.tight ? 58 : far > 7 && aim.y < walker.position.y + 3.6 * m ? 26 : 40 };
        }
        return null;
    }

    private begin(shot: CloseUp, camera: PerspectiveCamera, target: Vector3) {
        const { from } = this;
        from.position.copy(camera.position);
        from.target.copy(target);
        from.fov = camera.fov;
        this.shot.position.copy(shot.position);
        this.shot.target.copy(shot.target);
        this.shot.fov = shot.fov;
        this.t = 0;
        this.state = 'there';
        // not through a wall or a stranger's head: then it is a cut
        if (this.still || this.stage!.way(from.position, shot.position, .1) < 1) this.t = GO;
        useTalk.setState({ on: true });
        if (!this.about) return;
        this.clear(camera);
        portrait.on = true;
        // the lens stands nearer than in a film scene, and so does its lamp
        refocus.lamp = daylight.open ? 1.2 : .7;
        this.mark.scale.setScalar(this.about.metre / 1.83);
        this.mark.position.copy(this.about.place).y -= 3.2 * this.mark.scale.y;
        this.mark.updateMatrixWorld();
        subjects.add(this.mark);
    }

    /** Starts on the way back to the player's own view. */
    private retreat(camera: PerspectiveCamera, target: Vector3) {
        const { from } = this;
        from.position.copy(camera.position);
        from.target.copy(target);
        from.fov = camera.fov;
        this.t = 0;
        this.state = 'back';
        company.view = null;
        subjects.delete(this.mark);
        portrait.on = false;
        refocus.lamp = 1;
    }

    /** Moves the lens; true while it is in its hands. */
    update(dt: number, camera: PerspectiveCamera, target: Vector3, { home, lens, free, things }: Home): boolean {
        const { stop, face, nobody } = company;
        if (stop !== this.stop) {
            this.stop = stop;
            this.waited = 0;
            this.closer = null;
            if (stop) {
                // one stop after another: the way back is still the first one's
                if (this.state === 'idle') this.boom.copy(camera.position).sub(target);
                if (this.state !== 'there') this.state = 'survey';
                this.about = null;
                this.stage = null;
            } else if (this.state !== 'back' && useTalk.getState().on) {
                this.retreat(camera, target);
            } else if (this.state !== 'back') this.state = 'idle';
        }
        if (this.state === 'idle') return false;
        if (this.state === 'back') {
            this.t += dt;
            const k = this.still ? 1 : calm(Math.min(1, this.t / BACK));
            target.lerpVectors(this.from.target, home, k);
            camera.position.lerpVectors(this.from.position, eye.copy(home).addScaledVector(this.boom, free), k);
            this.zoom(camera, MathUtils.lerp(this.from.fov, lens, k));
            camera.lookAt(target);
            if (k < 1) return true;
            camera.position.copy(home).add(this.boom);
            this.state = 'idle';
            useTalk.setState({ on: false });
            return false;
        }
        if (this.state === 'survey') {
            if (!face && !(nobody && things)) return false;
            const metre = walker.metre;
            if (!this.stage) {
                this.about = face;
                this.survey(face ? face.place : stop!.at, metre);
            }
            // he turns first, and the lens has measured by then
            if (!this.stage!.advance(9) || ++this.waited < 3) return false;
            this.stage!.meet();
            const shot = face ? this.overShoulder(face, camera) ?? this.overShoulder(face, camera, 'loose') ?? this.stage!.closeUp(face, camera.position, this.tight)
                ?? this.overShoulder(face, camera, 'tight') ?? this.stage!.squeezeIn(face, camera.position) : this.atThing(camera);
            if (!shot) {
                // from the last stop's picture it returns to the player's own view
                if (useTalk.getState().on) this.retreat(camera, target); else this.state = 'idle';
                return false;
            }
            camera.position.sub(target).multiplyScalar(free).add(target);
            this.begin(shot, camera, target);
        }
        const { from, shot } = this;
        this.t += dt;
        if (this.about && !this.closer && this.t > CLOSER) {
            // his eyes, once he has got going
            this.stage!.meet();
            const near = this.stage!.closeUp(this.about, camera.position, this.tight);
            this.closer = near ?? shot;
            if (near) {
                shot.position.copy(near.position);
                shot.target.copy(near.target);
                shot.fov = near.fov;
                this.clear(camera);
                refocus.now = true;
                this.t = CLOSER + GO;
            }
        }
        const k = calm(Math.min(1, this.t / GO));
        camera.position.lerpVectors(from.position, shot.position, k);
        target.lerpVectors(from.target, shot.target, k);
        // it never stands quite still
        if (!this.still) camera.position.lerp(target, .05 * (1 - Math.exp(-Math.max(0, this.t - (this.closer ? CLOSER : 0)) / 7)));
        this.zoom(camera, MathUtils.lerp(from.fov, shot.fov, k));
        camera.lookAt(target);
        return true;
    }

    private zoom(camera: PerspectiveCamera, fov: number) {
        if (Math.abs(camera.fov - fov) < .02) return;
        camera.fov = fov;
        camera.updateProjectionMatrix();
    }
}
