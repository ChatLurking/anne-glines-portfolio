const CRAMP_SECONDS = 3;
const CRAMP_LIMIT = 12; // per run, then your wrists retire
const SWITCH_SECONDS = 0.6; // pause between plushies, so a leftover tap does not count
const STRAIN_RECOVERY = 5; // per second

const shiftSeconds = day => 40 + day * 5;
const hookSpeed = day => 0.55 + day * 0.09; // bar widths per second

const byId = id => document.getElementById(id);

// ---- Stitch artwork ----

const UNFINISHED_COLOR = '#ffffff22';

// Horizontal stitch positions for a centered row, e.g. 3 stitches → [-1, 0, 1].
const centeredRow = count => Array.from({ length: count }, (_, i) => i - (count - 1) / 2);

function stitchSvg(column, row, color) {
  const x = 60 + column * 13;
  const y = 22 + row * 12;
  return `<path d="M${x - 5} ${y - 5}L${x} ${y + 5}L${x + 5} ${y - 5}" fill="none" stroke="${color}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
}

const faceSvg = eyeY => `
  <g fill="#2b2118">
    <circle cx="46" cy="${eyeY}" r="5"/>
    <circle cx="74" cy="${eyeY}" r="5"/>
    <path d="M55 ${eyeY + 9}h10l-5 6z"/>
  </g>`;

// ---- Timing bar, shared by the bear and the octopus ----

const targetHalfWidth = strain => (0.13 - 0.08 * strain / 100) * hookPrecision();

function judgeTiming(hook, target, halfWidth) {
  const distance = Math.abs(hook - target);
  if (distance <= halfWidth / 3) return 'perfect';
  if (distance <= halfWidth) return 'good';
  return 'miss';
}

function drawBar(hook, target) {
  const halfWidth = targetHalfWidth(game.strain);
  byId('hook').style.left = `${hook * 100}%`;
  byId('target').style.left = `${(target - halfWidth) * 100}%`;
  byId('target').style.width = `${halfWidth * 200}%`;
}

// ---- Minigames: one per plushie type ----
//
// Looks:    rows, color(row, plushieIndex), extras(fill), face
// Text:     instructions, buttons, announcement (shown the day it is introduced)
// Orders:   rushSeconds (time allowed by a rush order)
// Play:     start() returns the state kept in game.minigame
//           press(side) / release() / cancel() handle the buttons; side is 0 left, 1 right
//           update(seconds) runs every frame
// Drawing:  drawFrame() runs every frame; drawPlushie() replaces the default picture

const bear = {
  instructions: 'Bear: tap as the hook crosses the pink.',
  buttons: ['Stitch'],
  stitchesNeeded: 12,
  rushSeconds: 12,
  strainPerStitch: 6,

  rows: [4, 6, 7, 7, 6, 4, 6, 6, 4].map(centeredRow),
  colors: ['#f0719a', '#7cc7d9', '#f29559', '#93c572'],
  color: (row, plushieIndex) => bear.colors[plushieIndex % bear.colors.length],
  extras: fill => `<circle cx="32" cy="20" r="12" fill="${fill}"/><circle cx="88" cy="20" r="12" fill="${fill}"/>`,
  face: faceSvg(48),

  start: () => ({ hook: 0, direction: 1, target: bear.targetAwayFrom(0) }),

  // Far enough away that a double-tap cannot score twice.
  targetAwayFrom(hook) {
    let target;
    do {
      target = 0.15 + Math.random() * 0.7;
    } while (Math.abs(target - hook) < 0.28);
    return target;
  },

  press() {
    const state = game.minigame;
    const result = judgeTiming(state.hook, state.target, targetHalfWidth(game.strain));
    if (result !== 'miss') state.target = bear.targetAwayFrom(state.hook);
    finishStitch(result);
  },

  update(seconds) {
    const state = game.minigame;
    state.hook += state.direction * hookSpeed(game.day) * seconds;
    if (state.hook >= 1) {
      state.hook = 1;
      state.direction = -1;
    } else if (state.hook <= 0) {
      state.hook = 0;
      state.direction = 1;
    }
  },

  drawFrame: () => drawBar(game.minigame.hook, game.minigame.target),
};

const LEG_COLUMNS = [-3, -1, 1, 3];

const octopus = {
  instructions: 'Octopus: hold to pull yarn, let go in the pink.',
  buttons: ['Hold to pull'],
  stitchesNeeded: 10,
  rushSeconds: 10,
  strainPerStitch: 3,

  rows: [...[4, 6, 7, 7, 7, 6].map(centeredRow), LEG_COLUMNS, LEG_COLUMNS, LEG_COLUMNS, LEG_COLUMNS],
  color: () => '#b79be8',
  extras: () => '',
  face: faceSvg(58),

  start: () => ({ pulled: 0, holding: false, target: 0.35 + Math.random() * 0.45 }),

  press() {
    game.minigame.holding = true;
  },

  release() {
    const { holding, pulled, target } = game.minigame;
    if (!holding) return;
    game.minigame = octopus.start();
    finishStitch(judgeTiming(pulled, target, targetHalfWidth(game.strain)));
  },

  cancel() {
    game.minigame.holding = false;
    game.minigame.pulled = 0;
  },

  update(seconds) {
    const state = game.minigame;
    if (!state.holding) return;
    state.pulled += hookSpeed(game.day) * seconds;
    if (state.pulled >= 1) octopus.release(); // pulled too far: always a miss
  },

  drawFrame() {
    const { pulled, target } = game.minigame;
    drawBar(pulled, target);
    byId('pulled-yarn').style.width = `${pulled * 100}%`;
  },
};

const GOLD = 0; // matches the left button
const BROWN = 1; // matches the right button

const bee = {
  announcement: 'bees. Match each yarn color with the left and right buttons or arrow keys.',
  instructions: 'Bee: follow the pattern, left to right.',
  buttons: ['← Gold', 'Brown →'],
  stitchesNeeded: 20,
  rushSeconds: 10,
  strainPerStitch: 2.5,

  rows: [3, 5, 6, 6, 6, 6, 5, 3].map(centeredRow),
  color: row => row % 2 ? '#a5673a' : '#ffc94d',
  extras(fill) {
    const wingColor = fill === UNFINISHED_COLOR ? fill : '#d5e3d5';
    return `<ellipse cx="14" cy="62" rx="13" ry="22" fill="${wingColor}"/><ellipse cx="106" cy="62" rx="13" ry="22" fill="${wingColor}"/>`;
  },
  face: faceSvg(46),

  start: () => ({ pattern: Array.from({ length: 5 }, bee.randomYarn) }),
  randomYarn: () => Math.random() < 0.5 ? GOLD : BROWN,
  visibleYarns: strain => Math.max(1, 5 - Math.floor(strain / 20)),

  press(side) {
    const { pattern } = game.minigame;
    if (side !== pattern[0]) return finishStitch('miss');
    pattern.shift();
    pattern.push(bee.randomYarn());
    finishStitch('good');
  },

  drawFrame() {
    const visible = game.minigame.pattern.slice(0, bee.visibleYarns(game.strain));
    const html = visible
      .map(yarn => yarn === GOLD ? '<b class="gold">←</b>' : '<b class="brown">→</b>')
      .join('');
    if (byId('pattern').innerHTML !== html) byId('pattern').innerHTML = html;
  },
};

const elephant = {
  announcement: 'elephants. Add stuffing until they nearly fill the dashed box, then sew them up. Overstuff one and it bursts. A really plump one soothes your wrists.',
  instructions: 'Elephant: fill the dashed box, then sew it up.',
  buttons: ['Stuff', 'Sew up'],
  rushSeconds: 6,
  strainPerHandful: 2.5,
  strainPerMistake: 5,
  strainRelief: 10,
  sellableFullness: 0.85,
  plumpFullness: 0.94, // above 1 it bursts

  rows: [4, 6, 6, 6, 5, 5, 6, 6, 4].map(centeredRow),
  color: () => '#a9bac6',
  extras: fill => `<ellipse cx="15" cy="48" rx="14" ry="24" fill="${fill}"/><ellipse cx="105" cy="48" rx="14" ry="24" fill="${fill}"/>`,
  face: faceSvg(46) + '<path d="M60 58v22q0 10 12 8" fill="none" stroke="#7f94a3" stroke-width="13" stroke-linecap="round"/>',

  start: () => ({ fullness: 0 }),

  // Tired wrists make each handful less predictable.
  randomHandful(strain) {
    const spread = 0.02 + 0.04 * strain / 100;
    return 0.07 + (Math.random() * 2 - 1) * spread;
  },

  press(side) {
    if (side === 0) elephant.stuff();
    else elephant.sewUp();
  },

  stuff() {
    const state = game.minigame;
    state.fullness += elephant.randomHandful(game.strain);
    if (state.fullness > 1) {
      state.fullness = 0.5;
      recordMistake('It burst a seam!', elephant.strainPerMistake);
    } else {
      recordWork('', elephant.strainPerHandful);
    }
  },

  sewUp() {
    const state = game.minigame;
    if (state.fullness >= elephant.plumpFullness) {
      finishPlushie('Perfectly plump. So soothing.', -elephant.strainRelief);
    } else if (state.fullness >= elephant.sellableFullness) {
      finishPlushie('Plushie finished!', elephant.strainPerHandful);
    } else {
      state.fullness = Math.max(0, state.fullness - 0.1);
      recordMistake('Too floppy. It leaks.', elephant.strainPerMistake);
    }
  },

  // The whole elephant is visible from the start and swells to fill the box.
  drawPlushie() {
    const { fullness } = game.minigame;
    const width = 0.55 + 0.45 * fullness;
    const height = 0.7 + 0.3 * fullness;
    const left = 60 - 60 * width;
    const top = 133 - 133 * height;
    byId('plushie').innerHTML = `
      <rect x="1" y="10" width="118" height="123" rx="14" fill="none" stroke="#ffc94d" stroke-width="2" stroke-dasharray="6 5"/>
      <g transform="translate(${left} ${top}) scale(${width} ${height})">${plushieSvg(elephant, game.made, 1)}</g>`;
  },
};

const cat = {
  announcement: 'cats. They got into the yarn. Drag to guide each strand out, or steer with all four arrow keys. Stray from the path and it snags.',
  instructions: 'Cat: drag anywhere to guide the yarn from start to end.',
  buttons: ['Drag'], // never seen, but keeps the button row its usual height
  stitchesNeeded: 3, // strands
  rushSeconds: 12,
  strainPerStitch: 12,
  strainPerSnag: 8,
  arrowKeySpeed: 150, // strand units per second

  rows: [4, 6, 7, 7, 6, 4, 6, 6, 4].map(centeredRow),
  color: () => '#efe3c4',
  extras: fill => `<path d="M20 36L26 4L50 20zM100 36L94 4L70 20z" fill="${fill}"/>`,
  face: faceSvg(48) + '<path d="M34 58L14 54M34 63L14 66M86 58L106 54M86 63L106 66" stroke="#2b2118" stroke-width="2"/>',

  start() {
    const points = cat.randomStrand();
    return {
      points,
      reached: 0, // index of the point nearest the bead
      bead: { ...points[0] },
      drag: null, // { pointerId, x, y } while a finger or mouse is down
      heldArrows: new Set(),
    };
  },

  // Points along a wavy strand, left to right.
  randomStrand() {
    const bigWaveOffset = Math.random() * 7;
    const smallWaveOffset = Math.random() * 7;
    return Array.from({ length: 91 }, (_, i) => ({
      x: 25 + i * 3,
      y: 130 + 52 * Math.sin(i / 9 + bigWaveOffset) + 14 * Math.sin(i / 5 + smallWaveOffset),
    }));
  },

  pathHalfWidth: strain => (22 - 10 * strain / 100) * hookPrecision(),

  // Dragging is relative, so a thumb can steer from below without covering the yarn.
  dragStart(event) {
    if (game.minigame.drag) return;
    game.minigame.drag = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
  },

  dragMove(event) {
    const { drag } = game.minigame;
    if (drag?.pointerId !== event.pointerId) return;
    const pixelsPerUnit = byId('strand').getScreenCTM().a;
    const dx = (event.clientX - drag.x) / pixelsPerUnit;
    const dy = (event.clientY - drag.y) / pixelsPerUnit;
    drag.x = event.clientX;
    drag.y = event.clientY;
    if (!inputBlocked()) cat.steer(dx, dy);
  },

  dragEnd(event) {
    if (game.minigame.drag?.pointerId === event.pointerId) game.minigame.drag = null;
  },

  keyDown(code) {
    if (code.startsWith('Arrow')) game.minigame.heldArrows.add(code);
  },

  keyUp(code) {
    game.minigame.heldArrows.delete(code);
  },

  cancel() {
    game.minigame.drag = null;
    game.minigame.heldArrows.clear();
  },

  update(seconds) {
    if (inputBlocked()) return; // arrows held during a pause count once it ends
    const { heldArrows } = game.minigame;
    const distance = cat.arrowKeySpeed * seconds;
    const dx = heldArrows.has('ArrowRight') - heldArrows.has('ArrowLeft');
    const dy = heldArrows.has('ArrowDown') - heldArrows.has('ArrowUp');
    cat.steer(dx * distance, dy * distance);
  },

  // Moves in small steps, so a fast flick cannot jump across the path.
  steer(dx, dy) {
    const { points, bead } = game.minigame;
    const steps = Math.ceil(Math.hypot(dx, dy) / 3);
    for (let step = 0; step < steps; step++) {
      bead.x += dx / steps;
      bead.y += dy / steps;
      if (cat.followStrand() > cat.pathHalfWidth(game.strain)) return cat.snag();
      if (game.minigame.reached === points.length - 1) return cat.freeStrand();
    }
  },

  // Finds the strand point nearest the bead and returns how far away it is.
  // Only looks at neighboring points, so the bead cannot skip to another curve.
  followStrand() {
    const { points, bead, reached } = game.minigame;
    let nearestDistance = Infinity;
    const first = Math.max(0, reached - 4);
    const last = Math.min(points.length - 1, reached + 4);
    for (let i = first; i <= last; i++) {
      const distance = Math.hypot(points[i].x - bead.x, points[i].y - bead.y);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        game.minigame.reached = i;
      }
    }
    return nearestDistance;
  },

  snag() {
    game.minigame = cat.start();
    recordMistake('Snagged! Try a new strand.', cat.strainPerSnag);
  },

  freeStrand() {
    game.minigame = cat.start();
    game.stitchesDone++;
    if (game.stitchesDone >= cat.stitchesNeeded) finishPlushie('Strand freed!', cat.strainPerStitch);
    else recordWork('Strand freed!', cat.strainPerStitch);
  },

  drawPlushie() {
    drawStitchedPlushie();
    const { points } = game.minigame;
    const end = points[points.length - 1];
    const line = 'M' + points.map(point => `${point.x} ${point.y}`).join('L');
    byId('strand-path').setAttribute('d', line);
    byId('strand-yarn').setAttribute('d', line);
    byId('strand-goal').setAttribute('cx', end.x);
    byId('strand-goal').setAttribute('cy', end.y);
    byId('start-label').setAttribute('y', cat.labelY(points[0], points.slice(0, 28)));
    byId('end-label').setAttribute('y', cat.labelY(end, points.slice(-22)));
  },

  // Clears the stretch of path beside the label, above or below, whichever is nearer the tip.
  labelY(tip, stretch) {
    const heights = stretch.map(point => point.y);
    const above = Math.min(...heights) - 28;
    const below = Math.max(...heights) + 38;
    return tip.y - above < below - tip.y ? above : below;
  },

  drawFrame() {
    const { bead } = game.minigame;
    byId('strand-path').setAttribute('stroke-width', cat.pathHalfWidth(game.strain) * 2);
    byId('strand-bead').setAttribute('cx', bead.x);
    byId('strand-bead').setAttribute('cy', bead.y);
  },
};

// ---- Quotas ----

// Each day introduces the next type in this list. Day 1 starts with the first two.
const PLUSHIES = { octopus, bear, bee, elephant, cat };
const PLUSHIE_NAMES = Object.keys(PLUSHIES);

// Days 1-4 open with the newest type, then rotate through all types so far.
function plushieNameFor(day, index) {
  const typesSoFar = Math.min(day + 1, PLUSHIE_NAMES.length);
  return PLUSHIE_NAMES[(day + index) % typesSoFar];
}

// Overachieving raises tomorrow's quota: that is the central joke and the central choice.
const nextQuota = (quota, made) => Math.max(quota, made) + 1;

// ---- Special orders: one per day, for a bonus ----

const FIRST_ORDER_DAY = 2;
const orderBonus = day => 6 + day * 2;

const rushSecondsLeft = () => Math.ceil(currentPlushie().rushSeconds - game.plushieSeconds);

const ORDER_KINDS = {
  flawless: {
    describe: name => `flawless ${name}`,
    isPossible: () => game.plushieMistakes === 0,
  },
  rush: {
    describe: name => `${name} in ${isMakingOrder() ? rushSecondsLeft() : PLUSHIES[name].rushSeconds}s`,
    isPossible: () => rushSecondsLeft() > 0,
  },
};

// Asks for one of the first plushies of the day, so there is always a chance to fill it.
function randomOrder() {
  if (game.day < FIRST_ORDER_DAY) return null;
  const index = Math.floor(Math.random() * Math.min(game.quota, 3));
  return {
    plushieName: plushieNameFor(game.day, index),
    kind: Math.random() < 0.5 ? 'flawless' : 'rush',
    filled: false,
  };
}

const isMakingOrder = () => game.plushieName === game.order.plushieName;
const orderIsPossible = () => ORDER_KINDS[game.order.kind].isPossible();
const canFillOrder = () => game.order && !game.order.filled && isMakingOrder() && orderIsPossible();

function orderStatus({ plushieName, kind, filled }) {
  const bonus = `+${formatMoney(orderBonus(game.day))}`;
  if (filled) return `Order filled! ${bonus}`;
  if (isMakingOrder() && !orderIsPossible()) return `Order missed on this ${plushieName}.`;
  return `Order: ${ORDER_KINDS[kind].describe(plushieName)} ${bonus}`;
}

// ---- Money ----

const STARTING_SAVINGS = 16; // covers day 1 even if nothing gets made
const PAY_PER_PLUSHIE = 10;
const OVERTIME_BONUS = 5; // extra, for each plushie beyond the quota
const DEDUCTIONS = ['Yarn usage fee', 'Chair rental', 'Smile shortfall', 'Air', 'Payslip printing', 'Gratitude tax'];

const rentFor = day => 4 + day * 9;
const deductionFor = day => 2 + day;
const formatMoney = amount => amount < 0 ? `-$${-amount}` : `$${amount}`;

function payslipFor({ day, quota, worker, order }, made) {
  const lines = [{ label: `Plushies made: ${made}`, amount: made * PAY_PER_PLUSHIE }];
  const extra = made - quota;
  if (extra > 0) lines.push({ label: `Overtime, ${extra} extra`, amount: extra * OVERTIME_BONUS });
  if (order?.filled) lines.push({ label: 'Special order', amount: orderBonus(day) });
  lines.push({ label: DEDUCTIONS[(day - 1) % DEDUCTIONS.length], amount: -deductionFor(day) });
  if (worker) lines.push({ label: `${worker.name}'s wage`, amount: -wageFor(day, worker) });
  lines.push({ label: 'Rent', amount: -rentFor(day) });
  return lines;
}

