/* The handwritten posters of the summer of 1983, and the picture that the studio sent out. */
import { BufferAttribute, BufferGeometry, Color, Euler, Vector3 } from 'three';
import { mulberry32 } from '../parts';
import { canvasTexture } from '../textures';

export interface Sheet { at: readonly [number, number, number]; /** Towards which side it faces, about the vertical. */ turn?: number; /** Lying on the ground. */ flat?: boolean; size?: number; tilt?: number; page: number }
const COLS = 4, ROWS = 4;

const HEADS = ['어머니를 찾습니다', '오빠를 찾습니다', '이산가족을 찾습니다', '누이동생을 찾습니다', '아버지를 찾습니다', '아들을 찾습니다', '형님을 찾습니다', '언니를 찾습니다'];
const NAMES = ['김순이', '이영호', '박옥자', '최만복', '정금순', '한길남', '윤덕수', '오복례', '강명자', '조기철', '신봉식', '임점례'];
const HOMES = ['함남 함흥', '평남 순천', '황해도 연백', '강원도 통천', '평북 정주', '개성 남대문 앞'];
const PLACES = ['1·4 후퇴 때', '흥남 부두에서', '서울역에서', '대구역 앞에서', '피란길 기차에서', '한강 나루에서'];

/** Sixteen posters on one picture. */
export const POSTERS = () => canvasTexture('yeouido-posters', 1024, (c, s) => {
    const random = mulberry32(83), w = s / COLS, h = s / ROWS, hand = '"Nanum Pen Script", "Gaegu", "Noto Sans KR", "Noto Sans CJK KR", "Malgun Gothic", sans-serif';
    for (let i = 0; i < COLS * ROWS; i++) {
        const x = i % COLS * w, y = Math.floor(i / COLS) * h, ink = i % 3 === 1 ? '#23366e' : '#1d1b1a';
        c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
        c.fillStyle = ['#f3efe2', '#f7f4ea', '#ebe3cd', '#f1ead6', '#e9e6da', '#f4ecd0'][i % 6]; c.fillRect(x, y, w, h);
        c.strokeStyle = 'rgba(110,95,70,.35)'; c.lineWidth = 3; c.strokeRect(x + 2, y + 2, w - 4, h - 4);
        c.beginPath(); c.moveTo(x, y + h * .52); c.lineTo(x + w, y + h * .5); c.strokeStyle = 'rgba(120,105,80,.22)'; c.lineWidth = 2; c.stroke();
        c.textAlign = 'center'; c.fillStyle = i % 4 === 2 ? '#1f3c86' : '#b3271e'; c.font = `900 ${i % 2 ? 31 : 28}px ${hand}`; c.fillText(HEADS[i % HEADS.length], x + w / 2, y + 42, w - 18);
        const photo = i % 3 !== 2;
        if (photo) {
            const px = x + 16, py = y + 62, pw = 74, ph = 92; c.fillStyle = '#d6cfbf'; c.fillRect(px, py, pw, ph); c.fillStyle = '#8f897d'; c.fillRect(px + 4, py + 4, pw - 8, ph - 8);
            c.fillStyle = '#4a453e'; c.beginPath(); c.ellipse(px + pw / 2, py + ph - 6, 30, 26, 0, Math.PI, 0); c.fill(); c.fillStyle = '#cfc6b4'; c.beginPath(); c.ellipse(px + pw / 2, py + 40, 15, 19, 0, 0, 7); c.fill(); c.fillStyle = '#2a2622'; c.beginPath(); c.ellipse(px + pw / 2, py + 29, 17, 12, 0, Math.PI, 0); c.fill();
        }
        c.textAlign = 'left'; c.fillStyle = ink; const left = x + (photo ? 100 : 20);
        const rows = [`이름 ${NAMES[(i * 5) % 12]}`, `당시 ${5 + i * 3 % 17}세`, `고향 ${HOMES[i % 6]}`];
        rows.forEach((row, k) => { c.font = `${photo ? 20 : 25}px ${hand}`; c.fillText(row, left + (random() - .5) * 4, y + 84 + k * 32, x + w - left - 8); });
        c.font = `21px ${hand}`; c.fillText(`${PLACES[(i * 5 + 2) % 6]} 헤어짐`, x + 18, y + 184, w - 30); c.fillText(`찾는 사람 ${NAMES[(i * 7 + 3) % 12]}`, x + 18, y + 212, w - 30); c.font = `18px ${hand}`; c.fillText(['서울 영등포구', '인천시 동구', '부산시 영도구', '경기도 파주'][i % 4], x + 18, y + 238, w - 30);
        c.restore();
    }
});

