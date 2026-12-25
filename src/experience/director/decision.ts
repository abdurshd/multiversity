/* The camera of a decision. While the player thinks it moves slowly towards the person at stake and leans to the option being weighed;
   when the choice is made it cuts to a face, waits for a gesture, and lets the story go on. */
import { MathUtils, Object3D, Vector3, type PerspectiveCamera } from 'three';
import type { ChoiceBeat } from '../types';
import { acting } from '../people/acting';
import { faces, type Face } from '../people/face';
import { refocus, subjects } from '../look/subjects';
import { settle, useVerdict } from './verdict';
import { stakes, type Stake } from './stakes';
import { Stage, type CloseUp } from './stage';

const UP = new Vector3(0, 1, 0);
const eye = new Vector3(), aim = new Vector3(), to = new Vector3(), side = new Vector3(), spot = new Vector3();
const calm = (t: number) => t * t * (3 - 2 * t);

/** How long a face is held, in seconds. */
const HOLD = 1.7;
/** Scene units in a metre where nobody stands to be measured. */
const METRE = 1.83;

interface Frame { position: Vector3; target: Vector3 }

export class DecisionCamera {
    private stage: Stage | null = null;
    private wait = 0;
    private thought = 0;
    private readonly eye = new Vector3();
    private readonly aim = new Vector3();
    /** Whoever the picture is about. */
    private about: Face | null = null;
    private lean = 0;
    private readonly pull = new Vector3();
    private near = 0;
    /** The shot after the decision. */
    private shot: (CloseUp & { since: number; from: Vector3 }) | null = null;
    /** A stand-in for the head, so that lens and lamp find it. */
    private readonly mark = new Object3D();
    private hand = false;
    private last: string | null = null;

    constructor(private readonly beat: ChoiceBeat, private readonly home: Frame, private readonly tight: boolean, private readonly still: boolean, private readonly scene: Object3D) {
        this.eye.copy(home.position);
        this.aim.copy(home.target);
    }

    leave() {
        subjects.delete(this.mark);
        acting.face = null;
        refocus.lamp = 1;
    }

    /** The player turns the picture himself. */
    grab() { this.hand = true; }

    private stake(option?: string): Stake {
        const here = stakes[this.beat.id];
        return { ...here, ...(option ? here?.options?.[option] : undefined) };
    }

    private find(who: string | undefined, list: Face[]) {
        return who ? list.find(face => face.who === who) ?? list.find(face => face.who.startsWith(who) || who.startsWith(face.who)) ?? null : null;
    }

    /** People in the picture, the one it is about first. */
    private people(camera: PerspectiveCamera): Face[] {
        const seen = faces().flatMap(face => {
            to.copy(face.place).project(camera);
            if (to.z > 1 || Math.abs(to.x) > .94 || Math.abs(to.y) > .94) return [];
            const far = face.place.distanceTo(camera.position) / face.metre;
            if (far > 34) return [];
            spot.copy(camera.position).sub(face.place).setY(0).normalize();
            const turned = spot.dot(face.ahead);
            const named = this.beat.cast?.some(member => member.id === face.who) ? .5 : 0;
            return [{ face, score: named + turned * .45 - Math.hypot(to.x, to.y * .5) * .7 - far * .03 }];
        });
        return seen.sort((x, y) => y.score - x.score).map(entry => entry.face);
    }

    private survey(camera: PerspectiveCamera) {
        const people = this.people(camera);
        this.about = this.find(this.stake().who, faces()) ?? people[0] ?? null;
        const metre = this.about?.metre ?? METRE, middle = this.about?.place ?? this.home.target;
        const low = new Vector3(), high = new Vector3();
        low.copy(middle).min(spot.copy(this.home.position).lerp(middle, .3)).min(this.home.position);
        high.copy(middle).max(spot).max(this.home.position);
        for (const face of people.slice(0, 7)) if (face.place.distanceTo(middle) < 9 * metre) { low.min(face.place); high.max(face.place); }
        low.addScalar(-2.9 * metre).setY(low.y + 1.1 * metre);
        high.addScalar(2.9 * metre).setY(high.y - 1.6 * metre);
        this.stage = new Stage(this.scene, low, high, metre);
    }

