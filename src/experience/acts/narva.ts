import type { Beat } from '../types';

/**
 * The flour lorry. The hall in Moscow argues about borders; this act stands on one.
 *
 * The player is a liaison of the union hall: nobody elected him, he only knows whom to telephone. Anton, the freight clerk, travels with him.
 * What is at stake is not the Union, which nobody in this act can save, but one winter in which bread must cross lines that did not exist in summer.
 * The bridge is the one between Ivangorod and Narva; the lorry, the officer and the bakery are invented.
 */
export const narva: Record<string, Beat> = {
    'flour-call': {
        kind: 'cinematic', id: 'flour-call', environment: 'union-hall-1991', next: 'flour-road',
        place: { title: 'Working hall', subtitle: 'Night of 3 December 1991' },
        shots: [
            { path: [[-1.4, 5.4, 24.5], [-3.4, 4.6, 22.6]], lookPath: [[-11.4, 2.3, 11.6]], duration: 7, fov: 44 },
            { path: [[-9.6, 3.2, 17.6], [-9.3, 3.1, 16.4]], lookPath: [[-6.9, 2.7, 11.2]], duration: 6, fov: 36 },
            { path: [[-16.4, 3.9, 18.6], [-15.6, 3.7, 17.4]], lookPath: [[-11, 2.7, 9.6]], duration: 8, fov: 42 },
        ],
        narration: [
            { text: 'Eleven at night. The telephones have asked all evening for things that nobody in this hall can send. The last call comes from Narva, across the new Estonian border. A bakery there has flour for one more day.', hold: 4.6 },
            { speaker: 'Anton', text: 'That was my mother. She never rings at night, it costs too much.', hold: 3 },
            { text: 'Sixty sacks are lying in Kingisepp, half an hour from the border. The papers are signed, the lorry is loaded, and there is no driver. You learned to drive one like it in the army. Anton already has his coat on.', hold: 4.4 },
        ],
    },
    'flour-road': {
        kind: 'ride', id: 'flour-road', environment: 'narva-1991', course: 'flour', next: 'narva-bridge',
        place: { title: 'The road to Narva', subtitle: '5 December 1991, before dawn' },
        prompt: 'You drive sixty sacks of flour to the border. Steer with A and D, W faster, S slower. Or hold the mouse to the left or right.',
        calls: [
            { at: .05, speaker: 'Anton', text: 'She lights the ovens at six. With flour or without.' },
            { at: .28, speaker: 'Farmer', text: 'Mind the mare! She was going to market before there was a border.' },
            { at: .56, text: 'A lorry has slid into the ditch. The driver waves you on, a tractor is coming.' },
            { at: .8, speaker: 'Lorry driver', text: 'We have stood here since Sunday! My oranges are freezing!' },
            { at: .93, speaker: 'Anton', text: 'The lamps of Ivangorod. I used to cross here to buy milk.' },
        ],
        arrivals: {
            early: { flag: 'flour-early', narration: [
                { speaker: 'Lorry driver', text: 'Flour? Then drive past us, right to the front. Nobody here holds up bread.', hold: 3 },
                { speaker: 'The Chronicle', text: 'It is twenty to six. Across the river one window is lit, and people are already standing in front of it.', hold: 3.4 },
            ] },
            late: { flag: 'flour-late', narration: [
                { speaker: 'Lorry driver', text: 'Flour? Drive past us. But the ovens over there were lit at six.', hold: 3 },
                { speaker: 'The Chronicle', text: 'It is long past six. Across the river one window is lit. The queue in front of it has been told to wait.', hold: 3.4 },
            ] },
        },
    },
    'narva-bridge': {
        kind: 'explore', id: 'narva-bridge', environment: 'narva-1991',
        place: { title: 'The bridge at Ivangorod', subtitle: '5 December 1991, before dawn' },
        camera: { position: [2.4, 5.4, 25], target: [0, 3.2, -24] },
        prompt: 'Sixty sacks before a painted pole',
        deeds: [{
            id: 'sack', at: [-3.6, .05, 17.6], verb: 'Take a sack of flour', carry: { thing: 'flour', to: [-7, .05, .9], verb: 'Lay it on the sledge' }, flag: 'first-sack', name: 'Anton’s mother',
            reply: 'Ninety loaves, if I am careful. And nobody can say that a sledge is a lorry. Now ask that young man to look at the river for a minute.',
        }],
        murmurs: [
            { id: 'sister', kind: 'winter-woman', at: [-9.4, .05, 14.6], facing: 2.6, clip: 'wait', tint: '#6b5a48', line: 'My sister lives over there. Since the autumn she lives abroad.' },
            { id: 'rules', kind: 'cap-man', at: [8.8, .05, 21], facing: -2.4, clip: 'folded', tint: '#4a5548', line: 'I have asked three people and been told four rules.' },
        ],
        hotspots: [
            { id: 'nb-drivers', person: true, icon: '🔥', position: [14.4, 2.6, 13], label: 'Drivers by the fire', title: 'Since Sunday', description: 'One of them has a Soviet paper, one has a Russian paper, and the third was told that he would not need any. None of them has done anything wrong. They are burning the crates that the oranges came in.' },
            { id: 'nb-officer', person: true, icon: '📋', position: [2.6, 2.9, -6.3], label: 'Customs officer', title: 'A teacher with a stamp', description: 'He is twenty-four and taught gymnastics until August. The form was typed last week. He may let bread through, he says, if somebody can tell him which country it comes from.' },
            { id: 'nb-mother', person: true, icon: '🛷', position: [-9.4, 2.7, -2.8], label: 'Woman with a sledge', title: 'Anton’s mother', description: 'She has come over the bridge on foot, with the sledge that Anton had as a boy. One sack would fit on it. Her ovens are warm, she says, and she cannot bear a warm oven with nothing in it.' },
            { id: 'nb-river', icon: '🏰', position: [-58, 34, -214], label: 'The two castles', title: 'Five hundred years', description: 'On the far bank stands Hermann castle, built by Danes and by German knights. Behind you is Ivangorod, which Ivan III founded in 1492. They have looked at each other ever since. Until this autumn people went from one to the other to buy milk.' },
            { id: 'nb-pole', icon: '🚧', position: [-1, 2.4, -10.5], label: 'The pole', title: 'Nobody knows the rule', description: 'It was painted on Tuesday. Behind it the road runs over the river, and the bakery is two hundred steps from the other end.', advancesTo: 'bridge-choice' },
        ],
    },
    'bridge-choice': {
        kind: 'choice', id: 'bridge-choice', environment: 'narva-1991',
        camera: { position: [-1.6, 4.9, 15.5], target: [.6, 2.7, -14] },
        title: 'Sixty sacks at the pole', prompt: 'The officer cannot open the pole for a lorry whose papers come from a country that is ending. How does the flour cross?',
        options: [
            { id: 'by-hand', label: 'Carry it over by hand', description: 'A person with a sack is not a lorry. It takes fifty people and the whole morning, and tomorrow nobody will know the rule either.', effects: { freedom: 6, strength: 3 }, flags: ['by-hand'], next: 'bridge-hands' },
            { id: 'first-paper', label: 'Write the first paper', description: 'Open the canvas, count every sack and agree on one page what bread needs at a border. The ovens will be late, but the next lorry will not have to ask.', effects: { diplomacy: 6, chaos: -5 }, flags: ['first-paper'], next: 'bridge-paper' },
            { id: 'flour-stays', label: 'Share it out on this side', description: 'Ivangorod is hungry too, and no border has to be crossed. Across the river the ovens go out.', effects: { chaos: 4, diplomacy: -4 }, flags: ['flour-stays'], next: 'bridge-stays' },
        ],
    },
    'bridge-hands': {
        kind: 'cinematic', id: 'bridge-hands', environment: 'narva-1991', next: 'viskuli-road',
        place: { title: 'The bridge at Ivangorod', subtitle: '5 December 1991' },
        shots: [
            { path: [[-10.6, 5.6, 9.6], [-9.6, 4.4, 1.5]], lookPath: [[-5.6, 2.2, -8], [-5.6, 2.2, -14]], duration: 7, fov: 44 },
            { path: [[7.2, 9.4, -120], [6.6, 6.4, -104]], lookPath: [[-7, 1.6, -72], [-8, 2.8, -40]], duration: 8, fov: 46 },
            { path: [[24, 5.4, -152], [25, 4.5, -160]], lookPath: [[29, 3, -178]], duration: 7, fov: 42 },
        ],
        narration: [
            { text: 'The drivers leave their fires. One takes the first sack, another holds out his arms, and soon there are fifty people in a row from the lorry to the oven door.', hold: 4 },
            { text: 'Three thousand kilos of flour cross the river without a stamp. The officer is standing in the row as well. He has put his cap in his pocket.', hold: 4 },
            { text: 'At nine the first loaves lie in the window. Anton’s mother gives the crusts to those who carried.', hold: 3.6 },
        ],
    },
    'bridge-paper': {
        kind: 'cinematic', id: 'bridge-paper', environment: 'narva-1991', next: 'viskuli-road',
        place: { title: 'The bridge at Ivangorod', subtitle: '5 December 1991' },
        shots: [
            { path: [[-9.4, 4.6, 24.4], [-7.8, 3.9, 23]], lookPath: [[-4.4, 2.2, 17]], duration: 7, fov: 42 },
            { path: [[9.4, 7.4, 8], [7.8, 5.6, .5]], lookPath: [[-3, 2.4, -30], [-3.6, 2.4, -58]], duration: 8, fov: 46 },
            { path: [[24, 5.4, -152], [25, 4.5, -160]], lookPath: [[29, 3, -178]], duration: 7, fov: 42 },
        ],
        narration: [
            { text: 'You count aloud and the young officer writes. Sixty sacks of fifty kilos, for bread. Where the form asks for the country of origin, he thinks for a long time and writes: Kingisepp.', hold: 4.2 },
            { text: 'At eleven the pole goes up. Every lorry in the queue gets a copy of the same page, and by noon the oranges are moving too.', hold: 3.8 },
            { text: 'There is no bread in Narva that morning. In the evening there is, and nobody has had to look away.', hold: 3.6 },
        ],
    },
    'bridge-stays': {
        kind: 'cinematic', id: 'bridge-stays', environment: 'narva-1991', next: 'viskuli-road',
        place: { title: 'The bridge at Ivangorod', subtitle: '5 December 1991' },
        shots: [
            { path: [[-11, 5.4, 31], [-9.6, 4.4, 28.4]], lookPath: [[-4.4, 2.3, 18.6]], duration: 7, fov: 44 },
            { path: [[20, 6.4, -143], [22, 5.2, -150]], lookPath: [[28, 3.4, -177]], duration: 8, fov: 44 },
        ],
        narration: [
            { text: 'You tie the canvas back, and Ivangorod lines up. Everyone goes home with a bag under one arm. Nobody needs a stamp for it.', hold: 3.8 },
            { text: 'Across the river the window goes dark. The queue stands there a little longer, because no one has the heart to tell it. Anton walks over the bridge alone to be with his mother.', hold: 4.2 },
        ],
    },
};
