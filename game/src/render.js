// Every pixel the game paints, in one place: the four rooms, Mara, the cat and
// the gull, the hotspot rings and labels, the dialogue panel, the inventory
// strip, the title screen and the win screen. All art is drawn in code — no
// image files — on a fixed 1280x720 logical canvas scaled to the window.

import { DIALOGUE, FIELD, FONT, INVENTORY, ITEMS, MARA, PALETTE, UI_FONT, WIND_CLICKS } from './config.js';
import { SCENE_BASE, SCENE_CLIFF, SCENE_COTTAGE, SCENE_LAMP, SCREEN_TITLE, SCREEN_WIN } from './world.js';

const SCENE_NAMES = {
  [SCENE_COTTAGE]: 'The Keeper’s Cottage',
  [SCENE_CLIFF]: 'The Cliff Path',
  [SCENE_BASE]: 'The Lighthouse Workshop',
  [SCENE_LAMP]: 'The Lamp Room',
};

const OBJECTIVES = {
  [SCENE_COTTAGE]: 'Gather what the night needs: oil, matches, fish.',
  [SCENE_CLIFF]: 'The gull knows the lighthouse. Ask it.',
  [SCENE_BASE]: 'Feed the cat, oil the clockwork, wind it thrice.',
  [SCENE_LAMP]: 'Turn the mirrors true, then light the lamp.',
};

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, value, x, y, font, color, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(value, x, y);
}

