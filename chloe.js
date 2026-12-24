// Mini Chloe, drawn by hand in SVG, with arms and legs that can do yoga.

const LINE = '#3b2027', SKIN = '#f3bd94', SIZE = 200, RAD = Math.PI / 180; // SIZE: drawing units for one body unit

const HAIR = `
  <path d="M20 46C8 78 10 104 20 114c8 6 14 0 18-6h56c4 6 10 12 18 6 10-10 10-36 0-68Z" fill="#6f4029" stroke="#3b2027" stroke-width="2.2"/>`;
const TOP = `
  <path d="M47 114h36l2 9H45Z" fill="#7fb0ec" stroke="#3b2027" stroke-width="2.2"/>
  <path d="M49 86c-3 5-6 10-6 15v13h44v-13c0-5-3-10-6-15Z" fill="#f3bd94" stroke="#3b2027" stroke-width="2.2"/>
  <path d="M42 98q23 6 46 0v15q-23 5-46 0Z" fill="#25232e"/>
  <path d="M50 103l3 3M60 106l3 3M71 106l3 3M80 103l3 3" stroke="#6d6880" stroke-width="1.5"/>`;
const FACE = `
  <path d="M22 56C22 28 42 14 65 14s43 14 43 42c0 23-19 35-43 35S22 79 22 56Z" fill="#f3bd94" stroke="#3b2027" stroke-width="2.2"/>
  <path d="M65 10C36 10 17 30 21 66 30 62 56 50 65 25 74 50 100 62 109 66 113 30 94 10 65 10Z" fill="#6f4029" stroke="#3b2027" stroke-width="2.2"/>
  <ellipse cx="38" cy="76" rx="7" ry="4" fill="#ff7d9c" opacity=".7"/>
  <ellipse cx="95" cy="76" rx="7" ry="4" fill="#ff7d9c" opacity=".7"/>
  <circle cx="69.5" cy="67" r="1.3" fill="#ffcb3d"/>
  <g class="phones">
  <path d="M19 56C15 20 40 5 65 5s50 15 46 51" fill="none" stroke="#3b2027" stroke-width="9"/>
  <path d="M19 56C15 20 40 5 65 5s50 15 46 51" fill="none" stroke="#25232e" stroke-width="5.5"/>
  <rect x="9" y="48" width="17" height="27" rx="8" fill="#25232e" stroke="#3b2027" stroke-width="2.2"/>
  <rect x="104" y="48" width="17" height="27" rx="8" fill="#25232e" stroke="#3b2027" stroke-width="2.2"/>
  <path transform="translate(16.5 62) scale(0.5)" d="M0 9C-13 0-10-9-4-9-1-9 0-6 0-5 0-6 1-9 4-9 10-9 13 0 0 9Z" fill="#ff5d8f"/>
  <path transform="translate(113.5 62) scale(0.5)" d="M0 9C-13 0-10-9-4-9-1-9 0-6 0-5 0-6 1-9 4-9 10-9 13 0 0 9Z" fill="#ff5d8f"/></g>
  <circle cx="24" cy="82" r="4" fill="none" stroke="#ffcb3d" stroke-width="2.6"/>
  <circle cx="106" cy="82" r="4" fill="none" stroke="#ffcb3d" stroke-width="2.6"/>
  <g fill="none" stroke="${LINE}"><path d="M39 62q8 9 16 0M78 62q8 9 16 0" stroke-width="3.6"/><path d="M60 73q6 5 12 0" stroke-width="2.6"/></g>`;

const limb = (name, colour, wide) => `<path class="${name}" fill="none" stroke="${LINE}" stroke-width="${wide + 4}"/><path class="${name}" fill="none" stroke="${colour}" stroke-width="${wide}"/>`;
const foot = (name) => `<ellipse class="${name}" rx="9" ry="5" fill="${SKIN}" stroke="${LINE}" stroke-width="2.2"/>`;
const hand = (name) => `<circle class="${name}" r="5.6" fill="${SKIN}" stroke="${LINE}" stroke-width="2"/>`;

// Adds her to an element, and returns a function that puts her in a pose
export function draw(home) {
  home.insertAdjacentHTML('beforeend', `<svg aria-hidden="true"><g class="yogi" stroke-linecap="round" stroke-linejoin="round">
    <g class="hair">${HAIR}</g>
    ${limb('legl', '#ff5d8f', 13)}${foot('footl')}${limb('legr', '#ff5d8f', 13)}${foot('footr')}
    <g class="top">${TOP}</g>
    ${limb('arml', '#6d4f52', 10)}${limb('armr', '#6d4f52', 10)}${hand('handl')}${hand('handr')}
    <g class="head">${FACE}</g></g></svg>`);
  const names = ['yogi', 'hair', 'top', 'head', 'phones', 'legl', 'legr', 'arml', 'armr', 'footl', 'footr', 'handl', 'handr'];
  const parts = Object.fromEntries(names.map((n) => [n, [...home.querySelectorAll(`.${n}`)]]));

  return (joints, x, y, scale, headphones) => {
    const at = (j) => joints[j].map((v) => (v * SIZE).toFixed(1)), put = (name, t) => parts[name][0].setAttribute('transform', t), lean = joints.lean / RAD;
    put('yogi', `translate(${x} ${y}) scale(${scale / SIZE}) translate(0 -5)`);
    [['legl', 13, 7, 8], ['legr', 14, 9, 10], ['arml', 11, 3, 4], ['armr', 12, 5, 6]].forEach(([name, ...js]) => parts[name].forEach((e) => e.setAttribute('d', `M${js.map(at).join('L')}`)));
    [['footl', 8], ['footr', 10], ['handl', 4], ['handr', 6]].forEach(([name, j]) => put(name, `translate(${at(j)})`));
    put('top', `translate(${at(1)}) rotate(${lean}) scale(.88 1.22) translate(-65 -86)`);
    put('head', `translate(${at(0)}) rotate(${lean * .85}) scale(.62) translate(-65 -56)`);
    put('hair', `translate(${at(0)}) rotate(${lean * .12}) scale(.62 .72) translate(-65 -56)`); // hair hangs down whichever way she leans
    parts.phones[0].style.display = headphones ? '' : 'none';
  };
}