// ---- Worker: makes bears during your shift, for a wage ----

const WORKER_NAMES = ['Pip', 'Dot', 'Moss', 'Wren'];
const SECONDS_PER_WORKER_BEAR = 25;
const FULL_PATIENCE = 2;

// Each night you choose one. Strain and patience change after the next shift.
const TREATMENTS = {
  fair: {
    label: 'Fair pay',
    description: 'Steady work, and time to rest.',
    speed: 1, wageShare: 1, strain: -40, patience: 1,
  },
  dock: {
    label: 'Dock their wage',
    description: 'No pay at all. Call it a smile shortfall. They will slow down, and could quit.',
    speed: 0.8, wageShare: 0, strain: 0, patience: -1,
  },
  push: {
    label: 'Push them harder',
    description: 'Twice as many bears. Their wrists will pay for it.',
    speed: 2, wageShare: 1, strain: 40, patience: 0,
  },
};

function hireWorker() {
  game.worker = {
    name: WORKER_NAMES[game.workersHired % WORKER_NAMES.length],
    treatment: 'fair',
    strain: 0, // at 100 their wrists give out
    patience: FULL_PATIENCE, // at 0 they quit
    bearProgress: 0, // 0 to 1
    fairNights: 0, // in a row
  };
  game.workersHired++;
}