    /** Moves the lens; true while it is in its hands. */
    update(dt: number, camera: PerspectiveCamera, target: Vector3): boolean {
        const { weighed, taken } = useVerdict.getState();
        if (this.shot) { this.hold(dt, camera, target); return true; }
        if (!this.stage) {
            // a moment for the figures to take their places
            if (this.wait++ < 3 || !faces().length && this.wait < 50 && !taken) return true;
            this.survey(camera);
        } else if (!(this.wait++ % 90)) {
            this.stage.meet();
            this.about ??= this.people(camera)[0] ?? null;
        }
        this.stage!.advance(taken ? 14 : 5);
        if (taken) {
            if (this.hand) { this.eye.copy(camera.position); this.aim.copy(target); this.hand = false; }
            this.react(camera);
            this.hold(0, camera, target);
            return true;
        }
        if (this.hand) {
            // it comes back when the player looks at another option
            if (!weighed || weighed.id === this.last) return false;
            this.hand = false;
            this.eye.copy(camera.position);
            this.aim.copy(target);
        }
        this.last = weighed?.id ?? null;
        if (this.still) return true;
        this.thought += dt;
        const { home, stage, about } = this, ready = this.stage!.ready;
        const wish = weighed && this.find(this.stake(weighed.id).who ?? weighed.speaker, faces());
        const width = weighed && weighed.of > 1 ? weighed.index / (weighed.of - 1) * 2 - 1 : 0;
        const ease = 1 - Math.exp(-dt * 1.9);
        this.lean += ((weighed ? width : 0) - this.lean) * ease;
        const far = home.position.distanceTo(home.target);
        if (wish) to.copy(wish.place).sub(home.target).multiplyScalar(.3).clampLength(0, far * .2);
        else to.copy(home.position).sub(home.target).setY(0).normalize().cross(UP).multiplyScalar(-width * far * .035);
        this.pull.lerp(to, ease);
        this.near += ((wish ? .05 : 0) - this.near) * ease;
        // most of the way in the first half minute, and never quite there
        const in1 = 1 - Math.exp(-this.thought / 15), heart = about?.place ?? home.target;
        aim.copy(home.target);
        if (about) aim.lerp(to.copy(about.place).setY(MathUtils.lerp(about.place.y, home.target.y, .55)), .3 * in1);
        aim.add(this.pull);
        side.copy(home.position).sub(home.target).applyAxisAngle(UP, this.lean * .075).add(home.target);
        const reach = Math.max(0, side.distanceTo(heart) - 2.6 * (about?.metre ?? METRE));
        eye.copy(side).add(to.copy(heart).sub(side).setY((heart.y - side.y) * .45).normalize().multiplyScalar(Math.min(reach, far * (.17 * in1 + this.near))));
        const open = ready ? stage!.way(home.position, eye, .3) : 1;
        if (open < 1) eye.lerpVectors(home.position, eye, open * .9);
        const follow = 1 - Math.exp(-dt * 2.6);
        this.eye.lerp(eye, follow);
        this.aim.lerp(aim, follow);
        camera.position.copy(this.eye);
        target.copy(this.aim);
        camera.lookAt(target);
        return true;
    }

    /** Picks the face that answers. */
    private react(camera: PerspectiveCamera) {
        const { taken } = useVerdict.getState(), stage = this.stage!;
        // a cut hides a short halt
        stage.advance(420);
        stage.meet();
        const stake = this.stake(taken!.id), everyone = faces();
        const wanted = [this.find(stake.who ?? taken!.speaker, everyone), this.about, ...this.people(camera)];
        let shot: CloseUp | null = null, face: Face | null = null;
        if (stage.ready) for (const one of new Set(wanted)) {
            if (!one) continue;
            shot = stage.closeUp(one, camera.position, this.tight);
            if (shot) { face = one; break; }
        }
        if (!shot || !face) {
            // nobody to look at: the picture itself comes nearer
            to.copy(this.aim).sub(this.eye).multiplyScalar(.26);
            const end = this.eye.clone().add(to), free = stage.ready ? stage.way(this.eye, end, .3) : .4;
            this.shot = { since: 0, from: this.eye.clone(), position: this.eye.clone().addScaledVector(to, free < 1 ? free * .8 : 1), target: this.aim.clone(), fov: camera.fov };
            return;
        }
        const grave = (taken!.effects?.chaos ?? 0) >= 8;
        acting.face = face;
        acting.clip = stake.clip ?? (grave ? null : 'nod');
        acting.mood = stake.mood ?? (grave ? 'worried' : 'stern');
        // seen from the side the head comes round; seen from the front the eyes drop past the lens
        const off = Math.atan2(shot.position.x - face.place.x, shot.position.z - face.place.z) - Math.atan2(face.ahead.x, face.ahead.z), seen = Math.atan2(Math.sin(off), Math.cos(off));
        face.glance(Math.abs(seen) > .5 ? seen * .95 : -Math.sign(seen) * .3, .15, 6);
        refocus.lamp = .5;
        this.mark.scale.setScalar(face.metre / METRE);
        this.mark.position.copy(face.place).y -= 3.2 * this.mark.scale.y;
        this.mark.updateMatrixWorld();
        subjects.add(this.mark);
        refocus.now = true;
        // it begins a step further back and arrives with the gesture
        const from = shot.position.clone().sub(shot.target).multiplyScalar(this.still ? 1 : 1.07).add(shot.target);
        this.shot = { ...shot, since: 0, from: stage.way(shot.position, from, .12, 0, face) < 1 ? shot.position.clone() : from };
        camera.fov = shot.fov;
        camera.updateProjectionMatrix();
    }

    private hold(dt: number, camera: PerspectiveCamera, target: Vector3) {
        const shot = this.shot!, face = !!acting.face;
        shot.since += dt;
        const long = face ? HOLD : this.still ? .3 : 1.1, t = Math.min(1, shot.since / (long + .4));
        camera.position.lerpVectors(shot.from, shot.position, this.still ? 1 : face ? t : calm(t));
        target.copy(shot.target);
        camera.lookAt(target);
        if (shot.since >= long) settle();
    }
}