function stars(ctx, random, count, width, height) {
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < count; i += 1) {
    const x = random() * width;
    const y = random() * height * 0.55;
    const r = 0.6 + random() * 1.4;
    ctx.globalAlpha = 0.35 + random() * 0.65;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function moon(ctx, x, y) {
  ctx.fillStyle = '#f5edd0';
  ctx.beginPath();
  ctx.arc(x, y, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ddd2ae';
  ctx.beginPath();
  ctx.arc(x - 10, y - 6, 7, 0, Math.PI * 2);
  ctx.arc(x + 12, y + 10, 5, 0, Math.PI * 2);
  ctx.fill();
}

function sea(ctx, y, width, ambient) {
  const gradient = ctx.createLinearGradient(0, y, 0, y + 220);
  gradient.addColorStop(0, '#1d4258');
  gradient.addColorStop(1, '#0d1b33');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, y, width, 220);
  ctx.strokeStyle = 'rgba(191, 232, 255, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    const waveY = y + 30 + i * 36;
    ctx.beginPath();
    for (let x = 0; x <= width; x += 16) {
      const yy = waveY + Math.sin(x / 90 + ambient * 0.8 + i * 1.7) * 5;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
}

function lighthouseSilhouette(ctx, x, baseY, scale, beamOn, ambient) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#39445e';
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.lineTo(-22, -190);
  ctx.lineTo(22, -190);
  ctx.lineTo(34, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2e3748';
  ctx.fillRect(-26, -150, 52, 14);
  ctx.fillRect(-24, -100, 48, 12);
  ctx.fillStyle = beamOn ? PALETTE.lampGlow : '#3a4a63';
  ctx.beginPath();
  ctx.arc(0, -206, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#232a38';
  ctx.fillRect(-20, -228, 40, 14);
  ctx.beginPath();
  ctx.moveTo(-20, -228);
  ctx.lineTo(0, -246);
  ctx.lineTo(20, -228);
  ctx.closePath();
  ctx.fill();
  if (beamOn) {
    const sweep = Math.sin(ambient * 0.5) * 0.5;
    ctx.save();
    ctx.translate(0, -206);
    ctx.rotate(-0.12 + sweep * 0.2);
    const beam = ctx.createLinearGradient(0, 0, 320, 0);
    beam.addColorStop(0, 'rgba(255, 233, 168, 0.85)');
    beam.addColorStop(1, 'rgba(255, 233, 168, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(320, -42);
    ctx.lineTo(320, 42);
    ctx.lineTo(0, 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

/** Mara, the young keeper: red cloak, gold hair, a lantern in her hand. */
function drawMara(ctx, x, floorY, facing, walking, ambient) {
  const bob = walking ? Math.sin(ambient * 14) * 3 : Math.sin(ambient * 2) * 1;
  const y = floorY + bob;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  // Lantern glow.
  const glow = ctx.createRadialGradient(14, -52, 2, 14, -52, 34);
  glow.addColorStop(0, 'rgba(255, 233, 168, 0.55)');
  glow.addColorStop(1, 'rgba(255, 233, 168, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(14, -52, 34, 0, Math.PI * 2);
  ctx.fill();
  // Cloak.
  ctx.fillStyle = PALETTE.maraCloak;
  ctx.beginPath();
  ctx.moveTo(0, -58);
  ctx.quadraticCurveTo(16, -56, 18, -30);
  ctx.lineTo(24, 0);
  ctx.lineTo(-24, 0);
  ctx.lineTo(-18, -30);
  ctx.quadraticCurveTo(-16, -56, 0, -58);
  ctx.closePath();
  ctx.fill();
  // Hood and hair.
  ctx.fillStyle = PALETTE.maraHair;
  ctx.beginPath();
  ctx.arc(0, -66, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(3, -64, 10, 0, Math.PI * 2);
  ctx.fill();
  // Arm and lantern.
  ctx.strokeStyle = PALETTE.maraCloak;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(8, -44);
  ctx.lineTo(16, -52);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(9, -60, 10, 14);
  ctx.fillStyle = PALETTE.lampGlow;
  ctx.fillRect(11, -58, 6, 10);
  ctx.restore();
}

function drawCat(ctx, x, y, fed, ambient) {
  ctx.save();
  ctx.translate(x, y);
  const tail = Math.sin(ambient * 2.2) * 6;
  ctx.fillStyle = PALETTE.catFur;
  // Tail.
  ctx.beginPath();
  ctx.moveTo(-26, -8);
  ctx.quadraticCurveTo(-44, -26, -34, -34 + tail * 0.3);
  ctx.lineWidth = 7;
  ctx.strokeStyle = PALETTE.catFur;
  ctx.stroke();
  // Body.
  ctx.beginPath();
  ctx.ellipse(0, -14, 34, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head.
  ctx.beginPath();
  ctx.arc(30, -26, 13, 0, Math.PI * 2);
  ctx.fill();
  // Ears.
  ctx.beginPath();
  ctx.moveTo(20, -34);
  ctx.lineTo(24, -46);
  ctx.lineTo(30, -36);
  ctx.moveTo(32, -36);
  ctx.lineTo(38, -46);
  ctx.lineTo(40, -34);
  ctx.fill();
  // Eye.
  ctx.fillStyle = fed ? '#7fd08a' : '#ffd94d';
  ctx.beginPath();
  ctx.arc(33, -27, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawGull(ctx, x, y, ambient) {
  const bob = Math.sin(ambient * 3) * 3;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = PALETTE.gull;
  ctx.beginPath();
  ctx.ellipse(0, 0, 26, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(24, -12, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2a541';
  ctx.beginPath();
  ctx.moveTo(32, -13);
  ctx.lineTo(44, -10);
  ctx.lineTo(32, -8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.arc(27, -14, 2, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  ctx.fillStyle = '#c9d2de';
  ctx.beginPath();
  ctx.ellipse(-4, -4, 18, 8, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawItemIcon(ctx, id, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  if (id === ITEMS.oil.id) {
    ctx.fillStyle = '#7d8a99';
    roundRect(ctx, -size * 0.32, -size * 0.3, size * 0.6, size * 0.6, 6);
    ctx.fill();
    ctx.strokeStyle = '#5a6673';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(size * 0.28, -size * 0.1);
    ctx.lineTo(size * 0.48, -size * 0.42);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(-size * 0.12, -size * 0.42, size * 0.24, size * 0.14);
  } else if (id === ITEMS.fish.id) {
    ctx.fillStyle = '#c98f5f';
    ctx.beginPath();
    ctx.ellipse(0, 0, size * 0.34, size * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-size * 0.3, 0);
    ctx.lineTo(-size * 0.5, -size * 0.2);
    ctx.lineTo(-size * 0.5, size * 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#222';
    ctx.beginPath();
    ctx.arc(size * 0.2, -size * 0.03, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === ITEMS.matches.id) {
    ctx.fillStyle = '#a33b2e';
    roundRect(ctx, -size * 0.3, -size * 0.28, size * 0.6, size * 0.56, 4);
    ctx.fill();
    ctx.strokeStyle = '#e8d9b0';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-size * 0.18, -size * 0.34);
    ctx.lineTo(-size * 0.05, size * 0.1);
    ctx.moveTo(size * 0.05, -size * 0.34);
    ctx.lineTo(size * 0.18, size * 0.1);
    ctx.stroke();
    ctx.fillStyle = '#e2574c';
    ctx.beginPath();
    ctx.arc(-size * 0.18, -size * 0.36, 4, 0, Math.PI * 2);
    ctx.arc(size * 0.05, -size * 0.36, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === ITEMS.key.id) {
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(-size * 0.16, 0, size * 0.16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(size * 0.42, 0);
    ctx.moveTo(size * 0.26, 0);
    ctx.lineTo(size * 0.26, size * 0.14);
    ctx.moveTo(size * 0.38, 0);
    ctx.lineTo(size * 0.38, size * 0.14);
    ctx.stroke();
  }
  ctx.restore();
}

export function createRenderer(canvas, random) {
  const ctx = canvas.getContext('2d');
  // A fixed sky of stars, drawn once per scene from the seeded stream.
  const starField = [];
  for (let i = 0; i < 90; i += 1) {
    starField.push({ x: random() * FIELD.width, y: random() * 380, r: 0.6 + random() * 1.4, a: 0.35 + random() * 0.65 });
  }

  function paintStars() {
    ctx.fillStyle = '#ffffff';
    for (const star of starField) {
      ctx.globalAlpha = star.a;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function floor(y = 560) {
    ctx.fillStyle = '#2c2f38';
    ctx.fillRect(0, y, FIELD.width, INVENTORY.y - y);
    ctx.fillStyle = '#3a3f4b';
    ctx.fillRect(0, y, FIELD.width, 6);
  }

  function skyGradient(top, bottom) {
    const gradient = ctx.createLinearGradient(0, 0, 0, INVENTORY.y);
    gradient.addColorStop(0, top);
    gradient.addColorStop(1, bottom);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, FIELD.width, INVENTORY.y);
  }

  function drawCottage(state) {
    skyGradient('#241a12', '#3a2a1a');
    // Wall and floor.
    ctx.fillStyle = PALETTE.cottageWall;
    ctx.fillRect(0, 0, FIELD.width, 560);
    ctx.fillStyle = '#7a5f42';
    ctx.fillRect(0, 540, FIELD.width, 20);
    ctx.fillStyle = '#5d4630';
    ctx.fillRect(0, 560, FIELD.width, 88);
    // Window with the night sea.
    ctx.fillStyle = '#2a2118';
    ctx.fillRect(460, 140, 190, 190);
    ctx.fillStyle = PALETTE.nightSky;
    ctx.fillRect(470, 150, 170, 170);
    ctx.fillStyle = '#f5edd0';
    ctx.beginPath();
    ctx.arc(600, 190, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2a2118';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(555, 150);
    ctx.lineTo(555, 320);
    ctx.moveTo(470, 235);
    ctx.lineTo(640, 235);
    ctx.stroke();
    // Bed.
    ctx.fillStyle = PALETTE.cottageRoof;
    roundRect(ctx, 60, 420, 220, 60, 8);
    ctx.fill();
    ctx.fillStyle = '#e8ddc4';
    roundRect(ctx, 70, 400, 200, 34, 8);
    ctx.fill();
    ctx.fillStyle = '#c0392b';
    roundRect(ctx, 70, 392, 60, 40, 8);
    ctx.fill();
    // Table with the note and the fish.
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(680, 380, 260, 14);
    ctx.fillRect(700, 394, 12, 90);
    ctx.fillRect(908, 394, 12, 90);
    if (!state.flags.noteRead) {
      ctx.fillStyle = '#fdf6e3';
      ctx.save();
      ctx.translate(740, 360);
      ctx.rotate(-0.08);
      ctx.fillRect(-30, -22, 60, 44);
      ctx.strokeStyle = '#8a7a5a';
      ctx.lineWidth = 2;
      ctx.strokeRect(-30, -22, 60, 44);
      ctx.restore();
    }
    if (!state.flags.fishTaken) drawItemIcon(ctx, ITEMS.fish.id, 880, 360, 56);
    // Shelf with oil and matches.
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(960, 300, 200, 12);
    if (!state.flags.oilTaken) drawItemIcon(ctx, ITEMS.oil.id, 1020, 268, 52);
    if (!state.flags.matchesTaken) drawItemIcon(ctx, ITEMS.matches.id, 1115, 272, 40);
    // Door.
    ctx.fillStyle = '#4a3220';
    ctx.fillRect(1150, 330, 110, 230);
    ctx.fillStyle = '#5d4630';
    ctx.fillRect(1162, 342, 86, 218);
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(1232, 450, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawCliff(state) {
    skyGradient(PALETTE.nightSky, '#274060');
    paintStars();
    moon(ctx, 1050, 110);
    sea(ctx, 430, FIELD.width, state.ambient);
    // Cliff and path.
    ctx.fillStyle = PALETTE.cliff;
    ctx.beginPath();
    ctx.moveTo(0, 560);
    ctx.lineTo(0, 470);
    ctx.lineTo(420, 440);
    ctx.lineTo(900, 480);
    ctx.lineTo(1280, 430);
    ctx.lineTo(1280, 560);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c9a86a';
    ctx.beginPath();
    ctx.moveTo(0, 560);
    ctx.lineTo(0, 520);
    ctx.lineTo(420, 495);
    ctx.lineTo(900, 530);
    ctx.lineTo(1280, 490);
    ctx.lineTo(1280, 560);
    ctx.closePath();
    ctx.fill();
    // The lighthouse, dark for now, far to the right.
    lighthouseSilhouette(ctx, 1150, 470, 0.62, false, state.ambient);
    // Cottage door, back the way she came.
    ctx.fillStyle = '#4a3220';
    ctx.fillRect(40, 330, 100, 230);
    ctx.fillStyle = '#5d4630';
    ctx.fillRect(50, 342, 80, 218);
    // Gull on its post.
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(348, 400, 10, 90);
    drawGull(ctx, 353, 392, state.ambient);
    // Signpost.
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(560, 400, 10, 90);
    ctx.fillStyle = '#c9a86a';
    ctx.fillRect(520, 380, 90, 26);
    text(ctx, 'LIGHTHOUSE', 565, 398, `bold 13px ${UI_FONT}`, '#3a2a1a', 'center');
    // Stairs up, right.
    ctx.fillStyle = '#4a4a52';
    for (let i = 0; i < 5; i += 1) {
      ctx.fillRect(1080 + i * 16, 500 - i * 12, 160 - i * 16, 12);
    }
  }

  function drawBase(state) {
    skyGradient('#1a2029', '#2c3242');
    ctx.fillStyle = '#3d4350';
    ctx.fillRect(0, 0, FIELD.width, 560);
    ctx.fillStyle = '#2c313c';
    for (let y = 60; y < 560; y += 70) ctx.fillRect(0, y, FIELD.width, 3);
    ctx.fillStyle = '#343a47';
    ctx.fillRect(0, 560, FIELD.width, 88);
    // Door back to the cliff.
    ctx.fillStyle = '#4a3220';
    ctx.fillRect(40, 330, 100, 230);
    ctx.fillStyle = '#5d4630';
    ctx.fillRect(50, 342, 80, 218);
    // Workbench.
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(200, 400, 200, 14);
    ctx.fillRect(212, 414, 12, 80);
    ctx.fillRect(376, 414, 12, 80);
    ctx.fillStyle = '#8a8f99';
    ctx.beginPath();
    ctx.arc(260, 388, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(330, 390, 12, 0, Math.PI * 2);
    ctx.fill();
    // The cat, and the key once she moves.
    drawCat(ctx, 545, 520, state.flags.catFed, state.ambient);
    if (state.flags.catFed && !state.flags.keyTaken) {
      drawItemIcon(ctx, ITEMS.key.id, 595, 528, 44);
    }
    // Clockwork mechanism: brass gears.
    const wound = state.flags.wound;
    ctx.fillStyle = '#5a4632';
    roundRect(ctx, 700, 290, 190, 210, 10);
    ctx.fill();
    ctx.fillStyle = state.flags.mechanismOiled ? '#8a6d3b' : '#6b5a44';
    for (const [gx, gy, gr] of [[745, 350, 26], [820, 330, 20], [790, 410, 30], [845, 450, 18]]) {
      ctx.beginPath();
      ctx.arc(gx, gy, gr, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#3a2f22';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(gx, gy, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#3a2f22';
      ctx.fill();
      ctx.fillStyle = state.flags.mechanismOiled ? '#8a6d3b' : '#6b5a44';
    }
    // Winding crank and its progress.
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(890, 360);
    ctx.lineTo(920, 330);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(920, 330, 8, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, `Wound ${wound}/${WIND_CLICKS}`, 795, 480, `bold 15px ${UI_FONT}`, PALETTE.text, 'center');
    // Stair door.
    ctx.fillStyle = '#4a3220';
    ctx.fillRect(1000, 280, 150, 280);
    ctx.fillStyle = state.flags.doorUnlocked ? '#6b4a2f' : '#3a2a1a';
    ctx.fillRect(1012, 292, 126, 268);
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(1125, 430, 7, 0, Math.PI * 2);
    ctx.fill();
    if (!state.flags.doorUnlocked) {
      ctx.fillStyle = '#d9a441';
      ctx.fillRect(1118, 400, 14, 22);
    }
  }

  function drawLamp(state) {
    skyGradient('#2a1e3f', '#7a4a5a');
    // Dawn line on the horizon, seen through the window: a gold sky, the sun
    // half up, and the dark sea below it.
    ctx.fillStyle = '#1c2436';
    ctx.fillRect(160, 190, 150, 160);
    const dawn = ctx.createLinearGradient(0, 200, 0, 340);
    dawn.addColorStop(0, '#f7b267');
    dawn.addColorStop(1, '#e2725b');
    ctx.fillStyle = dawn;
    ctx.fillRect(170, 200, 130, 140);
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(235, 300, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#16324a';
    ctx.fillRect(170, 322, 130, 18);
    ctx.strokeStyle = '#1c2436';
    ctx.lineWidth = 6;
    ctx.strokeRect(160, 190, 150, 160);
    // Round room.
    ctx.fillStyle = '#4a4238';
    ctx.beginPath();
    ctx.ellipse(640, 560, 640, 90, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#5d5346';
    ctx.fillRect(0, 560, FIELD.width, 88);
    // Hatch down.
    ctx.fillStyle = '#3a2f22';
    roundRect(ctx, 60, 500, 110, 60, 6);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 3;
    ctx.strokeRect(68, 508, 94, 44);
    // The three mirrors on their stands.
    const mirrors = state.flags.mirrors;
    const positions = [[345, 260], [605, 220], [865, 260]];
    for (let i = 0; i < 3; i += 1) {
      const [mx, my] = positions[i];
      const angle = mirrors[i] * (Math.PI / 4);
      ctx.strokeStyle = '#6b5a44';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(mx, my + 60);
      ctx.lineTo(mx, my + 120);
      ctx.stroke();
      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(angle);
      ctx.fillStyle = '#bfe8ff';
      ctx.fillRect(-8, -52, 16, 104);
      ctx.strokeStyle = PALETTE.brass;
      ctx.lineWidth = 4;
      ctx.strokeRect(-8, -52, 16, 104);
      ctx.restore();
      const aligned = mirrors[i] === [2, 1, 3][i];
      ctx.fillStyle = aligned ? '#7fd08a' : '#8b93a3';
      ctx.beginPath();
      ctx.arc(mx, my + 92, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    // The beam, once the mirrors run true.
    if (state.flags.mirrors.every((a, i) => a === [2, 1, 3][i])) {
      const beam = ctx.createLinearGradient(345, 260, 1100, 300);
      beam.addColorStop(0, 'rgba(255, 233, 168, 0.5)');
      beam.addColorStop(1, 'rgba(255, 233, 168, 0.05)');
      ctx.strokeStyle = beam;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(345, 260);
      ctx.lineTo(605, 220);
      ctx.lineTo(865, 260);
      ctx.lineTo(1100, 300);
      ctx.stroke();
    }
    // The great lamp.
    const lit = state.flags.lampLit;
    if (lit) {
      const glow = ctx.createRadialGradient(1100, 300, 10, 1100, 300, 190);
      glow.addColorStop(0, 'rgba(255, 233, 168, 0.9)');
      glow.addColorStop(1, 'rgba(255, 233, 168, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(1100, 300, 190, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#2e3748';
    ctx.fillRect(1040, 380, 120, 40);
    ctx.fillStyle = lit ? PALETTE.lampGlow : '#8fb8d8';
    ctx.beginPath();
    ctx.arc(1100, 300, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(1100, 300, 62, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(1100, 238);
    ctx.lineTo(1100, 190);
    ctx.moveTo(1040, 300);
    ctx.lineTo(1160, 300);
    ctx.stroke();
    ctx.fillStyle = '#2e3748';
    ctx.beginPath();
    ctx.moveTo(1060, 190);
    ctx.lineTo(1100, 160);
    ctx.lineTo(1140, 190);
    ctx.closePath();
    ctx.fill();
  }

  function drawHotspots(state, hotspots, hoverId) {
    const pulse = 0.55 + Math.sin(state.ambient * 3) * 0.25;
    for (const hotspot of hotspots) {
      const hovered = hotspot.id === hoverId;
      ctx.save();
      ctx.globalAlpha = hovered ? 1 : pulse * 0.8;
      ctx.strokeStyle = PALETTE.hotspot;
      ctx.lineWidth = hovered ? 3 : 2;
      ctx.setLineDash([8, 6]);
      roundRect(ctx, hotspot.rect.x, hotspot.rect.y, hotspot.rect.w, hotspot.rect.h, 10);
      ctx.stroke();
      ctx.setLineDash([]);
      // A sparkle at the hotspot's corner, so it reads as usable at a glance.
      const sx = hotspot.rect.x + hotspot.rect.w - 8;
      const sy = hotspot.rect.y + 8;
      ctx.fillStyle = PALETTE.hotspot;
      ctx.beginPath();
      ctx.moveTo(sx, sy - 7);
      ctx.lineTo(sx + 2.5, sy - 2.5);
      ctx.lineTo(sx + 7, sy);
      ctx.lineTo(sx + 2.5, sy + 2.5);
      ctx.lineTo(sx, sy + 7);
      ctx.lineTo(sx - 2.5, sy + 2.5);
      ctx.lineTo(sx - 7, sy);
      ctx.lineTo(sx - 2.5, sy - 2.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      if (hovered) {
        ctx.font = `bold 15px ${UI_FONT}`;
        const labelWidth = ctx.measureText(hotspot.label).width + 20;
        const lx = Math.max(8, Math.min(FIELD.width - labelWidth - 8, hotspot.rect.x + hotspot.rect.w / 2 - labelWidth / 2));
        const ly = Math.max(8, hotspot.rect.y - 34);
        ctx.fillStyle = 'rgba(20, 26, 40, 0.92)';
        roundRect(ctx, lx, ly, labelWidth, 26, 6);
        ctx.fill();
        ctx.strokeStyle = PALETTE.hotspot;
        ctx.lineWidth = 1;
        ctx.stroke();
        text(ctx, hotspot.label, lx + labelWidth / 2, ly + 18, `bold 15px ${UI_FONT}`, PALETTE.text, 'center');
      }
    }
  }

  function drawDialogue(state) {
    const dialogue = state.dialogue;
    if (!dialogue) return;
    ctx.fillStyle = 'rgba(10, 14, 24, 0.45)';
    ctx.fillRect(0, 0, FIELD.width, INVENTORY.y);
    ctx.fillStyle = PALETTE.dialogue;
    roundRect(ctx, DIALOGUE.x, DIALOGUE.y, DIALOGUE.width, DIALOGUE.height, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 3;
    ctx.stroke();
    text(ctx, dialogue.speaker, DIALOGUE.x + 28, DIALOGUE.y + 36, `bold 20px ${FONT}`, '#8a5a1e');
    const lines = dialogue.lines.slice(dialogue.index, dialogue.index + 3);
    lines.forEach((line, i) => {
      text(ctx, line, DIALOGUE.x + 28, DIALOGUE.y + 68 + i * 26, `19px ${FONT}`, PALETTE.dialogueText);
    });
    text(ctx, 'click to continue ▾', DIALOGUE.x + DIALOGUE.width - 28, DIALOGUE.y + DIALOGUE.height - 12, `13px ${UI_FONT}`, '#8a7a5a', 'right');
  }

  function drawMessage(state) {
    if (!state.message || state.dialogue) return;
    ctx.font = `16px ${UI_FONT}`;
    const width = Math.min(FIELD.width - 48, ctx.measureText(state.message).width + 36);
    const x = (FIELD.width - width) / 2;
    ctx.fillStyle = 'rgba(20, 26, 40, 0.92)';
    roundRect(ctx, x, 606, width, 32, 8);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 1;
    ctx.stroke();
    text(ctx, state.message, FIELD.width / 2, 628, `16px ${UI_FONT}`, PALETTE.text, 'center');
  }

  function drawInventory(state) {
    ctx.fillStyle = PALETTE.inventory;
    ctx.fillRect(0, INVENTORY.y, FIELD.width, INVENTORY.height);
    ctx.fillStyle = PALETTE.panelEdge;
    ctx.fillRect(0, INVENTORY.y, FIELD.width, 3);
    text(ctx, 'INVENTORY', INVENTORY.firstX, INVENTORY.y + 22, `bold 12px ${UI_FONT}`, PALETTE.muted);
    state.inventory.forEach((id, i) => {
      const x = INVENTORY.slotsX + i * (INVENTORY.slot + INVENTORY.gap);
      const y = INVENTORY.y + 8;
      const selected = state.selected === id;
      ctx.fillStyle = selected ? '#3a2f1a' : '#232b3d';
      roundRect(ctx, x, y, INVENTORY.slot, 56, 8);
      ctx.fill();
      ctx.strokeStyle = selected ? PALETTE.hotspot : '#3a4356';
      ctx.lineWidth = selected ? 3 : 1;
      ctx.stroke();
      drawItemIcon(ctx, id, x + INVENTORY.slot / 2, y + 26, 40);
      text(ctx, ITEMS[id].name, x + INVENTORY.slot / 2, y + 50, `11px ${UI_FONT}`, PALETTE.text, 'center');
    });
    if (state.inventory.length === 0) {
      text(ctx, 'Empty — click things in the room to pick them up.', INVENTORY.slotsX, INVENTORY.y + 42, `14px ${UI_FONT}`, PALETTE.muted);
    }
    const objective = OBJECTIVES[state.scene];
    text(ctx, objective, FIELD.width - 16, INVENTORY.y + 42, `italic 14px ${UI_FONT}`, PALETTE.muted, 'right');
  }

  function drawHud(state, best) {
    text(ctx, SCENE_NAMES[state.scene], 16, 32, `bold 20px ${FONT}`, PALETTE.text);
    const minutes = Math.floor(state.elapsed / 60);
    const seconds = Math.floor(state.elapsed % 60);
    const time = `${minutes}:${String(seconds).padStart(2, '0')}`;
    text(ctx, `Time ${time}    Clicks ${state.clicks}`, FIELD.width - 16, 32, `15px ${UI_FONT}`, PALETTE.muted, 'right');
    if (best > 0) {
      const bm = Math.floor(best / 60);
      const bs = Math.floor(best % 60);
      text(ctx, `Best finish ${bm}:${String(bs).padStart(2, '0')}`, FIELD.width - 16, 56, `13px ${UI_FONT}`, PALETTE.muted, 'right');
    }
  }

  function drawTitle(best) {
    skyGradient(PALETTE.nightSky, '#274060');
    paintStars();
    moon(ctx, 1050, 110);
    sea(ctx, 470, FIELD.width, 0);
    lighthouseSilhouette(ctx, 640, 560, 1.15, true, 0.6);
    ctx.fillStyle = 'rgba(10, 16, 30, 0.42)';
    ctx.fillRect(0, 0, FIELD.width, INVENTORY.y);
    text(ctx, 'MARA AND THE', 640, 150, `bold 44px ${FONT}`, PALETTE.lampGlow, 'center');
    text(ctx, 'CLOCKWORK LIGHTHOUSE', 640, 205, `bold 44px ${FONT}`, PALETTE.lampGlow, 'center');
    text(ctx, 'A point-and-click adventure in four rooms', 640, 248, `italic 22px ${FONT}`, PALETTE.text, 'center');
    text(ctx, 'The great lamp is dark, and dawn is coming. Gather oil, matches and fish —', 640, 330, `18px ${UI_FONT}`, PALETTE.text, 'center');
    text(ctx, 'feed the cat, wake the clockwork, turn the mirrors true, and light the lamp.', 640, 358, `18px ${UI_FONT}`, PALETTE.text, 'center');
    text(ctx, 'Click a glowing outline to walk there and use it. Click an inventory item,', 640, 410, `16px ${UI_FONT}`, PALETTE.muted, 'center');
    text(ctx, 'then click where to use it. P pauses. Space continues a conversation.', 640, 436, `16px ${UI_FONT}`, PALETTE.muted, 'center');
    text(ctx, '— CLICK TO BEGIN —', 640, 520, `bold 22px ${UI_FONT}`, PALETTE.hotspot, 'center');
    if (best > 0) {
      const bm = Math.floor(best / 60);
      const bs = Math.floor(best % 60);
      text(ctx, `Fastest finish so far: ${bm}:${String(bs).padStart(2, '0')}`, 640, 560, `15px ${UI_FONT}`, PALETTE.muted, 'center');
    }
  }

  function drawWin(state, best) {
    skyGradient('#3a2a4a', PALETTE.dawnSky);
    ctx.fillStyle = '#f7b267';
    ctx.beginPath();
    ctx.arc(640, 300, 60, 0, Math.PI * 2);
    ctx.fill();
    sea(ctx, 470, FIELD.width, state.ambient);
    lighthouseSilhouette(ctx, 640, 560, 1.15, true, state.ambient);
    ctx.fillStyle = 'rgba(20, 16, 30, 0.35)';
    ctx.fillRect(0, 0, FIELD.width, INVENTORY.y);
    text(ctx, 'THE LAMP IS LIT!', 640, 150, `bold 48px ${FONT}`, '#fff3cf', 'center');
    text(ctx, 'The beam sweeps out over the sea, and the ships turn for home.', 640, 200, `italic 22px ${FONT}`, PALETTE.text, 'center');
    const minutes = Math.floor(state.elapsed / 60);
    const seconds = Math.floor(state.elapsed % 60);
    text(ctx, `Finished in ${minutes}:${String(seconds).padStart(2, '0')}  •  ${state.clicks} clicks`, 640, 250, `20px ${UI_FONT}`, PALETTE.text, 'center');
    if (best > 0 && state.elapsed <= best) {
      text(ctx, 'A new fastest finish!', 640, 288, `bold 18px ${UI_FONT}`, PALETTE.hotspot, 'center');
    }
    text(ctx, 'Mara did it. The dawn came up gold, and the lighthouse was ready.', 640, 340, `18px ${UI_FONT}`, PALETTE.text, 'center');
    text(ctx, '— CLICK TO PLAY AGAIN —', 640, 520, `bold 22px ${UI_FONT}`, PALETTE.hotspot, 'center');
  }

  function draw(state, screen, best, hotspots, hoverId) {
    const scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, FIELD.width, FIELD.height);
    if (screen === SCREEN_TITLE) {
      drawTitle(best);
      return;
    }
    if (screen === SCREEN_WIN) {
      drawWin(state, best);
      return;
    }
    if (state.scene === SCENE_COTTAGE) drawCottage(state);
    else if (state.scene === SCENE_CLIFF) drawCliff(state);
    else if (state.scene === SCENE_BASE) drawBase(state);
    else drawLamp(state);
    drawMara(ctx, state.mara.x, MARA.floorY, state.mara.facing, state.mara.walking, state.ambient);
    drawHotspots(state, hotspots, hoverId);
    drawHud(state, best);
    drawMessage(state);
    drawDialogue(state);
    drawInventory(state);
  }

  return { draw };
}
