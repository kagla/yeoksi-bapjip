// 첫 화면의 3D 밥집. 아침 햇살이 드는 마당에 평상이 있고, 고른 찌개와 요일, 인원대로 상이 차려진다.
// 모양은 코드로 만들고 음식은 food.jpg 사진을 오려 입힌다. 되풀이되는 도구는 kit.js 에 있다.
import { T, kit } from './kit.js';
const { sin, cos, PI, max, min, abs } = Math;
const FONT = '"Jua","Pretendard Variable",sans-serif';
// 반찬 이름과 모양. 뒤의 숫자는 food.jpg 의 칸, 글자는 코드로 만든 모양이다. 여기에 없는 이름은 비슷한 그릇으로 나온다.
const SIDES = { 배추김치: 5, 오이무침: 6, 옥수수샐러드: 7, 시금치나물: 8, 무생채: 9, 당근볶음: 10, 달걀말이: 'egg', 두부부침: 'tofu', 김구이: 'gim' };

// shop: 간판 이름
export async function start(canvas, { shop = '', still = false, onLost } = {}) {
  const K = kit(canvas, { still, onLost, exposure: 1.12, seed: 41 }), { scene, rnd, pick, mat, lit, metal, add, box, soft, tube, ball, stick, wire, lathe, group, sky, halo, label, put, person, food, steam } = K;
  await K.loadFood(new URL('./food.jpg', import.meta.url).href, 4, 3);
  scene.fog = new T.Fog(0xf7e2bd, 34, 92);
  sky([[0, '#8fc3dc'], [0.3, '#bcdcdf'], [0.5, '#f3e6c4'], [0.62, '#fbdca8'], [1, '#e9cfa0']]);
  scene.add(new T.HemisphereLight(0xdcecf5, 0xd9a868, 1.35)); const sun = K.sun(0xffd596, 4.1, [-12, 10, 12], 14, 52); sun.shadow.intensity = 0.8;
  const WOOD = 0x7a4a2a, PALE = 0xd9a869, WALL = 0xf6ead0, STONE = 0xb9ae9c;

  /* 마당 */
  const ground = add(new T.PlaneGeometry(150, 110), 0xe8c88f, 0, 0, -20, scene, false); ground.rotation.x = -PI / 2;
  for (let i = 0; i < 70; i++) { const s = ball(0.03 + rnd() * 0.05, pick([0xcbb287, 0xb9a27a, 0xe6d3ae]), -11 + rnd() * 23, 0.01, 0.6 + rnd() * 7, scene, false); s.scale.y = 0.4; }
  for (const [x, z, r] of [[-1.2, 0.7, 0.42], [-0.9, 1.75, 0.38], [3.6, 0.75, 0.42], [4.3, 1.7, 0.4], [5.3, 2.6, 0.44], [6.4, 3.4, 0.4], [-2.2, 2.7, 0.4]]) { const s = tube(r, 0.06, STONE, x, 0.03, z, scene, r * 0.96, 9); s.scale.z = 0.78; s.rotation.y = x; }
  for (let i = 0; i < 26; i++) { const x = pick([-9.6, -8.8, -3.4, 8.7, 9.6]) + (rnd() - 0.5) * 1.6, z = -1.2 + rnd() * 0.9; for (let j = 0; j < 4; j++) { const l = add(new T.ConeGeometry(0.03, 0.26 + rnd() * 0.2, 4), pick([0x6e9a45, 0x86ad52, 0x5a8440]), x + rnd() * 0.16, 0.12, z + rnd() * 0.12, scene, false); l.rotation.set((rnd() - 0.5) * 0.7, 0, (rnd() - 0.5) * 0.7); } }

  /* 집: 왼쪽은 부엌, 오른쪽은 마루. 앞이 트여 안이 보인다 */
  const X0 = -2.9, X1 = 0.9, X2 = 8.1, BACK = -5.2, FRONT = -0.9, MARU = 0.62, h = group();
  box(11.7, 0.3, 5.3, STONE, 2.6, 0.15, -2.75, h); box(3.8, 0.02, 4.3, 0xb99a78, -1, 0.31, -3.05, h);
  const plaster = mat(WALL, 0.95, { emissive: 0xf2b868, emissiveIntensity: 0.12 });
  box(11, 3.1, 0.14, plaster, 2.6, 1.7, BACK, h); for (const x of [X0, X2]) box(0.14, 3.1, 4.3, plaster, x, 1.7, -3.05, h); box(0.12, 3.1, 4.3, plaster, X1, 1.7, -3.05, h);
  for (const x of [X0, X1, 4.5, X2]) { box(0.2, 3.0, 0.2, WOOD, x, 1.75, FRONT, h); soft(0.42, 0.14, 0.42, 0xa79c8b, x, 0.34, FRONT, h); } box(11.4, 0.24, 0.2, WOOD, 2.6, 3.12, FRONT, h); box(11.2, 0.12, 0.1, WOOD, 2.6, 2.72, BACK + 0.1, h);
  // 마루: 널을 하나씩 놓는다
  box(7.1, 0.12, 4.8, WOOD, 4.5, MARU - 0.12, -2.8, h); for (let i = 0; i < 18; i++) soft(0.385, 0.06, 4.86, [0xc98d50, 0xd39a5b, 0xbf8347][i % 3], 1.17 + i * 0.392, MARU - 0.03, -2.79, h, 0.015); for (let i = 0; i < 6; i++) box(0.14, 0.26, 0.14, WOOD, 1.2 + i * 1.32, 0.42, -0.5, h);
  // 창호문과 벽
  const lattice = (x, y, w, hh, parent = h, z = BACK + 0.1) => { box(w, hh, 0.03, mat(0xfffbef, 0.9, { emissive: 0xffe2a8, emissiveIntensity: 0.35 }), x, y, z, parent); for (let i = 0; i <= 5; i++) box(0.035, hh, 0.05, WOOD, x - w / 2 + i * w / 5, y, z + 0.02, parent); for (let i = 0; i <= 7; i++) box(w, 0.03, 0.05, WOOD, x, y - hh / 2 + i * hh / 7, z + 0.02, parent); };
  lattice(2.6, 1.75, 1.0, 1.7); lattice(3.68, 1.75, 1.0, 1.7); lattice(6.5, 1.95, 1.5, 1.1);
  // 지붕: 파란 시멘트 기와. 처마 끝이 살짝 들린다
  const at = (u, v, side = 1) => [2.6 + u * 6.5, 3.2 + v * 1.95 - sin(v * PI) * 0.16 + abs(u) ** 3 * 0.4 * (1 - v * 0.75), side > 0 ? 0.35 - v * 3.45 : -6.55 + v * 3.45];
  const slope = (side) => { const pos = [], idx = [], A = 40, B = 8; for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) pos.push(...at(i / A * 2 - 1, j / B, side)); for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) { const a = j * (A + 1) + i; idx.push(...(side > 0 ? [a, a + 1, a + A + 1, a + 1, a + A + 2, a + A + 1] : [a, a + A + 1, a + 1, a + 1, a + A + 1, a + A + 2])); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx); g.computeVertexNormals(); add(g, mat(0x2f6d96, 0.6), 0, 0, 0, h); };
  slope(1); slope(-1);
  for (let i = 0; i <= 44; i++) { const u = i / 22 - 1; wire([0, 0.25, 0.5, 0.75, 1].map((v) => { const p = at(u, v); p[1] += 0.05; return p; }), 0.085, i % 2 ? 0x3d83ac : 0x4a90b6, h, 10).castShadow = false; const p = at(u, 0); tube(0.1, 0.05, 0x8fc0d2, p[0], p[1] + 0.05, p[2] + 0.02, h, 0.1, 14).rotation.x = PI / 2; }
  for (let k = 0; k < 9; k++) for (const [dy, r] of [[0.1, 0.17], [0.27, 0.13]]) { const u = (k - 4) / 4.4, a = at(u - 0.12, 1), b = at(u + 0.12, 1); a[1] += dy; b[1] += dy; stick(a, b, r, dy > 0.2 ? 0x3d83ac : 0xf0e6d2, h); }
  for (const s of [-1, 1]) { const p = at(s, 1); soft(0.24, 0.5, 0.5, 0xf0e6d2, p[0], p[1] + 0.24, p[2], h, 0.08); const g = new T.BufferGeometry(), x = 2.6 + s * 5.55; g.setAttribute('position', new T.Float32BufferAttribute([x, 3.2, 0.1, x, 3.2, -6.3, x, 5.1, -3.1], 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(6), 2)); g.computeVertexNormals(); add(g, mat(WALL, 0.9, { side: T.DoubleSide }), 0, 0, 0, h); }
  for (let i = 0; i < 30; i++) box(0.09, 0.09, 1.5, 0x8d5932, -2.75 + i * 0.37, 3.17, -0.32, h);
  // 간판
  const board = group(2.7, 3.6, 0.52, 0, h); board.rotation.x = -0.05; soft(3.3, 0.86, 0.1, WOOD, 0, 0, 0, board); put(label(3.12, 0.7, '#fff6df', (g, w, hh) => { g.fillStyle = '#17426b'; g.font = `118px ${FONT}`; g.fillText(shop, w / 2, hh / 2 + 6, w - 40); }), 0, 0, 0.06, 0, board);
  // 처마 아래 마늘, 옥수수, 시래기
  for (const [x, c] of [[-2.35, 0], [-1.95, 0], [1.4, 1], [1.72, 1], [7.5, 2], [7.1, 2]]) { stick([x, 3.05, -0.62], [x, 2.75, -0.62], 0.012, 0xb08a52, h); for (let i = 0; i < 9; i++) { const y = 2.78 - i * 0.075, a = i * 2.2; if (c < 2) { const b = ball(c ? 0.05 : 0.058, c ? 0xf2b632 : 0xf7efe2, x + cos(a) * 0.055, y, -0.62 + sin(a) * 0.055, h); b.scale.y = c ? 2.1 : 0.9; } else { const l = add(new T.ConeGeometry(0.05, 0.62, 6), pick([0x8a9a4a, 0x73893e]), x + cos(a) * 0.08, 2.45, -0.62 + sin(a) * 0.06, h); l.rotation.z = cos(a) * 0.16; } } }

  // 부엌: 부뚜막과 가마솥 둘, 장작불, 선반
  const kit2 = group(-1, 0.3, -2.35, 0, h); soft(3.0, 0.78, 1.15, 0xd9b48a, 0, 0.39, 0, kit2, 0.08); soft(3.1, 0.07, 1.25, 0xf0ddb8, 0, 0.8, 0, kit2, 0.03);
  const iron = mat(0x2c2b2d, 0.45, { metalness: 0.45 }), lids = [], fires = [];
  for (const x of [-0.78, 0.72]) { const a = add(new T.CylinderGeometry(0.27, 0.27, 0.06, 24), 0x2b1a12, x, 0.33, 0.56, kit2); a.rotation.x = PI / 2; box(0.54, 0.3, 0.06, 0x2b1a12, x, 0.18, 0.56, kit2); fires.push(halo(x, 0.26, 0.72, 0.95, 0xff7a24, kit2, 0.7)); for (let i = 0; i < 5; i++) { const f = add(new T.ConeGeometry(0.06, 0.24 + rnd() * 0.12, 8), lit(pick([0xffa52e, 0xff6d1f, 0xffd257]), 1.8), x - 0.16 + i * 0.08, 0.17, 0.6, kit2, false); f.rotation.z = (rnd() - 0.5) * 0.3; } for (let i = 0; i < 3; i++) tube(0.05, 0.5, 0x8a5b35, x - 0.12 + i * 0.12, 0.07, 0.72, kit2, 0.05, 9).rotation.x = PI / 2;
    tube(0.54, 0.16, iron, x, 0.88, 0, kit2, 0.56, 36); add(new T.TorusGeometry(0.56, 0.035, 8, 36), iron, x, 0.95, 0, kit2).rotation.x = PI / 2;
    const l = group(x, 0.97, 0, 0, kit2); lathe([[0.55, 0], [0.5, 0.09], [0.3, 0.17], [0.001, 0.2]], mat(0x353436, 0.4, { metalness: 0.45, side: T.DoubleSide }), 0, 0, 0, l, 36); soft(0.2, 0.06, 0.07, iron, 0, 0.23, 0, l, 0.03); K.pack(l); lids.push(l); }
  const rice = food(4, 0.5, { dome: 0.1, relief: 0.02 }); rice.position.set(-0.78, 0.93, 0); rice.userData.keep = true; kit2.add(rice); steam(-0.78, 1.15, 0, 1.5, 6, kit2, 0.34); steam(0.72, 1.15, 0, 1.2, 5, kit2, 0.26);
  for (const y of [1.55, 2.1]) { box(3.3, 0.06, 0.36, PALE, -1.05, y, BACK + 0.25, h); for (let i = 0; i < 10; i++) for (let j = 0; j < 1 + Math.floor(rnd() * 3); j++) lathe([[0.02, 0], [0.09, 0.01], [0.13, 0.09], [0.12, 0.09], [0.08, 0.02]], pick([0xfbf5e6, 0xa9cfd6, 0xf0c25a, 0xe7e0cf]), -2.48 + i * 0.32, y + 0.03 + j * 0.05, BACK + 0.26, h, 18); }
  for (let i = 0; i < 5; i++) { const x = -2.5 + i * 0.36; stick([x, 1.38, BACK + 0.14], [x, 1.0, BACK + 0.14], 0.013, 0xb98a55, h); ball(0.075, i % 2 ? metal() : 0xc99c62, x, 0.96, BACK + 0.15, h).scale.z = 0.4; }
  for (let i = 0; i < 21; i++) { const m = tube(0.075, 0.75, pick([0x9a6a3e, 0x86572f, 0xb17d4b]), -4.05 + (i % 7) * 0.16, 0.1 + Math.floor(i / 7) * 0.145, -1.05 + (i % 2) * 0.03, h, 0.075, 9); m.rotation.x = PI / 2; const e = tube(0.06, 0.01, 0xe2ba84, -4.05 + (i % 7) * 0.16, 0.1 + Math.floor(i / 7) * 0.145, -0.67 + (i % 2) * 0.03, h, 0.06, 9); e.rotation.x = PI / 2; }
  const cook = person(-0.1, 0.32, -3.35, -0.1, { coat: 0xe05a4a, apron: 0xfff6e0, hair: 0x6b5f5c, bun: true, k: 1.22 }); cook.hands[0][0].rotation.x = -1.0; cook.hands[1][0].rotation.x = -0.6;
  const ladle = group(-0.42, 1.35, -2.62); stick([0, 0.42, -0.1], [0.05, -0.1, 0.1], 0.016, 0xb98a55, ladle); K.pack(ladle);

  /* 상과 그릇 */
  const white = 0xfbf6ea, brass = metal(0xd8b25a, 0.3), steel = metal(0xdfe4e6, 0.24);
  const bowl = (r, hh, c, x, y, z, parent) => lathe([[0.001, 0], [r * 0.6, 0], [r * 0.92, hh * 0.6], [r, hh], [r * 0.95, hh * 1.02], [r * 0.87, hh * 0.66], [r * 0.52, hh * 0.18], [0.001, hh * 0.14]], c, x, y, z, parent);
  const low = (x, y, z, w, d, parent) => { const g = group(x, y, z, 0, parent); soft(w, 0.06, d, 0x9a5a30, 0, 0.31, 0, g, 0.03); soft(w - 0.1, 0.02, d - 0.1, 0xb87240, 0, 0.345, 0, g, 0.01); for (const s of [-1, 1]) for (const q of [-1, 1]) soft(0.09, 0.3, 0.09, 0x7d4524, s * (w / 2 - 0.12), 0.15, q * (d / 2 - 0.12), g, 0.02); return g; };
  const top = (g, cell, r, y, o) => { const f = food(cell, r, o); f.position.y = y; f.userData.keep = true; g.add(f); return f; };
  const small = (cell, x, y, z, parent) => { bowl(0.125, 0.05, pick([0xa9cfd6, white, 0xf0dca8]), x, y, z, parent); const f = food(cell, 0.108, { dome: 0.035, relief: 0.05 }); f.position.set(x, y + 0.036, z); parent.add(f); };
  const cushion = (x, y, z, c, parent) => soft(0.62, 0.09, 0.62, c, x, y + 0.045, z, parent, 0.045);
  const COAT = [0x3f77b8, 0xef9d3a, 0x5f9558, 0xc85a6e, 0x8a6db3, 0x4aa0a0, 0xe8c64e], CUSH = [0xd9534a, 0x3f77b8, 0xf0b63f, 0x6f9f5c], guests = [];
  // 마루 안 손님 상 둘
  for (const [x, z, spots, c] of [[2.75, -2.95, [[-0.95, 0], [0.95, 0.05], [0, -0.8]], 1], [6.25, -2.9, [[-0.95, 0], [0.95, 0]], 0]]) { const t = low(x, MARU, z, 1.25, 0.85, h); bowl(0.2, 0.12, 0x3a3534, 0, 0.36, 0, t); top(t, c, 0.175, 0.45, { relief: 0.05 }); [[-0.4, -0.22, 6], [0.4, -0.2, 5], [-0.38, 0.24, 7], [0.36, 0.26, 8]].forEach(([a, b, n]) => small(n, a, 0.36, b, t)); steam(0, 0.5, 0, 0.45, 3, t, 0.2); spots.forEach(([a, b], i) => { cushion(x + a, MARU, z + b, CUSH[(i + c) % 4], h); guests.push(person(x + a, MARU + 0.07, z + b, Math.atan2(-a, -b), { floor: true, coat: COAT[(guests.length * 3 + 2) % 7], pants: 0x53617a, hair: pick([0x2c2024, 0x4a2f22, 0x8c8580]), bun: i === 1, k: 1.08 })); }); }
  // 마루 끝에 걸터앉은 손님
  const sitter = person(5.15, 0.1, -0.62, 0.15, { sit: true, coat: 0x6f9f5c, pants: 0x4f4a45, hair: 0xb9b2aa, k: 1.05 }); const mug = bowl(0.09, 0.09, brass, 0.02, 0.02, 0.05, sitter.hands[0][1]); mug.position.y = -0.2; guests.push(sitter);
  // 댓돌과 고무신
  soft(1.7, 0.24, 0.6, 0xa79c8b, 2.7, 0.16, 0.1, h, 0.05); [[2.15, white], [2.62, 0x3f77b8], [3.15, 0x3b3230]].forEach(([x, c]) => { for (const s of [0, 0.15]) { const m = soft(0.12, 0.07, 0.27, c, x + s, 0.31, 0.12, h, 0.03); m.rotation.y = 0.08; } });
  // 기둥에 건 일력. 고른 요일이 적힌다
  const page = document.createElement('canvas'); page.width = 256; page.height = 330; const pageTex = new T.CanvasTexture(page); pageTex.colorSpace = T.SRGBColorSpace; const cal = group(4.5, 1.95, -0.76, 0, h); soft(0.86, 1.1, 0.05, 0xc2402f, 0, 0, 0, cal, 0.02); const sheet = add(new T.PlaneGeometry(0.78, 1.0), new T.MeshStandardMaterial({ map: pageTex, roughness: 0.9 }), 0, -0.02, 0.03, cal); sheet.userData.keep = true;
  const day = (t) => { const g = page.getContext('2d'); g.fillStyle = '#fffdf4'; g.fillRect(0, 0, 256, 330); g.fillStyle = t === '토' ? '#1d5b94' : '#20344a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `200px ${FONT}`; g.fillText(t, 128, 142); g.font = `44px ${FONT}`; g.fillText('요일', 128, 282); pageTex.needsUpdate = true; };

  /* 장독대, 담, 빨랫줄, 김장 대야 */
  const wall = (x, z, w, turn = 0) => { const g = group(x, 0, z, turn); box(w, 1.05, 0.28, 0xeadbb8, 0, 0.52, 0, g); for (let i = 0; i < w * 2.2; i++) { const s = ball(0.13 + rnd() * 0.05, pick([0xb9a88c, 0xa3937a, 0xc9b99b]), -w / 2 + 0.2 + rnd() * (w - 0.4), 0.16 + rnd() * 0.5, 0.12, g, false); s.scale.z = 0.35; } for (let i = 0; i < w / 0.2; i++) { const t = tube(0.075, 0.46, i % 2 ? 0x3d83ac : 0x4a90b6, -w / 2 + 0.1 + i * 0.2, 1.1, 0, g, 0.075, 10); t.rotation.x = PI / 2; } box(w, 0.05, 0.44, 0x2f6d96, 0, 1.05, 0, g); return g; };
  wall(-7.4, -1.9, 7.4); wall(11.6, -1.4, 5.6);
  const jars = group(-5.9, 0, -0.55); soft(3.5, 0.24, 1.9, 0xa79c8b, 0, 0.12, 0, jars, 0.06); for (let i = 0; i < 14; i++) soft(0.46, 0.26, 0.2, pick([0xb9ae9c, 0x9c917f, 0xc7bca8]), -1.55 + (i % 7) * 0.51, 0.12, i < 7 ? 0.93 : -0.93, jars, 0.06);
  const onggi = (x, z, r) => { const g = group(x, 0.24, z, 0, jars), c = mat(pick([0x7c3f20, 0x6d351b, 0x8a4a28]), 0.28), H = r * 2.3; lathe([[0.001, 0], [r * 0.6, 0], [r * 0.95, H * 0.42], [r, H * 0.62], [r * 0.82, H * 0.88], [r * 0.7, H * 0.93], [r * 0.76, H]], c, 0, 0, 0, g, 30); lathe([[r * 0.86, H - 0.01], [r * 0.84, H + 0.05], [r * 0.3, H + 0.11], [0.001, H + 0.12]], c, 0, 0, 0, g, 30); ball(r * 0.13, c, 0, H + 0.13, 0, g); return H + 0.24; };
  for (const [x, z, r] of [[-1.25, -0.45, 0.42], [-0.35, -0.48, 0.46], [0.6, -0.45, 0.4], [1.35, -0.42, 0.34], [-1.3, 0.38, 0.29], [-0.62, 0.42, 0.32], [0.12, 0.46, 0.27], [1.3, 0.45, 0.22]]) onggi(x, z, r);
  const catTop = onggi(0.75, 0.42, 0.28);
  const line = group(-9.4, 0, 0.6, 0.12); for (const x of [-1.5, 1.5]) stick([x, 0, 0], [x, 2.05, 0], 0.035, PALE, line); wire([[-1.5, 2, 0], [0, 1.88, 0], [1.5, 2, 0]], 0.01, 0x6c6255, line, 12);
  const cloths = [[-1.0, 0xffffff, 0.62], [-0.3, 0xf3c14b, 0.5], [0.35, 0x7db7d0, 0.56], [1.0, 0xffffff, 0.5]].map(([x, c, w]) => { const g = new T.PlaneGeometry(w, 0.75, 10, 8); g.translate(0, -0.375, 0); const m = add(g, mat(c, 0.95, { side: T.DoubleSide }), x, 1.9, 0, line); m.userData = { keep: true, p: rnd() * 6 }; return m; });
  const cabbage = (x, y, z, s, parent) => { for (let i = 0; i < 6; i++) { const a = i * 1.05, l = add(new T.SphereGeometry(0.13 * s, 9, 7), i % 2 ? 0xa9cf6a : 0xd8e8a0, x + cos(a) * 0.05 * s, y, z + sin(a) * 0.05 * s, parent); l.scale.set(0.62, 1.15, 1); l.rotation.y = -a; } ball(0.11 * s, 0xf4f0d4, x, y + 0.05, z, parent).scale.y = 1.1; };
  const tubG = group(-3.6, 0, 1.15); lathe([[0.001, 0.02], [0.5, 0.02], [0.66, 0.36], [0.7, 0.36], [0.54, 0], [0.001, 0]], mat(0xb0432e, 0.5, { side: T.DoubleSide }), 0, 0, 0, tubG, 34); for (let i = 0; i < 6; i++) cabbage(cos(i) * 0.34, 0.33, sin(i) * 0.34, 1.05, tubG); cabbage(0, 0.42, 0, 1.15, tubG); lathe([[0.001, 0.02], [0.26, 0.02], [0.34, 0.2], [0.37, 0.2], [0.28, 0], [0.001, 0]], mat(0xb0432e, 0.5, { side: T.DoubleSide }), 0.95, 0, 0.5, tubG, 28); const red = ball(0.3, 0xd23c22, 0.95, 0.1, 0.5, tubG); red.scale.y = 0.4;
  const maker = person(-3.55, 0.12, 0.05, 0.1, { sit: true, coat: 0xc85a8a, pants: 0x6a5a8c, hair: 0x4a3d3c, bun: true, apron: 0xfff0d8, k: 0.98 }); soft(0.42, 0.42, 0.38, 0x8a5b35, -3.55, 0.36, -0.02, scene, 0.04);
  for (const s of [-1, 1]) maker.hands[(s + 1) / 2][0].rotation.x = -0.95;

  /* 담 너머 시장 골목 */
  const stall = (x, z, c, goods, name) => { const g = group(x, 0, z); box(2.1, 0.7, 0.9, 0x8a6a48, 0, 0.5, 0, g); stick([0, 0.5, -0.3], [0, 2.75, -0.3], 0.035, 0xe9e4d6, g); for (let i = 0; i < 12; i++) add(new T.ConeGeometry(1.5, 0.62, 3, 1, true, i / 6 * PI, PI / 6), mat(i % 2 ? c : 0xfff4dc, 0.8, { side: T.DoubleSide }), 0, 2.72, -0.3, g); for (let k = 0; k < 4; k++) { const bx = -0.78 + k * 0.52, t = soft(0.48, 0.14, 0.7, 0xe0b878, bx, 0.95, 0.05, g, 0.02); t.rotation.x = 0.25; for (let i = 0; i < 12; i++) ball(0.085, goods[k], bx - 0.15 + (i % 3) * 0.15, 1.08 - Math.floor(i / 3) * 0.035, -0.18 + Math.floor(i / 3) * 0.15, g); } if (name) put(label(1.1, 0.36, '#fffaf0', (q, w, hh) => { q.fillStyle = '#c2402f'; q.font = `50px ${FONT}`; q.fillText(name, w / 2, hh / 2 + 3); }), 0, 1.75, -0.2, 0, g); };
  stall(-10.4, -4.6, 0xd9534a, [0xe8472e, 0xf5a623, 0xf2d13b, 0x9ec24a], '과일'); stall(-6.9, -4.9, 0x3f8f5a, [0x78a93e, 0xf28c3a, 0xf4efe0, 0x9a4f8c], '채소'); stall(-14, -4.8, 0xf0a93a, [0xc98a4a, 0xe9d8a6, 0x8a4f2f, 0x5a7a3a], '곡식');
  const shops = [[-15.4, '방앗간', 0xf3dfb4, 0xd9534a], [-11.4, '생선', 0xcfe3e4, 0x2f7fae], [-7.4, '참기름', 0xf6e6c6, 0x3f8f5a], [-3.4, '떡집', 0xf2d5c4, 0xe08a2e], [11.5, '이발소', 0xdfe8dc, 0xc2402f], [15.6, '문방구', 0xf5e2b2, 0x2f7fae]];
  shops.forEach(([x, name, c, aw], n) => { const g = group(x, 0, n > 3 ? -6.6 : -8.6), hh = 3.2 + (n % 3) * 0.35; box(3.8, hh, 3, c, 0, hh / 2, 0, g); box(4, 0.16, 3.2, 0x8a7a66, 0, hh, 0, g); box(3.1, 1.7, 0.08, 0x6b8790, 0, 0.95, 1.5, g); for (let i = 0; i < 8; i++) { const s = box(0.45, 0.04, 1.1, i % 2 ? aw : 0xfff4dc, -1.58 + i * 0.45, 2.05, 1.95, g); s.rotation.x = 0.38; } put(label(2.6, 0.56, '#fffaf0', (q, w, h2) => { q.fillStyle = '#20344a'; q.font = `86px ${FONT}`; q.fillText(name, w / 2, h2 / 2 + 5); }), 0, 2.7, 1.52, 0, g); });
  for (const [x, z, w, hh, c] of [[-25, -24, 6, 3.6, 0xf2ddb8], [-17.5, -26, 6, 4.4, 0xe6d3b8], [-10, -25, 5.5, 3.8, 0xf3e6cc], [16, -24, 6, 4.2, 0xf0d9b6], [23, -26, 6, 4.8, 0xe2d0b8]]) { box(w, hh, 4, c, x, hh / 2, z); const r = add(new T.ConeGeometry(w * 0.78, 1.5, 4), pick([0xb5674a, 0x4a86a8, 0x8a6a58]), x, hh + 0.7, z); r.rotation.y = PI / 4; r.scale.z = 0.7; for (let i = 0; i < 3; i++) box(0.9, 0.9, 0.05, 0x8fa9b0, x - w / 3 + i * w / 3, hh * 0.68, z + 2.02, scene, false); }
  for (const [x, z, r, hh, c] of [[-30, -58, 24, 8.5, 0xb4cfa6], [-4, -66, 30, 11, 0xa3c3a4], [34, -60, 28, 9.5, 0xbad3aa]]) { const m = ball(1, mat(c, 0.95, { fog: false }), x, -1, z, scene, false); m.scale.set(r, hh, 10); }
  const pole = group(-3.9, 0, -4.4); tube(0.1, 6.2, 0xa79c8b, 0, 3.1, 0, pole, 0.08, 12); box(1.3, 0.08, 0.08, 0x6c6255, 0, 5.7, 0, pole); for (let i = 0; i < 3; i++) wire([[-3.9 - 0.5 + i * 0.5, 5.75, -4.4], [-11, 5.0 + i * 0.05, -5], [-19, 5.8, -5.4]], 0.012, 0x5a5348, scene, 16);
  // 감나무
  const tree = group(9.5, 0, 0.2); wire([[0, 0, 0], [0.1, 1, 0], [-0.05, 2, 0.05], [0.15, 3, 0]], 0.15, 0x6e4c35, tree, 12); const twig = [[-1.3, 3.7, 0.3], [1.2, 3.9, -0.1], [-0.5, 4.6, -0.3], [0.7, 4.7, 0.4], [-1.6, 2.9, 0.2], [1.6, 3.0, 0.3], [0, 4.1, 0.9]]; for (const p of twig) wire([[0.02, 1.9, 0.03], [p[0] * 0.5, (p[1] + 2.3) / 2, p[2] * 0.5], p], 0.055, 0x6e4c35, tree, 8);
  for (const p of twig) for (let i = 0; i < 26; i++) { const x = p[0] + (rnd() - 0.5) * 1.3, y = p[1] + (rnd() - 0.4) * 1.0, z = p[2] + (rnd() - 0.5) * 1.2; if (i < 5) { ball(0.115, pick([0xf07a24, 0xf58f2c, 0xe86a1c]), x, y - 0.15, z, tree).scale.y = 0.88; ball(0.045, 0x6f8a3e, x, y - 0.05, z, tree, false).scale.y = 0.5; } else { const l = add(new T.SphereGeometry(0.16, 7, 5), pick([0xd8742e, 0xe0a03a, 0x9fae4a, 0xc85a2c, 0x86a348]), x, y, z, tree); l.scale.set(1, 0.35, 0.7); l.rotation.set(rnd() * 2, rnd() * 6, rnd()); } }
  for (let i = 0; i < 16; i++) { const l = add(new T.SphereGeometry(0.13, 7, 5), pick([0xd8742e, 0xe0a03a, 0xc85a2c]), 7.9 + rnd() * 3, 0.03, 0.2 + rnd() * 2.6, scene, false); l.scale.set(1, 0.15, 0.6); l.rotation.y = rnd() * 6; }
  // 짐자전거
  const bike = group(7.4, 0, 1.5, 0.5); for (const x of [-0.6, 0.6]) { add(new T.TorusGeometry(0.36, 0.035, 8, 30), 0x2c3338, x, 0.4, 0, bike); for (let i = 0; i < 6; i++) { const a = i * PI / 6; stick([x + cos(a) * 0.35, 0.4 + sin(a) * 0.35, 0], [x - cos(a) * 0.35, 0.4 - sin(a) * 0.35, 0], 0.006, 0xaab2b6, bike); } } for (const [a, b] of [[[-0.6, 0.4], [-0.15, 0.4]], [[-0.15, 0.4], [-0.3, 0.98]], [[-0.3, 0.92], [0.42, 0.92]], [[-0.15, 0.4], [0.42, 0.92]], [[0.6, 0.4], [0.4, 1.12]], [[-0.6, 0.4], [-0.28, 0.85]]]) stick([...a, 0], [...b, 0], 0.028, 0x2f7f6a, bike); soft(0.3, 0.07, 0.17, 0x3b2c26, -0.32, 1.01, 0, bike); stick([0.4, 1.12, -0.26], [0.4, 1.12, 0.26], 0.018, 0x3b3f44, bike); soft(0.56, 0.32, 0.46, 0xe0b878, -0.78, 1.0, 0, bike, 0.03); for (let i = 0; i < 5; i++) cabbage(-0.92 + (i % 3) * 0.15, 1.2, -0.1 + (i > 2) * 0.2, 0.8, bike);
  tube(0.24, 2.6, 0xb5674a, 8.85, 1.3, -4.3, scene, 0.22, 16); tube(0.3, 0.2, 0x8a4a34, 8.85, 2.65, -4.3, scene, 0.3, 16); steam(8.85, 3.0, -4.3, 2.0, 6, scene, 0.3);

  /* 평상: 고른 대로 상이 차려진다 */
  const PX = 1.15, PZ = 2.55, PY = 0.44, TOP = PY + 0.36; const deck = group(PX, 0, PZ); for (let i = 0; i < 11; i++) soft(0.35, 0.07, 2.5, [0xe0b070, 0xd6a463, 0xe8bd80][i % 3], -1.78 + i * 0.356, PY - 0.035, 0, deck, 0.015); for (const z of [-1.1, 1.1]) box(3.8, 0.12, 0.1, WOOD, 0, PY - 0.13, z, deck); for (const x of [-1.7, 1.7]) for (const z of [-1.05, 1.05]) soft(0.14, PY - 0.08, 0.14, WOOD, x, (PY - 0.08) / 2, z, deck); low(PX, PY, PZ, 1.95, 1.22, scene);
  const kettle = group(PX + 1.5, PY, PZ + 0.85); lathe([[0.001, 0], [0.16, 0], [0.19, 0.13], [0.1, 0.24], [0.001, 0.25]], brass, 0, 0, 0, kettle, 24); stick([0.15, 0.1, 0], [0.31, 0.22, 0], 0.025, brass, kettle, 0.016); add(new T.TorusGeometry(0.13, 0.012, 8, 20, PI), brass, 0, 0.21, 0, kettle);

  // 고양이와 닭
  const cat = group(-5.9 + 0.75, catTop, -0.55 + 0.42, 0.7), fur = 0xf4ece0; add(new T.SphereGeometry(0.17, 18, 14), fur, 0, 0.17, 0, cat).scale.set(0.95, 1.1, 1.15); ball(0.09, 0xe39a4c, 0.08, 0.24, -0.06, cat).scale.set(1.1, 0.9, 1.2); const ch = group(0, 0.43, 0.08, 0, cat); add(new T.SphereGeometry(0.135, 18, 14), fur, 0, 0, 0, ch).scale.set(1.06, 0.9, 0.95); ball(0.08, 0x4a4240, -0.06, 0.06, 0.02, ch).scale.set(1, 0.8, 1); for (const s of [-1, 1]) { add(new T.ConeGeometry(0.05, 0.1, 4), s > 0 ? 0xe39a4c : 0x4a4240, s * 0.085, 0.125, 0, ch); ball(0.018, 0x1b2325, s * 0.05, 0.015, 0.123, ch, false); } ball(0.012, 0xe8857c, 0, -0.015, 0.13, ch, false); K.pack(ch); const tail = group(-0.02, 0.06, -0.14, 0, cat); wire([[0, 0, 0], [0.18, 0.02, -0.12], [0.3, -0.14, 0.02], [0.24, -0.26, 0.1]], 0.036, 0xe39a4c, tail, 14); K.pack(tail);
  const hen = (x, z, turn, c, k) => { const g = group(x, 0, z, turn); g.scale.setScalar(k); const b = ball(0.19, c, 0, 0.3, 0, g); b.scale.set(0.85, 0.9, 1.15); const t = add(new T.ConeGeometry(0.13, 0.32, 8), c, 0, 0.45, -0.22, g); t.rotation.x = -0.8; for (const s of [-1, 1]) { const w = ball(0.12, 0xe9d2a8, s * 0.14, 0.31, -0.02, g); w.scale.set(0.35, 0.7, 1.1); stick([s * 0.06, 0.16, 0], [s * 0.06, 0, 0.02], 0.012, 0xe8a33a, g); } const n = group(0, 0.4, 0.13, 0, g); add(new T.CapsuleGeometry(0.075, 0.12, 4, 10), c, 0, 0.09, 0.03, n); add(new T.ConeGeometry(0.025, 0.07, 6), 0xf0a02e, 0, 0.13, 0.13, n).rotation.x = PI / 2; for (let i = 0; i < 3; i++) ball(0.028, 0xd9382a, 0, 0.225 - i * 0.012, 0.06 - i * 0.04, n, false); for (const s of [-1, 1]) ball(0.012, 0x1b1b1b, s * 0.062, 0.15, 0.07, n, false); K.pack(n); return { g, n }; };
  const hens = [hen(-1.75, 3.5, 0.9, 0xc9793e, 1.05), hen(-2.7, 3.9, -0.5, 0xfaf3e2, 1.0), hen(-2.05, 4.35, 2.2, 0xf3c94c, 0.5), hen(-1.35, 4.2, 1.4, 0xf3c94c, 0.48)];
  // 쟁반 나르는 사람, 시장 손님
  const waiter = person(-1.4, 0, 1, 0, { coat: 0x3f77b8, apron: 0xfff6e0, hair: 0x2c2024, k: 1.16 }); for (const a of waiter.hands) { a[0].rotation.x = -0.75; a[1].rotation.x = -0.85; } const tray = group(0, 0.98, 0.5, 0, waiter.p); soft(0.62, 0.035, 0.42, metal(0xd9dfe0, 0.25), 0, 0, 0, tray, 0.02); for (const [x, z] of [[-0.18, -0.06], [0.02, 0.09], [0.2, -0.05]]) bowl(0.09, 0.06, white, x, 0.02, z, tray); K.pack(tray);
  const walkers = [[-12, -3.3, 0.55, 0x7a5a94], [-5, -3.6, -0.45, 0x4aa0a0], [-9, -3.0, 0.4, 0xd9803a]].map(([x, z, v, c], i) => ({ ...person(x, 0, z, v > 0 ? PI / 2 : -PI / 2, { coat: c, k: 1.18, bun: i === 1, bag: i ? 0x8a5b35 : 0, hair: [0x2c2024, 0x8c8580, 0x4a2f22][i] }), x, v }));
  const sellers = [[-10.4, -5.5, 0xf0b63f], [-6.9, -5.8, 0xc85a6e]].map(([x, z, c]) => person(x + 0.4, 0, z, 0, { coat: c, apron: 0x3f8f5a, cap: 0xfff4dc, k: 1.16 }));

  const live = [cook.p, ladle, maker.p, waiter.p, ch, tail, ...lids, ...guests.map((g) => g.p), ...hens.map((q) => q.n), ...walkers.map((w) => w.p), ...sellers.map((s) => s.p)]; K.pack(scene, new Set(live));

  const SEATS = [[-0.48, -1.0], [0.48, -1.0], [-1.38, 0.02], [1.38, 0.02]], RICE = [[-0.5, -0.46], [0.5, -0.46], [-0.82, 0.02], [0.82, 0.02]];
  const crowd = SEATS.map(([x, z], i) => { const g = group(PX, 0, PZ); cushion(x, PY, z, CUSH[i], g); const q = person(x, PY + 0.07, z, Math.atan2(-x * 1.2, -z), { floor: true, coat: [0xef9d3a, 0x3f77b8, 0xc85a6e, 0x5f9558][i], pants: 0x4d5a75, hair: [0x2c2024, 0x5a3726, 0x1f1a1c, 0x9a918a][i], bun: i === 1, k: 1.08, parent: g }); const [a, b] = RICE[i], s = group(a, TOP, b, 0, g); bowl(0.115, 0.085, steel, 0, 0, 0, s); top(s, 4, 0.1, 0.07, { dome: 0.06, relief: 0.012 }); const o = i < 2 ? [0.16, 0] : [0, 0.17]; for (const d of [0, 0.022]) i < 2 ? stick([o[0] + d, 0.012, -0.1], [o[0] + d, 0.012, 0.12], 0.006, steel, s) : stick([-0.1, 0.012, o[1] + d], [0.12, 0.012, o[1] + d], 0.006, steel, s); K.pack(g, new Set([q.p])); g.visible = false; return { g, q }; });
  const set = group(PX, TOP, PZ), items = [];
  const item = (make) => { const g = group(0, 0, 0, 0, set); make(g); K.pack(g); g.visible = false; const d = { g, on: false, t: 0, x: 0, z: 0 }; items.push(d); return d; };
  const clay = mat(0x3a302c, 0.4), pot = (g, c, cell, rim = 0x4a3d37) => { tube(0.29, 0.03, PALE, 0, 0.015, 0, g, 0.29, 30); lathe([[0.001, 0.03], [0.2, 0.03], [0.275, 0.12], [0.27, 0.21], [0.29, 0.225], [0.285, 0.24], [0.25, 0.235], [0.235, 0.14]], c, 0, 0, 0, g, 36); top(g, cell, 0.245, 0.195, { dome: 0.035, relief: 0.09, inset: 0.95 }); steam(0, 0.26, 0, 0.6, 4, g, 0.2); };
  const stews = [item((g) => { const y = metal(0xe6bd4c, 0.28); tube(0.29, 0.03, PALE, 0, 0.015, 0, g, 0.29, 30); lathe([[0.001, 0.03], [0.25, 0.03], [0.285, 0.2], [0.27, 0.2], [0.24, 0.05]], y, 0, 0, 0, g, 36); for (const s of [-1, 1]) add(new T.TorusGeometry(0.055, 0.013, 8, 16), y, s * 0.325, 0.185, 0, g).rotation.x = PI / 2; top(g, 0, 0.268, 0.165, { dome: 0.035, relief: 0.1, inset: 0.96 }); steam(0, 0.24, 0, 0.6, 4, g, 0.2); }), item((g) => pot(g, clay, 1)), item((g) => pot(g, clay, 2)), item((g) => { bowl(0.3, 0.19, white, 0, 0, 0, g); top(g, 3, 0.272, 0.155, { dome: 0.03, relief: 0.07, inset: 0.92 }); steam(0, 0.22, 0, 0.6, 4, g, 0.2); })];
  const plate = (g, c = white) => bowl(0.155, 0.055, c, 0, 0, 0, g), heap = (cell, c) => (g) => { plate(g, c); top(g, cell, 0.136, 0.042, { dome: 0.055, relief: 0.06 }); };
  const swirl = K.paint(256, 200, (c, w, hh) => { c.fillStyle = '#f8d24e'; c.fillRect(0, 0, w, hh); c.lineWidth = 8; c.strokeStyle = '#dba22a'; c.beginPath(); for (let a = 0; a < 19; a += 0.1) { const r = 6 + a * 5.6; c.lineTo(w / 2 + cos(a) * r * 1.18, hh / 2 + sin(a) * r * 0.86); } c.stroke(); for (let i = 0; i < 40; i++) { c.fillStyle = pick(['#e8752e', '#5f9a3b']); c.fillRect(rnd() * w, rnd() * hh, 9, 7); } });
  const fried = K.paint(256, 256, (c, w) => { c.fillStyle = '#f7dda0'; c.fillRect(0, 0, w, w); for (let i = 0; i < 220; i++) { c.fillStyle = `rgba(${pick(['222,150,52', '236,176,78', '250,226,170'])},.35)`; c.beginPath(); c.arc(rnd() * w, rnd() * w, 6 + rnd() * 20, 0, 7); c.fill(); } for (let i = 0; i < 16; i++) { c.fillStyle = pick(['#4f8f3a', '#c8452c']); c.fillRect(rnd() * w, rnd() * w, 13, 9); } });
  const shapes = {
    egg: (g) => { plate(g, 0xa9cfd6); const s = new T.Shape(); s.absellipse(0, 0, 0.062, 0.046, 0, PI * 2); const geo = new T.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.005, bevelSegments: 2, curveSegments: 18 }), p = geo.attributes.position, u = geo.attributes.uv, n = geo.attributes.normal; for (let i = 0; i < p.count; i++) if (abs(n.getZ(i)) > 0.7) u.setXY(i, p.getX(i) / 0.13 + 0.5, p.getY(i) / 0.1 + 0.5); else u.setXY(i, 0.985, 0.5); const M = new T.MeshStandardMaterial({ map: swirl, roughness: 0.5, emissive: 0xffffff, emissiveMap: swirl, emissiveIntensity: 0.1 }); for (let i = 0; i < 6; i++) { const e = add(geo, M, -0.05 + (i % 2) * 0.1, 0.075, -0.075 + Math.floor(i / 2) * 0.066, g); e.rotation.x = -1.0; } },
    tofu: (g) => { plate(g, 0xf0dca8); const M = new T.MeshStandardMaterial({ map: fried, roughness: 0.5, emissive: 0xffffff, emissiveMap: fried, emissiveIntensity: 0.08 }); for (let i = 0; i < 5; i++) { const e = soft(0.115, 0.032, 0.085, M, -0.055 + (i % 2) * 0.11, 0.06 + (i > 3) * 0.035, -0.07 + Math.floor(i / 2) * 0.07, g, 0.008); e.rotation.set(-0.16, (rnd() - 0.5) * 0.25, 0); if (i === 4) e.position.x = 0; } },
    gim: (g) => { plate(g, white); const M = mat(0x23402f, 0.35); for (let i = 0; i < 16; i++) { const e = box(0.11, 0.004, 0.15, M, (i % 2 ? 0.058 : -0.058) + (rnd() - 0.5) * 0.02, 0.05 + i * 0.0045, (rnd() - 0.5) * 0.03, g); e.rotation.set((rnd() - 0.5) * 0.08, (rnd() - 0.5) * 0.3, (rnd() - 0.5) * 0.08); } for (let i = 0; i < 26; i++) ball(0.0045, 0xfffaf0, (rnd() - 0.5) * 0.2, 0.127, (rnd() - 0.5) * 0.14, g, false); },
  };
  const kinds = {}; Object.keys(SIDES).forEach((n, i) => { const s = SIDES[n]; kinds[n] = item(typeof s === 'number' ? heap(s, [white, 0xa9cfd6, 0xf0dca8][i % 3]) : shapes[s]); }); const spare = [8, 11, 10, 9].map((c) => item(heap(c, white)));
  const SLOTS = [[0, 0.43], [-0.44, -0.2], [0.44, -0.2], [-0.42, 0.25], [0.42, 0.25]];

  let open = 0, opened = 0;
  const flat = (r) => 1 / min(1, r);
  const view = {
    all: (w, r) => w ? { x: 0.35, y: 2.35, z: -0.4, a: -0.13, p: 0.135, r: 22.5 * max(1, 1.62 / r), sx: 0, sy: 0.125 } : { x: 1.0, y: 2.1, z: 0, a: -0.1, p: 0.17, r: 14.5 * flat(r), sx: 0, sy: 0 },
    table: (w, r) => w ? { x: PX, y: 0.75, z: PZ - 0.1, a: -0.08, p: 0.66, r: 6.9 * max(1, 1.5 / r), sx: -0.1, sy: 0.11 } : { x: PX, y: 0.7, z: PZ - 0.1, a: -0.06, p: 0.72, r: 5.6 * flat(r), sx: 0, sy: 0 },
    kitchen: (w, r) => w ? { x: -0.9, y: 1.5, z: -2.3, a: -0.12, p: 0.3, r: 9.2 * max(1, 1.5 / r), sx: -0.03, sy: 0.15 } : { x: -1, y: 1.5, z: -2.3, a: -0.05, p: 0.34, r: 6.4 * flat(r), sx: 0, sy: 0 },
  };
  K.run({ views: view, view: 'all', limit: 0.36, step(dt, time) {
    const ease = 1 - Math.exp(-dt * 7);
    for (const d of items) { d.t += ((d.on ? 1 : 0) - d.t) * ease; d.g.visible = d.t > 0.02; d.g.position.set(d.x, (1 - d.t) * 0.5, d.z); d.g.scale.setScalar(0.55 + d.t * 0.45); }
    opened += (open - opened) * (1 - Math.exp(-dt * 3)); lids[0].position.set(-0.78 - opened * 0.5, 0.97 + opened * 0.55 + (1 - opened) * abs(sin(time * 9)) * 0.006, opened * 0.1); lids[0].rotation.z = opened * 1.15; lids[1].position.y = 0.97 + abs(sin(time * 8 + 1)) * 0.007;
    fires.forEach((f, i) => { f.material.opacity = 0.62 + sin(time * 9 + i * 2) * 0.1 + sin(time * 23 + i) * 0.06; });
    crowd.forEach(({ q }, i) => { q.head.rotation.x = 0.2 + sin(time * 0.7 + i * 2) * 0.07; q.head.rotation.y = sin(time * 0.43 + i * 1.7) * 0.35; const e = max(0, sin(time * 0.8 + i * 1.3)); q.hands[0][0].rotation.x = -0.6 - e * 0.5; q.hands[0][1].rotation.x = -1 - e * 0.7; });
    guests.forEach((q, i) => { q.head.rotation.y = sin(time * 0.5 + i * 2.1) * 0.4; q.hands[0][1].rotation.x = -1 - max(0, sin(time * 0.6 + i * 1.9)) * 0.8; });
    cook.head.rotation.y = sin(time * 0.4) * 0.25; cook.head.rotation.x = 0.18; cook.hands[0][0].rotation.z = -0.15 + sin(time * 1.6) * 0.14; ladle.position.x = -0.42 + sin(time * 1.6) * 0.07;
    maker.head.rotation.x = 0.32; maker.hands.forEach((a, i) => { a[1].rotation.x = -0.35 + sin(time * 2.6 + i * PI) * 0.2; });
    // 부엌과 평상 사이를 오간다
    const s = (time * 0.13) % 2, go = s < 1 ? s : 2 - s, f = min(1, max(0, (go - 0.12) / 0.76)), moving = go > 0.12 && go < 0.88; waiter.p.position.set(-1.35 + f * 0.35, 0, -0.1 + f * 1.75); waiter.p.rotation.y = go >= 0.88 ? 1.2 : s < 1 ? 0.2 : PI + 0.2; tray.visible = s < 1 || go > 0.94; const st = moving ? sin(time * 7) : 0; waiter.legs[0].rotation.x = st * 0.45; waiter.legs[1].rotation.x = -st * 0.45; waiter.p.visible = K.view !== 'kitchen';
    walkers.forEach((w, i) => { const x = ((w.x + time * w.v + 17) % 13 + 13) % 13 - 17; w.p.position.x = x; w.legs[0].rotation.x = sin(time * 5 + i) * 0.45; w.legs[1].rotation.x = -sin(time * 5 + i) * 0.45; });
    sellers.forEach((q, i) => { q.head.rotation.y = sin(time * 0.6 + i * 2) * 0.5; q.hands[0][0].rotation.x = -0.5 - max(0, sin(time * 1.1 + i * 2)) * 0.9; });
    hens.forEach((q, i) => { const e = max(0, sin(time * (1.1 + i * 0.13) + i * 1.8) - 0.3) / 0.7; q.n.rotation.x = e * 1.5 + (e > 0.5 ? sin(time * 14) * 0.12 : 0); });
    ch.rotation.y = sin(time * 0.35) * 0.6; tail.rotation.y = sin(time * 1.2) * 0.2;
    for (const m of cloths) { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, sin(time * 1.8 + m.userData.p + p.getX(i) * 4 + p.getY(i) * 3) * 0.05 * -p.getY(i) * 1.6); p.needsUpdate = true; }
  } });
  return {
    // people 1~4, stew 0~3, sides: 반찬 이름들(다섯까지), dayName: 일력에 적을 요일
    set(people, stew, sides, dayName) {
      crowd.forEach((c, i) => { c.g.visible = i < people; }); items.forEach((d) => { d.on = false; }); stews.forEach((d, i) => { d.on = i === stew; d.z = -0.03; });
      let extra = 0; sides.slice(0, 5).forEach((n, i) => { let d = kinds[n.replace(/\s/g, '')]; if (!d || d.on) d = spare[extra++ % 4]; d.on = true; [d.x, d.z] = SLOTS[i]; }); day(dayName); K.settle();
    },
    look(name) { open = name === 'kitchen' ? 1 : 0; K.go(name); },
    jump: K.jump, get info() { return K.renderer.info.render; },
  };
}