const wageFor = (day, worker) => Math.round((4 + day) * TREATMENTS[worker.treatment].wageShare);

function workerSpeed({ treatment, strain }) {
  const tiredness = 1 - strain / 200;
  return TREATMENTS[treatment].speed * tiredness;
}

function updateWorker(seconds) {
  const { worker } = game;
  if (!worker || madeToday() >= game.quota) return; // overtime is the player's choice
  worker.bearProgress += workerSpeed(worker) * seconds / SECONDS_PER_WORKER_BEAR;
  if (worker.bearProgress < 1) return;
  worker.bearProgress = 0;
  game.workerMade++;
  const message = countPlushie(`${worker.name} finished a bear.`);
  if (game.crampSeconds <= 0) byId('message').textContent = message;
  draw();
}

// Applies the day's treatment. Returns the bad news if the worker leaves.
function settleWorker() {
  const { worker } = game;
  if (!worker) return null;
  if (worker.treatment === 'fair') {
    worker.fairNights++;
  } else {
    worker.fairNights = 0;
    game.cruelNights++;
  }
  const { strain, patience } = TREATMENTS[worker.treatment];
  worker.strain = Math.max(0, worker.strain + strain);
  worker.patience = Math.min(FULL_PATIENCE, worker.patience + patience);
  if (worker.patience > 0 && worker.strain < 100) return null;
  game.worker = null;
  return worker.patience === 0
    ? `${worker.name} quit. The note just says "no".`
    : `${worker.name}'s wrists gave out. Management suggests hiring someone with fresh ones.`;
}

