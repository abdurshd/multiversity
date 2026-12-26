import type { Beat } from '../types';

/**
 * The ship market of Trebizond. In 1402 Timur really demanded twenty ships from this little empire on the Black Sea.
 * The captain, the shipwright, the groom and the bargain are invented.
 */
export const harbour: Record<string, Beat> = {
    'harbour-arrival': {
        kind: 'cinematic', id: 'harbour-arrival', environment: 'trebizond-1405', next: 'harbour-walk',
        place: { title: 'Trebizond', subtitle: 'The Black Sea · Spring 1405' },
        shots: [
            { path: [[38, 13, 46], [28, 9.4, 36]], lookPath: [[-24, 6, -26], [-34, 9, -34]], duration: 8, fov: 52 },
            { path: [[-2, 3.4, 15], [-4.4, 3.2, 13.4]], lookPath: [[-16, 3.6, -14]], duration: 7, fov: 44 },
        ],
        narration: [
            { speaker: 'The Chronicle', text: 'A letter does not carry horses. While the answer is on its way, the Emir sends his scribe over the mountains to Trebizond, where the road from Tabriz ends and ships are for sale.', hold: 3.8 },
            { speaker: 'The Chronicle', text: 'Its emperor pays tribute to Samarkand. In the year of Ankara the Emir asked him for twenty ships. You have been told to count them.', hold: 3.6 },
        ],
    },
    'harbour-walk': {
        kind: 'explore', id: 'harbour-walk', environment: 'trebizond-1405',
        place: { title: 'The ship market', subtitle: 'Trebizond · Spring 1405' },
        prompt: 'An army that has never been to sea',
        camera: { position: [6, 7, 34], target: [0, 3, -12] },
        deeds: [{
            id: 'oats', at: [12.4, .16, 11.6], verb: 'Take the basket of oats', carry: { thing: 'basket', to: [7.2, .16, -1.6], verb: 'Hold it out on the plank' }, flag: 'horse-aboard', name: 'Groom',
            reply: 'There he goes! He has crossed the Oxus and the Tigris, and he would have stayed on this quay for ever. Do not write that he followed the oats. Write that he followed the Emir.',
        }],
        murmurs: [
            { id: 'sailor', kind: 'timurid-man-b', at: [-18, .16, 1.4], facing: .4, clip: 'folded', tint: '#4f6277', line: 'They ask me whether the sea has a far side. Paying customers, all of them.' },
            { id: 'archer', kind: 'timurid-archer', at: [3.4, .16, 16.6], facing: 2.6, clip: 'look', tint: '#8d5a3c', line: 'I have fought elephants. This moves even when nobody touches it.' },
        ],
        hotspots: [
            { id: 'hb-captain', person: true, icon: '⚓', position: [-5, 3, .6], label: 'The Genoese captain', title: 'Priced by the leg', description: 'He reckons in legs: two for a man, four for a horse. For elephants he would like to see the animal first. He will sail for the Emir. He would also sail for the Sultan’s sons, he adds politely, and they have asked already.' },
            { id: 'hb-wright', person: true, icon: '🪚', position: [22.8, 3, 10], label: 'The shipwright', title: 'A door at the back', description: 'A boat for horses is low and broad, and it has a door in the stern. The animals walk in backwards and walk out forwards, straight into the battle. He can build one in nine days. The oak grows up there on the slope.' },
            { id: 'hb-nuts', person: true, icon: '🌰', position: [-11.2, 2.8, 9], label: 'The hazelnut seller', title: 'All sold', description: 'The Emir’s cooks have bought every sack on the quay. Is it true, she asks, that an army which has burned Delhi is afraid of water? You write down neither the question nor the answer.' },
            { id: 'hb-silk', icon: '🧵', position: [-34, 1.8, 10], label: 'Bales from Tabriz', title: 'The end of the road', description: 'Silk from Yazd, pepper from Calicut, and at the bottom a roll of blue cloth from Samarkand. Three hundred camels brought it here. From this step on it belongs to people who say “wind” when you ask them how long it takes.' },
            { id: 'hb-walls', icon: '🏛', position: [-150, 46, -78], label: 'The city on the hill', title: 'An empire of one coast', description: 'Whoever lives up there calls himself Emperor of the Romans of the East. You can ride through his empire in six days. It has outlived Constantinople’s worst century by paying everyone in time.' },
            { id: 'hb-book', person: true, icon: '📖', position: [-2, 2.7, .9], label: 'The harbour book', title: 'Twenty ships', description: 'The harbour scribe turns the book round for you. Of the twenty ships eleven are fishing boats, and two have sunk. But hulls are for sale, he says, and he dips the pen for you.', advancesTo: 'ships-choice' },
        ],
    },
    'ships-choice': {
        kind: 'choice', id: 'ships-choice', environment: 'trebizond-1405',
        title: 'The Ship Market · Trebizond', prompt: 'The army has to be over the water before the summer. You hold the purse. What do you buy?',
        camera: { position: [2.4, 4.2, 14.6], target: [-2.4, 2, -6] },
        options: [
            { id: 'hire', label: 'Hire the Genoese', icon: '🪙', description: 'The best sailors on this sea, and they can start tomorrow. They carry whoever has paid last.', effects: { diplomacy: 5, chaos: 4 }, flags: ['ships-hired'], next: 'harbour-hired' },
            { id: 'build', label: 'Build boats for the horses', icon: '🪚', description: 'The shipwrights of this coast and the carpenters of Samarkand, who have never seen the sea. It takes until June, but the boats will be yours.', effects: { strength: 6, freedom: 3 }, flags: ['ships-built'], next: 'harbour-built' },
            { id: 'bridge', label: 'Buy hulls for a bridge', icon: '🌉', description: 'Lay them side by side and put planks across, as a Persian king once did. A bridge needs no sailors. It needs one calm night.', effects: { strength: 8, chaos: 5 }, flags: ['ships-bridged'], next: 'harbour-bridge' },
        ],
    },
    'harbour-hired': {
        kind: 'cinematic', id: 'harbour-hired', environment: 'trebizond-1405', next: 'gates-battle',
        place: { title: 'Trebizond', subtitle: 'Spring 1405' },
        shots: [{ path: [[12, 5.4, 15], [7, 4.4, 11]], lookPath: [[-12, 4, -26], [-20, 4, -34]], duration: 9, fov: 48 }],
        narration: [
            { speaker: 'The Chronicle', text: 'Thirty galleys sail west with the Emir’s silver below deck. The captain signs his name under yours and blows on the ink.', hold: 3.4 },
            { speaker: 'The Chronicle', text: 'In the evening you see him at the same table again. He is talking to somebody who takes care not to turn round.', hold: 3.2 },
        ],
    },
    'harbour-built': {
        kind: 'cinematic', id: 'harbour-built', environment: 'trebizond-1405', next: 'gates-battle',
        place: { title: 'Trebizond', subtitle: 'June 1405' },
        shots: [{ path: [[35, 8, 13], [28, 6, 9]], lookPath: [[17, 1, -19], [13, 1, -20]], duration: 9, fov: 48 }],
        narration: [
            { speaker: 'The Chronicle', text: 'In June sixty boats lie on the water, each with a door in its stern. On the first one a carpenter from Samarkand has carved an eight-pointed star.', hold: 3.4 },
            { speaker: 'The Chronicle', text: 'He is seasick before it leaves the quay. He refuses to get off.', hold: 2.8 },
        ],
    },
    'harbour-bridge': {
        kind: 'cinematic', id: 'harbour-bridge', environment: 'trebizond-1405', next: 'gates-battle',
        place: { title: 'Trebizond', subtitle: 'May 1405, a trial at dawn' },
        shots: [{ path: [[24, 9, 13], [19, 6.6, 6]], lookPath: [[8, .6, -24], [8, 0, -44]], duration: 9, fov: 50 }],
        narration: [
            { speaker: 'The Chronicle', text: 'Seven hulls and a floor of planks, for practice. The first men walk with their eyes shut. Then somebody starts to sing, and they all fall into step.', hold: 3.4 },
            { speaker: 'The Chronicle', text: 'The shipwright runs along the quay and shouts that they must not walk in step. The bridge has begun to dance.', hold: 3.2 },
        ],
    },
};
