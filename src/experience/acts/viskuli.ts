import type { Beat } from '../types';

/**
 * The lodge in the forest. What was signed there on 8 December 1991, by whom, and the two telephone calls are on record;
 * so are the typist who had to be fetched, the fax machines used as copiers and the draft that went under the wrong door.
 * The player, the drivers and the spare copy are invented.
 */
export const viskuli: Record<string, Beat> = {
    'viskuli-road': {
        kind: 'cinematic', id: 'viskuli-road', environment: 'viskuli-1991', next: 'viskuli-hall',
        place: { title: 'Viskuli, Belovezha forest', subtitle: '7–8 December 1991' },
        shots: [
            { path: [[3.4, 5.4, 88], [1.4, 4.6, 70]], lookPath: [[0, 7, 10], [0, 7, 0]], duration: 8, fov: 44 },
            { path: [[-21, 4.4, 45], [-19, 4, 42.6]], lookPath: [[-13, 2.2, 34], [6, 4, 14]], duration: 7, fov: 44 },
            { path: [[9.4, 3.8, 38], [8, 3.5, 35.6]], lookPath: [[2, 2.6, 24.6], [1, 3.4, 16]], duration: 7, fov: 40 },
        ],
        narration: [
            { text: 'Two days later the hall sends you west, to a hunting lodge in the forest between Belarus and Poland. The leaders of three republics are meeting there. The talks were to be about oil and gas for the winter.', hold: 4.6 },
            { text: 'They have brought ministers, lawyers and bodyguards. Nobody has brought a typist.', hold: 3 },
            { text: 'You can drive on snow by now. So on Sunday morning you fetch a secretary from the office of the nature reserve, and her typewriter with her.', hold: 3.8 },
        ],
    },
    'viskuli-hall': {
        kind: 'explore', id: 'viskuli-hall', environment: 'viskuli-hall-1991',
        place: { title: 'The lodge at Viskuli', subtitle: 'Sunday, 8 December 1991, morning' },
        camera: { position: [1.4, 6.2, 17.5], target: [0, 2.8, -6] },
        prompt: 'One typewriter for three republics',
        deeds: [{
            id: 'typewriter', at: [11.4, .02, 6.6], verb: 'Pick up the typewriter', carry: { thing: 'typewriter', to: [9.8, .02, -3.7], verb: 'Put it on her desk' }, flag: 'carried-typewriter', name: 'Typist',
            reply: 'Mind the carriage, one letter sticks. Thank you. They want to write a commonwealth before lunch, and nobody thought of bringing a machine.',
        }],
        hotspots: [
            { id: 'vh-typist', person: true, icon: '⌨️', position: [9.1, 2.3, -6.9], label: 'The typist', title: 'Fetched by car', description: 'An hour ago she was at home. Now ministers read their own handwriting aloud to her. She types what they say, and she does not look up when a state is mentioned that she was born in.' },
            { id: 'vh-fax', person: true, icon: '📠', position: [.8, 1.9, -8.6], label: 'Two fax machines', title: 'No photocopier', description: 'There is no copying machine in the forest. So one fax sends every page to the other, half a metre away, and what comes out is the copy.' },
            { id: 'vh-draft', person: true, icon: '✍️', position: [-3.3, 1.5, .7], label: 'The handwritten draft', title: 'Under the wrong door', description: 'The experts wrote until late at night. Then somebody pushed the pages under a door for the typist, and in the morning it turned out to be the wrong door. The text begins with the news that the Soviet Union is ceasing to exist.' },
            { id: 'vh-borders', icon: '📄', position: [13.1, 1.5, .2], label: 'The page about borders', title: 'Open, it says', description: 'Each state respects the borders of the others. Inside the commonwealth the borders are to stay open, and people may travel freely. You think of a painted pole, and read the sentence twice.' },
            { id: 'vh-forester', person: true, icon: '🔥', position: [-11.6, 2.6, -3.7], label: 'Forester at the hearth', title: 'Three hundred bison', description: 'He was told to keep the fire going and to ask nothing. The forest runs on into Poland, he says. There has been a fence along the border for years, and it annoys the bison most of all.' },
            { id: 'vh-door', icon: '🖋️', position: [3.6, 2.6, -8.8], label: 'The last page', title: 'Shortly after two', description: 'The last page comes out of the machine. Somebody is already laying a white cloth over a long table.', advancesTo: 'viskuli-signed' },
        ],
    },
    'viskuli-signed': {
        kind: 'cinematic', id: 'viskuli-signed', environment: 'viskuli-hall-1991', next: 'copy-choice',
        place: { title: 'The lodge at Viskuli', subtitle: '8 December 1991, shortly after two' },
        shots: [
            { path: [[-9.6, 4, 4.4], [-7.4, 3.6, 2.6]], lookPath: [[-1.6, 2, -5]], duration: 8, fov: 44 },
            { path: [[4.6, 3.6, 1.2], [2.6, 3.2, .4]], lookPath: [[-2, 1.8, -5]], duration: 8, fov: 38 },
            { path: [[12.6, 3.8, 1.8], [11.6, 3.5, .8]], lookPath: [[7.6, 2.5, -4.4]], duration: 8, fov: 42 },
        ],
        narration: [
            { text: 'Boris Yeltsin and Gennady Burbulis sign for Russia, Leonid Kravchuk and Vitold Fokin for Ukraine, Stanislav Shushkevich and Vyacheslav Kebich for Belarus.', hold: 4.4 },
            { text: 'The paper says that the Soviet Union, as a subject of international law and as a geopolitical reality, is ceasing to exist. It is a few pages long.', hold: 4.2 },
            { text: 'Then come the telephones. Yeltsin calls George Bush in Washington. Shushkevich calls Mikhail Gorbachev in Moscow.', hold: 3.8 },
        ],
    },
    'copy-choice': {
        kind: 'choice', id: 'copy-choice', environment: 'viskuli-hall-1991',
        camera: { position: [-1.4, 4.4, 9.4], target: [1.6, 2.6, -8] },
        title: 'The spare copy', prompt: 'In the evening the typist finds one carbon copy too many. She holds it out to you, because nobody else is looking.',
        options: [
            { id: 'copy-filed', label: 'File it', description: 'It gets a grey folder and a number. Whoever asks in thirty years will be able to read what was agreed.', effects: { chaos: -3 }, flags: ['copy-filed'], next: 'december' },
            { id: 'copy-told', label: 'Read it to the drivers', description: 'They have waited in the snow for two days and will be home before the newspapers. They will tell it in their own words.', effects: { freedom: 5, chaos: 2 }, flags: ['copy-told'], next: 'yard-reading' },
            { id: 'copy-burnt', label: 'Put it in the fire', description: 'Every state has its own original. A page that does not exist cannot be read wrongly.', effects: { freedom: -3, strength: 2 }, flags: ['copy-burnt'], next: 'copy-fire' },
        ],
    },
    'yard-reading': {
        kind: 'cinematic', id: 'yard-reading', environment: 'viskuli-1991', next: 'december',
        place: { title: 'The yard at Viskuli', subtitle: 'Evening of 8 December 1991' },
        shots: [
            { path: [[-13.6, 5.2, 43], [-10.8, 4.4, 40.4]], lookPath: [[0, 2.6, 27]], duration: 8, fov: 42 },
            { path: [[4.4, 3.2, 21.4], [3, 3.2, 21]], lookPath: [[-4.6, 2.5, 32]], duration: 8, fov: 42 },
        ],
        narration: [
            { text: 'The drivers and guards come together between the cars. You read by the light of a headlamp. At the sentence about open borders one of them asks you to read it again.', hold: 4 },
            { speaker: 'Driver from Kyiv', text: 'On Friday I drove here from home. Now tell me, which way is abroad?', hold: 3 },
            { text: 'Somebody laughs, and then nobody says anything for a while. The bison stand at the edge of the light. They have not been told.', hold: 3.6 },
        ],
    },
    'copy-fire': {
        kind: 'cinematic', id: 'copy-fire', environment: 'viskuli-hall-1991', next: 'december',
        place: { title: 'The lodge at Viskuli', subtitle: 'Evening of 8 December 1991' },
        shots: [{ path: [[-7.4, 3.2, 2.6], [-9, 2.6, .6]], lookPath: [[-14.2, 1.7, -2.1]], duration: 8, fov: 42 }],
        narration: [
            { text: 'Carbon paper burns with a blue edge. For a moment the first line can still be read, white on black.', hold: 3.4 },
            { text: 'The typist watches and says nothing. Then she puts the cover on her machine.', hold: 3 },
        ],
    },
};