function workerMood({ name, strain, patience }) {
  if (strain >= 80) return `${name} can barely hold a hook.`;
  if (patience < FULL_PATIENCE) return `${name} has been reading job ads.`;
  if (strain >= 40) return `${name} keeps rubbing their wrists.`;
  return `${name} is ready to work.`;
}

// ---- Company store: one purchase per night ----

const hookPrecision = () => game.hasBetterHook ? 1.25 : 1;
const braceStrain = strain => game.hasBrace && strain > 0 ? strain * 0.8 : strain;

const STORE_ITEMS = [
  {
    name: 'Hire a worker',
    description: 'They make bears until the quota is met. You pay their wage every night. Each replacement costs more.',
    price: () => 20 + 10 * game.workersHired, // word gets around
    available: () => !game.worker,
    buy: hireWorker,
  },
  {
    name: 'Hot meal',
    description: 'Your wrists recover much more tonight.',
    price: () => 8,
    available: () => true,
    buy() { game.strain /= 2; },
  },
  {
    name: 'Bribe the supervisor',
    description: "Tomorrow's quota drops by 1. Costs more each time.",
    price: () => 10 * (game.bribesPaid + 1),
    available: () => game.quota > 1,
    buy() {
      game.bribesPaid++;
      game.quota--;
    },
  },
  {
    name: 'Better hook',
    description: 'Bears, octopuses and cats get easier. Management notices: quota up by 1.',
    price: () => 25,
    available: () => !game.hasBetterHook,
    buy() {
      game.hasBetterHook = true;
      game.quota++;
    },
  },
  {
    name: 'Wrist brace',
    description: 'All work strains you less, for good.',
    price: () => 35,
    available: () => !game.hasBrace,
    buy() { game.hasBrace = true; },
  },
];

const canBuy = item => !game.boughtTonight && item.available() && game.savings >= item.price();

function buyItem(item) {
  game.savings -= item.price();
  item.buy();
  game.boughtTonight = item.name;
}

// ---- Things said once per run: the first line that applies and is still unsaid ----

function pickUnsaid(lines) {
  const line = lines.find(candidate => !game.said.has(candidate) && candidate.applies());
  if (line) game.said.add(line);
  return line;
}

// Management remembers what you did. Most important first.
const NEAR_MISS_SECONDS = 5;