/** All sheets as one surface, each a little yellower or paler than the next. */
export function buildSheets(list: readonly Sheet[]) {
    const n = list.length, at = new Float32Array(n * 18), uv = new Float32Array(n * 12), paint = new Float32Array(n * 18), face = new Float32Array(n * 18);
    const v = new Vector3(), e = new Euler(), tone = new Color(), corners = [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]];
    list.forEach((sheet, i) => {
        const { turn = 0, flat = false, size = .44, tilt = 0, page } = sheet, pale = .84 + (i * 37 % 17) / 100;
        e.set(flat ? -Math.PI / 2 : 0, turn, tilt, 'YXZ'); tone.setRGB(pale, pale * .985, pale * .95);
        const normal = new Vector3(0, 0, 1).applyEuler(e);
        corners.forEach(([a, b], k) => {
            v.set((a - .5) * size, (b - .5) * size * 1.12, 0).applyEuler(e); const o = i * 18 + k * 3;
            at[o] = v.x + sheet.at[0]; at[o + 1] = v.y + sheet.at[1]; at[o + 2] = v.z + sheet.at[2];
            paint[o] = tone.r; paint[o + 1] = tone.g; paint[o + 2] = tone.b; face[o] = normal.x; face[o + 1] = normal.y; face[o + 2] = normal.z;
            uv[i * 12 + k * 2] = (page % COLS + .01 + a * .98) / COLS; uv[i * 12 + k * 2 + 1] = 1 - (Math.floor(page / COLS) % ROWS + .99 - b * .98) / ROWS;
        });
    });
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(at, 3)); g.setAttribute('normal', new BufferAttribute(face, 3)); g.setAttribute('uv', new BufferAttribute(uv, 2)); g.setAttribute('color', new BufferAttribute(paint, 3));
    return g;
}

/** Two studios side by side: a man in Seoul, a woman in Busan. */
export const SPLIT = (given = false) => canvasTexture(given ? 'yeouido-split-given' : 'yeouido-split', 512, (c, s) => {
    const half = s / 2, bust = (x: number, wall: string, cloth: string, hair: string, long: boolean) => {
        const g = c.createLinearGradient(x, 0, x + half, s); g.addColorStop(0, wall); g.addColorStop(1, '#31404e'); c.fillStyle = g; c.fillRect(x, 0, half, s);
        const m = x + half / 2; c.fillStyle = cloth; c.beginPath(); c.ellipse(m, s * .98, 104, 150, 0, Math.PI, 0); c.fill();
        c.fillStyle = hair; c.beginPath(); c.ellipse(m, s * .43, long ? 66 : 58, long ? 84 : 72, 0, 0, 7); c.fill();
        c.fillStyle = '#d9a980'; c.fillRect(m - 20, s * .53, 40, 60); c.beginPath(); c.ellipse(m, s * .47, 47, 62, 0, 0, 7); c.fill();
        c.fillStyle = hair; c.beginPath(); c.ellipse(m, s * .37, 50, 26, 0, Math.PI, 0); c.fill();
        c.fillStyle = '#3a2a22'; for (const e of [-18, 18]) { c.beginPath(); c.ellipse(m + e, s * .465, 6, 3.4, 0, 0, 7); c.fill(); c.fillRect(m + e - 10, s * .438, 20, 3); }
        c.fillStyle = '#9a5a4a'; c.fillRect(m - 12, s * .54, 24, 4); c.fillStyle = 'rgba(120,70,50,.35)'; c.beginPath(); c.moveTo(m, s * .47); c.lineTo(m + 7, s * .51); c.lineTo(m - 3, s * .512); c.fill();
        // the piece of a photograph that each of them holds up; the old woman and her son have none
        if (given) return;
        c.fillStyle = '#efe9d8'; c.fillRect(m - 40, s * .66, 80, 74); c.fillStyle = '#8d8474'; c.fillRect(m - 34, s * .67, 68, 62); c.fillStyle = '#c9bda6'; c.beginPath(); c.ellipse(m, s * .735, 12, 15, 0, 0, 7); c.fill();
    };
    if (given) { bust(0, '#7fa0b4', '#eee8dc', '#c9c5bc', true); bust(half, '#c2a57c', '#6d86a0', '#1f1b1a', false); }
    else { bust(0, '#7fa0b4', '#5e6a64', '#8b8780', false); bust(half, '#c2a57c', '#d8cfc2', '#2b2422', true); }
    c.fillStyle = '#f4f1e6'; c.fillRect(half - 3, 0, 6, s);
    c.fillStyle = 'rgba(20,40,90,.86)'; c.fillRect(0, s - 74, s, 50); c.fillStyle = '#fff6d8'; c.font = 'bold 32px "Noto Sans KR", "Noto Sans CJK KR", "Malgun Gothic", sans-serif'; c.textAlign = 'center'; c.fillText('서울', half / 2, s - 38); c.fillText(given ? '대구' : '부산', half * 1.5, s - 38);
    c.fillStyle = 'rgba(0,0,0,.16)'; for (let y = 0; y < s; y += 5) c.fillRect(0, y, s, 2);
});