const MANAGEMENT_REMARKS = [
  {
    applies: () => game.cramps >= CRAMP_LIMIT / 2,
    text: () => `Your wrists have cramped ${game.cramps} times. At ${CRAMP_LIMIT} they retire, and so do you.`,
  },
  {
    applies: () => game.warned,
    text: () => 'You met the quota after your warning. We kept the warning, and framed a copy.',
  },
  {
    applies: () => game.boughtTonight === 'Bribe the supervisor',
    text: () => "The supervisor has a new watch. Nobody can explain today's lower quota.",
  },
  {
    applies: () => game.cruelNights >= 3,
    text: () => "You've been hard on your staff. Head office is impressed, and watching.",
  },
  {
    applies: () => game.worker?.fairNights >= 2,
    text: () => `You keep paying ${game.worker.name} in full. We're not angry, just confused.`,
  },
  {
    applies: () => game.workersHired >= 2,
    text: () => 'Another new worker? We admire how you go through them.',
  },
  {
    applies: () => madeToday() >= game.quota && game.quotaMetWith <= NEAR_MISS_SECONDS,
    text: () => 'You met the quota in the final seconds. Next time, spare us the suspense.',
  },
  {
    applies: () => game.boughtTonight === 'Hot meal',
    text: () => "We heard about last night's hot meal. Please don't describe it to the others.",
  },
  {
    applies: () => game.order && !game.order.filled,
    text: () => 'You ignored a special order. We gave the customer your name.',
  },
  {
    applies: () => game.order?.filled,
    text: () => 'A customer praised your special order. We accepted the praise on your behalf.',
  },
];

// Each is offered once. Accepting ends the run.
const OFFERS = [
  {
    applies: () => game.worker?.fairNights >= 5,
    title: () => `${game.worker.name} has an idea`,
    text: () => `${game.worker.name} closes the door. "You always paid me properly. The others noticed. If we all put our hooks down together, they can't replace everyone."`,
    accept: 'Start a union',
    warning: 'Put down your hook for good.',
    onAccept: showUnionMemo,
  },
  {
    applies: () => game.cruelNights >= 5,
    title: () => 'A promotion',
    text: () => 'Head office has seen how you treat people. There is an office upstairs. It has a window, facing the factory floor.',
    accept: 'Take the job',
    warning: 'You will never crochet again. Someone else will.',
    onAccept: showPromotionMemo,
  },
];

// ---- Customer reviews ----

const REVIEWS_OF_TODAY = [
  { applies: () => game.order?.filled, stars: 5, text: 'My special order was perfect. I have already lost it.' },
  { applies: () => game.order && !game.order.filled, stars: 1, text: 'My special order never came. I hope somebody was shouted at.' },
  { applies: () => game.worker?.treatment === 'push', stars: 4, text: 'Found a note in the stuffing: "please let me sleep". Cute touch!' },
  { applies: () => game.worker?.treatment === 'dock', stars: 5, text: 'So cheap! How do they do it? Please do not tell me.' },
  { applies: () => game.worker?.treatment === 'fair', stars: 3, text: 'My bear looks happy. Unsettling. Is it planning something?' },
  { applies: () => game.strain >= 60, stars: 1, text: 'The plushie looks tired. I have a job for that.' },
  { applies: () => game.mistakesToday >= 6, stars: 2, text: 'One leg fell off. My daughter says it is free now.' },
  { applies: () => game.made > 0 && game.mistakesToday === 0, stars: 4, text: 'Not one bad stitch. Must be a machine. I prefer handmade.' },
  { applies: () => madeToday() > game.quota, stars: 5, text: 'Arrived early! Does anybody there ever go home?' },
];
const GENERAL_REVIEWS = [
  { stars: 5, text: '$80 well spent. I hope most of it goes to the maker.' },
  { stars: 4, text: 'My dog destroyed it in nine seconds. Great value.' },
  { stars: 5, text: 'You can tell it was made with love. It says so on the label.' },
  { stars: 2, text: 'Arrived slightly damp. Salty, too.' },
  { stars: 5, text: 'Bought one for every room. I live alone.' },
  { stars: 1, text: 'I ordered a toaster.' },
];

function todaysReviews() {
  const fitting = REVIEWS_OF_TODAY.filter(review => review.applies());
  const aboutToday = fitting[Math.floor(Math.random() * fitting.length)];
  const general = GENERAL_REVIEWS[(game.day - 1) % GENERAL_REVIEWS.length];
  return aboutToday ? [aboutToday, general] : [general];
}

const formatReview = ({ stars, text }) => `${'★'.repeat(stars)}${'☆'.repeat(5 - stars)}\n"${text}"`;

// ---- Game state ----

// For playtesting, index.html#day4 starts on day 4.
const FIRST_DAY = Number(/^#day(\d+)$/.exec(location.hash)?.[1]) || 1;

const LAST_WARNING_DAY = 3;

let game = newGame();

function newGame() {
  return {
    day: FIRST_DAY,
    quota: FIRST_DAY + 1,
    made: 0, // by you, today
    workerMade: 0, // today
    totalMade: 0, // by everyone, on all days
    mistakesToday: 0,
    order: null, // today's special order, see randomOrder()
    quotaMetWith: 0, // seconds left when the quota was met
    warned: false,
    cramps: 0, // on all days
    cruelNights: 0, // spent docking wages or pushing, with any worker
    said: new Set(), // see pickUnsaid()
    strain: 0, // 0 to 100
    savings: STARTING_SAVINGS,
    hasBrace: false,
    hasBetterHook: false,
    bribesPaid: 0,
    boughtTonight: null, // name of the store item, kept until the next night
    worker: null, // see hireWorker()
    workersHired: 0,
    playing: false,
    secondsLeft: shiftSeconds(FIRST_DAY),
    crampSeconds: 0,
    switchSeconds: 0,
    plushieName: null, // the one being made
    stitchesDone: 0, // on that plushie
    plushieMistakes: 0, // on that plushie
    plushieSeconds: 0, // spent on that plushie
    minigame: null, // see each minigame's start()
  };
}

const currentPlushie = () => PLUSHIES[game.plushieName];
const madeToday = () => game.made + game.workerMade;
const canBeWarned = () => !game.warned && game.day <= LAST_WARNING_DAY;
const inputBlocked = () => !game.playing || game.crampSeconds > 0 || game.switchSeconds > 0;

function startPlushie() {
  game.plushieName = plushieNameFor(game.day, game.made);
  game.stitchesDone = 0;
  game.plushieMistakes = 0;
  game.plushieSeconds = 0;
  game.switchSeconds = SWITCH_SECONDS;
  game.minigame = currentPlushie().start();
}

// ---- Results: every minigame reports through these ----

const STITCHES_GAINED = { perfect: 2, good: 1, miss: -1 };

function finishStitch(result) {
  const { stitchesNeeded, strainPerStitch } = currentPlushie();
  game.stitchesDone = Math.max(0, game.stitchesDone + STITCHES_GAINED[result]);
  if (result === 'miss') recordMistake('Dropped a stitch.', strainPerStitch * 2);
  else if (game.stitchesDone >= stitchesNeeded) finishPlushie('Plushie finished!', strainPerStitch);
  else recordWork(result === 'perfect' ? 'Perfect! Two stitches.' : 'Stitch.', strainPerStitch);
}

function finishPlushie(message, strain) {
  if (canFillOrder()) {
    game.order.filled = true;
    message = 'Special order filled!';
  }
  game.made++;
  startPlushie();
  recordWork(countPlushie(message), strain);
}

// Call after adding a plushie, by you or the worker. Returns the message to show.
function countPlushie(message) {
  game.totalMade++;
  if (madeToday() !== game.quota) return message;
  game.quotaMetWith = game.secondsLeft;
  return 'Quota met. Rest or overtime?';
}

function recordMistake(message, strain) {
  game.plushieMistakes++;
  game.mistakesToday++;
  recordWork(message, strain);
}

function recordWork(message, strain) {
  game.strain = Math.min(100, Math.max(0, game.strain + braceStrain(strain)));
  if (game.strain >= 100) {
    game.cramps++;
    game.crampSeconds = CRAMP_SECONDS;
    message = `Your wrist cramps up! (${game.cramps}/${CRAMP_LIMIT})`;
  }
  byId('message').textContent = message;
  draw();
  if (game.cramps >= CRAMP_LIMIT) showWristsMemo();
}

// ---- Drawing ----

function plushieSvg(plushie, plushieIndex, fractionDone) {
  const finished = fractionDone >= 1;
  const stitchesToFill = plushie.rows.flat().length * fractionDone;
  let stitchesDrawn = 0;
  let stitches = '';
  plushie.rows.forEach((columns, row) => {
    for (const column of columns) {
      const filled = stitchesDrawn < stitchesToFill;
      stitches += stitchSvg(column, row, filled ? plushie.color(row, plushieIndex) : UNFINISHED_COLOR);
      stitchesDrawn++;
    }
  });
  const extras = plushie.extras(finished ? plushie.color(0, plushieIndex) : UNFINISHED_COLOR);
  return extras + stitches + (finished ? plushie.face : '');
}

// Your plushies fill the shelf from the left, and the worker's bears from the right.
function shelfSvg() {
  const slots = Math.max(game.quota, madeToday());
  const firstWorkerSlot = slots - game.workerMade;
  let shelf = '';
  for (let index = 0; index < slots; index++) {
    const madeByWorker = index >= firstWorkerSlot;
    const plushie = madeByWorker ? bear : PLUSHIES[plushieNameFor(game.day, index)];
    const fractionDone = madeByWorker || index < game.made ? 1 : 0;
    shelf += `<svg viewBox="0 0 120 140">${plushieSvg(plushie, index, fractionDone)}</svg>`;
  }
  return shelf;
}

function drawStitchedPlushie() {
  const plushie = currentPlushie();
  const fractionDone = game.stitchesDone / plushie.stitchesNeeded;
  byId('plushie').innerHTML = plushieSvg(plushie, game.made, fractionDone);
}

// Draws everything. Called after each action; drawFrame() handles what moves in between.
function draw() {
  const plushie = currentPlushie();
  document.body.dataset.plushie = game.plushieName; // style.css shows the right controls
  byId('day').textContent = `Day ${game.day}`;
  byId('count').textContent = `Plushies ${madeToday()}/${game.quota}`;
  byId('shelf').innerHTML = shelfSvg();
  drawInstructions(plushie.instructions);
  drawButtons(plushie.buttons);
  if (plushie.drawPlushie) plushie.drawPlushie();
  else drawStitchedPlushie();
  drawFrame();
}

// Only touched when it changes, so screen readers do not repeat it after every stitch.
function drawInstructions(instructions) {
  if (byId('instructions').textContent !== instructions) byId('instructions').textContent = instructions;
}

function drawButtons([leftLabel, rightLabel]) {
  const rightHadFocus = document.activeElement === byId('right');
  byId('left').textContent = leftLabel;
  byId('right').textContent = rightLabel ?? '';
  byId('right').hidden = !rightLabel;
  if (rightHadFocus && !rightLabel) byId('left').focus();
}

function drawFrame() {
  byId('clock').textContent = `${Math.ceil(game.secondsLeft)}s`;
  byId('strain').value = game.strain;
  byId('order').hidden = !game.order;
  if (game.order) byId('order').textContent = orderStatus(game.order);
  drawWorker();
  document.body.classList.toggle('input-blocked', game.crampSeconds > 0 || game.switchSeconds > 0);
  currentPlushie().drawFrame?.();
}

function drawWorker() {
  const { worker } = game;
  byId('worker').hidden = !worker;
  if (!worker) return;
  byId('worker-label').textContent = `${worker.name}'s bear`;
  byId('worker-progress').value = worker.bearProgress;
}

// ---- Days ----

function update(seconds) {
  if (!game.playing) return;
  game.secondsLeft = Math.max(0, game.secondsLeft - seconds);
  const isResting = !game.minigame.holding; // pulling the octopus's yarn is work
  if (isResting) game.strain = Math.max(0, game.strain - STRAIN_RECOVERY * seconds);
  game.switchSeconds -= seconds;
  if (game.switchSeconds <= 0) game.plushieSeconds += seconds;
  if (game.crampSeconds > 0) recoverFromCramp(seconds);
  else currentPlushie().update?.(seconds);
  updateWorker(seconds);
  drawFrame();
  const stillEmployed = game.playing; // the last cramp ends the run mid-shift
  if (stillEmployed && game.secondsLeft === 0) endDay();
}

function recoverFromCramp(seconds) {
  game.crampSeconds -= seconds;
  if (game.crampSeconds <= 0) byId('message').textContent = 'You can move again.';
}

function startDay() {
  game.made = 0;
  game.workerMade = 0;
  game.mistakesToday = 0;
  game.order = randomOrder();
  game.secondsLeft = shiftSeconds(game.day);
  game.crampSeconds = 0;
  game.playing = true;
  startPlushie();
  byId('memo').hidden = true;
  byId('message').textContent = '';
  draw();
  byId('left').focus();
}

function endDay() {
  game.playing = false;
  const { day, quota } = game;
  const made = madeToday();
  const missedQuota = made < quota;
  if (missedQuota && !canBeWarned()) return showFiredMemo();

  const payslip = payslipFor(game, made);
  for (const { amount } of payslip) game.savings += amount;
  if (game.savings < 0) return showEvictedMemo(payslip);

  const remark = missedQuota ? null : pickUnsaid(MANAGEMENT_REMARKS)?.text();
  const reviews = todaysReviews();
  if (missedQuota) game.warned = true;
  else game.quota = nextQuota(quota, made);
  const workerNews = settleWorker();
  prepareNextDay();
  showDayCompleteMemo({ day, made, quota, missedQuota, remark, payslip, workerNews, reviews });
}

function prepareNextDay() {
  game.day++;
  game.strain /= 2; // one night is not enough rest
  game.boughtTonight = null;
}

// ---- Memos ----

function showWelcomeMemo() {
  showMemo({
    title: 'Welcome to the team!',
    paragraphs: [
      'You crochet plushies. Meet the daily quota or lose the job.',
      'Each plushie is made differently: follow the instructions on screen. Use the buttons, or Space and the arrow keys.',
      'Gold counts double. Mistakes drop a stitch.',
      'Work strains your wrists, and strain makes everything harder. Pause to recover.',
      "Beat the quota for overtime pay, but tomorrow's will be higher still.",
      'Rent is due every night.',
    ],
    button: 'Clock in',
    onContinue: startDay,
  });
}

function quotaVerdict(made, quota) {
  if (made < quota) return `You made ${made} of ${quota} plushies. This is your only warning. Miss another quota and you're out.`;
  if (made > quota) return `You beat the quota by ${made - quota}, proving it was too low.`;
  return 'You met the quota exactly. We noticed.';
}

function showDayCompleteMemo({ day, made, quota, missedQuota, remark, payslip, workerNews, reviews }) {
  const paragraphs = [quotaVerdict(made, quota)];
  if (remark) paragraphs.push(remark);
  paragraphs.push('Your shift is now 5 seconds longer, unpaid.');
  if (workerNews) paragraphs.push(workerNews);
  if (game.day < PLUSHIE_NAMES.length) {
    paragraphs.push(`New product: ${PLUSHIES[PLUSHIE_NAMES[game.day]].announcement}`);
  }
  if (game.day === FIRST_ORDER_DAY) {
    paragraphs.push('Customers can now place special orders, shown above your shelf. Fill one for a bonus.');
  }
  showMemo({
    title: missedQuota ? 'Official warning' : `Day ${day} complete`,
    paragraphs,
    payslip,
    button: 'Read the reviews',
    onContinue: () => showReviewsMemo(reviews),
  });
}

function showReviewsMemo(reviews) {
  showMemo({
    title: 'Customer reviews',
    paragraphs: reviews.map(formatReview),
    button: 'Visit the company store',
    onContinue: showOfferOrStore,
  });
}

function showOfferOrStore() {
  const offer = pickUnsaid(OFFERS);
  if (!offer) return showStoreMemo();
  showMemo({
    title: offer.title(),
    paragraphs: [offer.text()],
    choices: [{ label: offer.accept, description: offer.warning, enabled: true, onChoose: offer.onAccept }],
    button: 'Not today',
    onContinue: showStoreMemo,
  });
}

function tomorrowSummary() {
  const { day, quota, worker } = game;
  const wage = worker ? wageFor(day, worker) : 0;
  const costs = rentFor(day) + deductionFor(day) + wage;
  const costNames = worker ? `Rent, fees and ${worker.name}'s wage` : 'Rent and fees';
  return `Tomorrow's quota of ${quota} pays ${formatMoney(quota * PAY_PER_PLUSHIE)}. ${costNames} will be ${formatMoney(costs)}.`;
}

function showStoreMemo() {
  const offer = game.boughtTonight
    ? `${game.boughtTonight}: sold. One purchase per night.`
    : 'Buy one thing, or save your money.';
  showMemo({
    title: 'Company store',
    paragraphs: [
      `You have ${formatMoney(game.savings)}. ${offer}`,
      tomorrowSummary(),
    ],
    choices: STORE_ITEMS.map(item => ({
      label: `${item.name}, ${formatMoney(item.price())}`,
      description: item.description,
      enabled: canBuy(item),
      onChoose() {
        buyItem(item);
        showStoreMemo();
      },
    })),
    button: game.worker ? `Manage ${game.worker.name}` : 'Clock in',
    onContinue: game.worker ? showWorkerMemo : startDay,
  });
}

function showWorkerMemo() {
  const { worker } = game;
  showMemo({
    title: `Managing ${worker.name}`,
    paragraphs: [workerMood(worker), tomorrowSummary()],
    choices: Object.entries(TREATMENTS).map(([name, { label, description }]) => ({
      label: name === worker.treatment ? `✓ ${label}` : label,
      description,
      enabled: true,
      onChoose() {
        worker.treatment = name;
        showWorkerMemo();
      },
    })),
    button: 'Clock in',
    onContinue: startDay,
  });
}

// ---- Endings ----

const ENDING_COUNT = 5;

function showEnding({ title, paragraphs, payslip, button, day = game.day }) {
  game.playing = false;
  const summary = `Day ${day}. ${game.totalMade} plushies. One of ${ENDING_COUNT} endings.`;
  showMemo({ title, paragraphs: [...paragraphs, summary], payslip, button, onContinue: restart });
}

function showFiredMemo() {
  showEnding({
    title: 'Position eliminated',
    paragraphs: [
      `You made ${madeToday()} of ${game.quota} plushies.`,
      'Management thanks you for your work. Every plushie will be sold as "made with love".',
    ],
    button: 'Reapply for your job',
  });
}

function showEvictedMemo(payslip) {
  showEnding({
    title: 'Evicted',
    paragraphs: [
      "You worked the whole shift and still couldn't make rent.",
      'Management reminds you that sleeping under your desk is a paid benefit. You pay.',
    ],
    payslip,
    button: 'Start over',
  });
}

function showWristsMemo() {
  showEnding({
    title: 'Early retirement',
    paragraphs: [
      `That was cramp number ${CRAMP_LIMIT}. Your wrists have resigned without notice.`,
      'Your leaving gift is a plushie. You made it. It has been taken out of your pay.',
    ],
    button: 'Grow new wrists',
  });
}

function showUnionMemo() {
  showEnding({
    title: 'Hooks down',
    paragraphs: [
      `You and ${game.worker.name} put down your hooks. Then the next table does. Then the whole floor.`,
      'By Friday there are chairs with backs, a quota people can meet, and rent you can pay.',
      'Management calls it a dark day. The plushies look happier already.',
    ],
    button: 'Clock in, 9 to 5',
    day: game.day - 1, // offered at night, after the day moved on
  });
}

function showPromotionMemo() {
  const { quota } = game;
  showMemo({
    title: 'Your first decision',
    paragraphs: ['A new worker has started at your old table. Set their quota.'],
    choices: [
      {
        label: `${quota} plushies`,
        description: 'The same as yours.',
        enabled: true,
        onChoose: () => showPromotedMemo(`You set the quota at ${quota}. Head office thanked you for your input and made it ${quota * 2}.`),
      },
      {
        label: `${quota * 2} plushies`,
        description: 'You managed. Nearly.',
        enabled: true,
        onChoose: () => showPromotedMemo(`You set the quota at ${quota * 2}. Head office says you're a natural.`),
      },
    ],
    button: 'Ask what is fair',
    onContinue: () => showPromotedMemo(`Nobody in the office knew the word. The quota is ${quota * 2}.`),
  });
}

function showPromotedMemo(decision) {
  showEnding({
    title: 'Management',
    paragraphs: [
      decision,
      'Downstairs, someone reads a memo: "Welcome to the team! Meet the daily quota or lose the job."',
      'Your wrists feel wonderful.',
    ],
    button: 'Start at the bottom',
    day: game.day - 1, // offered at night, after the day moved on
  });
}

function restart() {
  game = newGame();
  startDay();
}

function payslipRow({ label, amount }) {
  const row = document.createElement('tr');
  for (const text of [label, formatMoney(amount)]) {
    const cell = document.createElement('td');
    cell.textContent = text;
    row.append(cell);
  }
  return row;
}

function choiceButton({ label, description, enabled, onChoose }) {
  const button = document.createElement('button');
  const details = document.createElement('small');
  details.textContent = description;
  button.append(label, details);
  button.disabled = !enabled;
  button.onclick = onChoose;
  return button;
}

function showMemo({ title, paragraphs, payslip = [], choices = [], button, onContinue }) {
  const memoButton = byId('memo-button');
  byId('memo-title').textContent = title;
  byId('memo-body').textContent = paragraphs.join('\n\n');
  const payslipLines = payslip.length ? [...payslip, { label: 'Savings', amount: game.savings }] : [];
  byId('memo-payslip').replaceChildren(...payslipLines.map(payslipRow));
  byId('memo-choices').replaceChildren(...choices.map(choiceButton));
  memoButton.textContent = button;
  memoButton.onclick = onContinue;
  byId('memo').hidden = false;

  byId('memo').inert = true; // a player still mashing Space must not skip the memo
  setTimeout(() => {
    byId('memo').inert = false;
    memoButton.focus({ preventScroll: true });
  }, 700);
}

// ---- Input: acts on press and release directly, because timing matters ----

const LEFT = 0;
const RIGHT = 1;
const GAME_KEYS = ['Space', 'Enter', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];

function press(side) {
  if (!inputBlocked()) currentPlushie().press?.(side);
}

function release() {
  if (game.playing) currentPlushie().release?.();
}

// The browser took the press away: no stitch, no penalty.
function cancelInput() {
  if (game.playing) currentPlushie().cancel?.();
}

function sideForKey(code) {
  if (code === 'ArrowLeft') return LEFT;
  if (code === 'ArrowRight') return RIGHT;
  return document.activeElement === byId('right') ? RIGHT : LEFT;
}

function listenToButton(button, side) {
  button.addEventListener('pointerdown', event => {
    button.setPointerCapture(event.pointerId); // letting go counts even after sliding off the button
    press(side);
  });
  button.addEventListener('pointerup', release);
  button.addEventListener('contextmenu', event => event.preventDefault()); // long press on phones
  button.addEventListener('click', event => {
    const fromScreenReader = event.detail === 0;
    if (!fromScreenReader) return;
    if (game.minigame.holding) release();
    else press(side);
  });
}

listenToButton(byId('left'), LEFT);
listenToButton(byId('right'), RIGHT);

document.querySelector('main').addEventListener('pointerdown', event => {
  if (game.playing) currentPlushie().dragStart?.(event);
});
addEventListener('pointermove', event => currentPlushie().dragMove?.(event));
addEventListener('pointerup', event => currentPlushie().dragEnd?.(event));
addEventListener('pointercancel', cancelInput);
addEventListener('blur', cancelInput);

addEventListener('keydown', event => {
  if (!game.playing || !GAME_KEYS.includes(event.code)) return;
  event.preventDefault();
  if (event.repeat) return;
  const plushie = currentPlushie();
  if (plushie.keyDown) plushie.keyDown(event.code);
  else if (event.code !== 'ArrowUp' && event.code !== 'ArrowDown') press(sideForKey(event.code));
});

addEventListener('keyup', event => {
  if (!game.playing || !GAME_KEYS.includes(event.code)) return;
  event.preventDefault();
  currentPlushie().keyUp?.(event.code);
  release();
});

// ---- Start ----

let lastFrameTime = 0;

function runFrame(now) {
  const seconds = Math.min(0.05, (now - lastFrameTime) / 1000); // capped, so a hidden tab pauses the day
  lastFrameTime = now;
  update(seconds);
  requestAnimationFrame(runFrame);
}

startPlushie();
draw();
showWelcomeMemo();
requestAnimationFrame(runFrame);
