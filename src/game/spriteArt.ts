import * as THREE from 'three';

const textureCache = new Map<string, THREE.CanvasTexture>();

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(canvas: HTMLCanvasElement, maxAnisotropy = 4): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

const INK = '#2b1d14';

function drawRoundedOutline(
  ctx: CanvasRenderingContext2D,
  drawFn: () => void,
  fill: string | CanvasGradient,
  lineWidth = 6,
) {
  ctx.beginPath();
  drawFn();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = lineWidth;
  ctx.strokeStyle = INK;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
}

function drawWitchSprite(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(256, 320);
  // Soft shadow aura behind feet is in 3D, so keep sprite crisp
  // Cloak / Dress
  drawRoundedOutline(
    ctx,
    () => {
      ctx.moveTo(92, 165);
      ctx.quadraticCurveTo(64, 245, 58, 286);
      ctx.quadraticCurveTo(128, 304, 198, 286);
      ctx.quadraticCurveTo(192, 245, 164, 165);
      ctx.closePath();
    },
    '#2f5d46',
    7,
  );

  // Cream apron / pinafore
  drawRoundedOutline(
    ctx,
    () => {
      ctx.moveTo(106, 174);
      ctx.quadraticCurveTo(96, 232, 92, 274);
      ctx.quadraticCurveTo(128, 284, 164, 274);
      ctx.quadraticCurveTo(160, 232, 150, 174);
      ctx.closePath();
    },
    '#f6ebd8',
    5,
  );

  // Little satchel strap & herb pouch
  ctx.beginPath();
  ctx.moveTo(98, 172);
  ctx.lineTo(156, 224);
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#7c4a26';
  ctx.stroke();

  drawRoundedOutline(
    ctx,
    () => {
      ctx.roundRect(144, 214, 26, 26, 8);
    },
    '#a36332',
    4,
  );

  // Cute boots
  drawRoundedOutline(
    ctx,
    () => {
      ctx.ellipse(106, 294, 14, 10, 0, 0, Math.PI * 2);
    },
    '#4a2e1d',
    5,
  );
  drawRoundedOutline(
    ctx,
    () => {
      ctx.ellipse(150, 294, 14, 10, 0, 0, Math.PI * 2);
    },
    '#4a2e1d',
    5,
  );

  // Arms
  drawRoundedOutline(
    ctx,
    () => {
      ctx.ellipse(78, 200, 14, 22, 0.35, 0, Math.PI * 2);
    },
    '#3b7357',
    5,
  );
  drawRoundedOutline(
    ctx,
    () => {
      ctx.ellipse(178, 200, 14, 22, -0.35, 0, Math.PI * 2);
    },
    '#3b7357',
    5,
  );

  // Hair back
  drawRoundedOutline(
    ctx,
    () => {
      ctx.ellipse(128, 134, 48, 46, 0, 0, Math.PI * 2);
    },
    '#5c3726',
    6,
  );

  // Face
  drawRoundedOutline(
    ctx,
    () => {
      ctx.ellipse(128, 132, 36, 34, 0, 0, Math.PI * 2);
    },
    '#fde2c8',
    6,
  );

  // Rosy cheeks
  ctx.fillStyle = 'rgba(244, 114, 132, 0.45)';
  ctx.beginPath();
  ctx.ellipse(106, 139, 8, 5, 0, 0, Math.PI * 2);
  ctx.ellipse(150, 139, 8, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cute eyes + shine
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.ellipse(113, 130, 5, 6.5, 0, 0, Math.PI * 2);
  ctx.ellipse(143, 130, 5, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(115, 128, 2, 0, Math.PI * 2);
  ctx.arc(145, 128, 2, 0, Math.PI * 2);
  ctx.fill();

  // Smile
  ctx.beginPath();
  ctx.arc(128, 140, 6, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = INK;
  ctx.stroke();

  // Hair bangs
  drawRoundedOutline(
    ctx,
    () => {
      ctx.moveTo(92, 124);
      ctx.quadraticCurveTo(110, 100, 128, 114);
      ctx.quadraticCurveTo(148, 100, 164, 124);
      ctx.quadraticCurveTo(148, 92, 128, 92);
      ctx.quadraticCurveTo(106, 92, 92, 124);
    },
    '#6e422e',
    5,
  );

  // Cozy Witch Hat brim
  drawRoundedOutline(
    ctx,
    () => {
      ctx.ellipse(128, 98, 68, 18, -0.06, 0, Math.PI * 2);
    },
    '#244637',
    6,
  );

  // Witch Hat cone
  drawRoundedOutline(
    ctx,
    () => {
      ctx.moveTo(86, 94);
      ctx.quadraticCurveTo(108, 36, 144, 16);
      ctx.quadraticCurveTo(154, 48, 166, 94);
      ctx.quadraticCurveTo(128, 104, 86, 94);
    },
    '#2d5a45',
    6,
  );

  // Amber hat ribbon + tiny glowing leaf charm
  drawRoundedOutline(
    ctx,
    () => {
      ctx.moveTo(89, 86);
      ctx.quadraticCurveTo(128, 96, 164, 86);
      ctx.lineTo(161, 75);
      ctx.quadraticCurveTo(128, 84, 92, 75);
      ctx.closePath();
    },
    '#d97706',
    4,
  );

  // Tiny leaf pin on hat
  drawRoundedOutline(
    ctx,
    () => {
      ctx.ellipse(152, 74, 11, 6, -0.5, 0, Math.PI * 2);
    },
    '#6ee7b7',
    3.5,
  );

  return c;
}

function drawNpcSprite(kind: string): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(256, 320);

  const palettes: Record<
    string,
    { coat: string; trim: string; hair: string; hat?: string; beard?: boolean; twoKids?: boolean; kid?: 'boy' | 'girl' }
  > = {
    npc_rowan: { coat: '#335c81', trim: '#cbd5e1', hair: '#92400e', hat: 'helm' },
    npc_gorm: { coat: '#7c2d12', trim: '#475569', hair: '#57534e', beard: true },
    npc_kids: { coat: '#d97706', trim: '#fef3c7', hair: '#451a03', twoKids: true },
    npc_kid_boy: { coat: '#d97706', trim: '#fef3c7', hair: '#451a03', kid: 'boy' },
    npc_kid_girl: { coat: '#2563eb', trim: '#fef3c7', hair: '#78350f', kid: 'girl' },
    npc_elder: { coat: '#6b4c7b', trim: '#f3e8ff', hair: '#e2e8f0', hat: 'kerchief' },
    npc_lyra: { coat: '#312e81', trim: '#fcd34d', hair: '#1e1b4b', hat: 'beret' },
    npc_bram: { coat: '#3f6212', trim: '#78350f', hair: '#713f12', hat: 'hood' },
  };

  const p = palettes[kind] || palettes.npc_rowan;

  if (p.twoKids || p.kid) {
    // Draw two adorable smaller village kids side-by-side!
    const drawKid = (ox: number, oy: number, coatCol: string, hairCol: string) => {
      drawRoundedOutline(
        ctx,
        () => {
          ctx.moveTo(ox - 24, oy + 10);
          ctx.quadraticCurveTo(ox - 34, oy + 68, ox - 30, oy + 92);
          ctx.quadraticCurveTo(ox, oy + 102, ox + 30, oy + 92);
          ctx.quadraticCurveTo(ox + 34, oy + 68, ox + 24, oy + 10);
          ctx.closePath();
        },
        coatCol,
        5,
      );
      drawRoundedOutline(
        ctx,
        () => {
          ctx.ellipse(ox, oy - 14, 28, 27, 0, 0, Math.PI * 2);
        },
        '#fde2c8',
        5,
      );
      drawRoundedOutline(
        ctx,
        () => {
          ctx.arc(ox, oy - 22, 29, Math.PI, 0);
          ctx.quadraticCurveTo(ox, oy - 16, ox - 29, oy - 22);
        },
        hairCol,
        4,
      );
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(ox - 10, oy - 14, 3.8, 0, Math.PI * 2);
      ctx.arc(ox + 10, oy - 14, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(244,114,132,0.45)';
      ctx.beginPath();
      ctx.ellipse(ox - 16, oy - 6, 5, 3, 0, 0, Math.PI * 2);
      ctx.ellipse(ox + 16, oy - 6, 5, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ox, oy - 7, 4.5, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.lineWidth = 3;
      ctx.strokeStyle = INK;
      ctx.stroke();
    };
    if (p.kid) {
      drawKid(128, 198, p.coat, p.hair);
      return c;
    }
    drawKid(90, 195, '#d97706', '#451a03');
    drawKid(166, 200, '#e11d48', '#78350f');
    return c;
  }

  // Body
  drawRoundedOutline(
    ctx,
    () => {
      ctx.moveTo(86, 162);
      ctx.quadraticCurveTo(64, 240, 66, 286);
      ctx.quadraticCurveTo(128, 302, 190, 286);
      ctx.quadraticCurveTo(192, 240, 170, 162);
      ctx.closePath();
    },
    p.coat,
    7,
  );

  // Trim / apron / tabard
  drawRoundedOutline(
    ctx,
    () => {
      ctx.roundRect(108, 170, 40, 102, 12);
    },
    p.trim,
    4,
  );

  // Boots
  drawRoundedOutline(
    ctx,
    () => {
      ctx.ellipse(104, 294, 15, 10, 0, 0, Math.PI * 2);
    },
    '#3f2618',
    5,
  );
  drawRoundedOutline(
    ctx,
    () => {
      ctx.ellipse(152, 294, 15, 10, 0, 0, Math.PI * 2);
    },
    '#3f2618',
    5,
  );

  // Head
  drawRoundedOutline(
    ctx,
    () => {
      ctx.ellipse(128, 126, 37, 36, 0, 0, Math.PI * 2);
    },
    '#fde2c8',
    6,
  );

  // Eyes & cheeks
  ctx.fillStyle = 'rgba(244, 114, 132, 0.4)';
  ctx.beginPath();
  ctx.ellipse(105, 134, 7, 4.5, 0, 0, Math.PI * 2);
  ctx.ellipse(151, 134, 7, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(113, 124, 5, 0, Math.PI * 2);
  ctx.arc(143, 124, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(115, 122, 1.8, 0, Math.PI * 2);
  ctx.arc(145, 122, 1.8, 0, Math.PI * 2);
  ctx.fill();

  if (p.beard) {
    drawRoundedOutline(
      ctx,
      () => {
        ctx.moveTo(94, 134);
        ctx.quadraticCurveTo(128, 198, 162, 134);
        ctx.quadraticCurveTo(128, 148, 94, 134);
      },
      '#57534e',
      5,
    );
  } else {
    ctx.beginPath();
    ctx.arc(128, 135, 6, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = INK;
    ctx.stroke();
  }

  // Hair / Hat
  if (p.hat === 'helm') {
    drawRoundedOutline(
      ctx,
      () => {
        ctx.arc(128, 108, 40, Math.PI, 0);
        ctx.lineTo(168, 116);
        ctx.lineTo(88, 116);
        ctx.closePath();
      },
      '#94a3b8',
      5,
    );
    // Feather plume
    drawRoundedOutline(
      ctx,
      () => {
        ctx.ellipse(152, 66, 18, 9, -0.5, 0, Math.PI * 2);
      },
      '#ef4444',
      4,
    );
  } else if (p.hat === 'beret') {
    drawRoundedOutline(
      ctx,
      () => {
        ctx.ellipse(128, 92, 46, 18, -0.15, 0, Math.PI * 2);
      },
      '#4338ca',
      5,
    );
  } else if (p.hat === 'kerchief') {
    drawRoundedOutline(
      ctx,
      () => {
        ctx.arc(128, 112, 42, Math.PI, 0);
        ctx.closePath();
      },
      '#a855f7',
      5,
    );
  } else if (p.hat === 'hood') {
    drawRoundedOutline(
      ctx,
      () => {
        ctx.arc(128, 110, 44, Math.PI * 0.92, 0.08 * Math.PI);
        ctx.quadraticCurveTo(128, 86, 84, 115);
      },
      '#365314',
      5,
    );
  } else {
    drawRoundedOutline(
      ctx,
      () => {
        ctx.arc(128, 106, 38, Math.PI, 0);
        ctx.closePath();
      },
      p.hair,
      5,
    );
  }

  return c;
}

function drawTreeSprite(variant: 'pine' | 'oak' | 'willow'): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(320, 420);

  // Trunk
  drawRoundedOutline(
    ctx,
    () => {
      ctx.moveTo(138, 260);
      ctx.quadraticCurveTo(136, 355, 120, 398);
      ctx.lineTo(200, 398);
      ctx.quadraticCurveTo(184, 355, 182, 260);
      ctx.closePath();
    },
    '#6d4428',
    7,
  );

  if (variant === 'pine') {
    const layers = [
      { y: 290, w: 118, h: 120, col: '#24523a' },
      { y: 215, w: 96, h: 112, col: '#2d6647' },
      { y: 145, w: 72, h: 105, col: '#3b7f59' },
    ];
    for (const l of layers) {
      drawRoundedOutline(
        ctx,
        () => {
          ctx.moveTo(160, l.y - l.h);
          ctx.quadraticCurveTo(160 + l.w * 0.55, l.y - 25, 160 + l.w, l.y);
          ctx.quadraticCurveTo(160, l.y + 18, 160 - l.w, l.y);
          ctx.quadraticCurveTo(160 - l.w * 0.55, l.y - 25, 160, l.y - l.h);
        },
        l.col,
        7,
      );
    }
  } else if (variant === 'oak') {
    const puffs = [
      { x: 106, y: 200, r: 66, col: '#2d6647' },
      { x: 214, y: 200, r: 66, col: '#2d6647' },
      { x: 160, y: 155, r: 84, col: '#3a7d56' },
      { x: 120, y: 140, r: 54, col: '#4a9468' },
      { x: 196, y: 145, r: 52, col: '#4a9468' },
    ];
    for (const p of puffs) {
      drawRoundedOutline(
        ctx,
        () => {
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        },
        p.col,
        7,
      );
    }
    // Little forest blossoms
    ctx.fillStyle = '#fde68a';
    for (const [fx, fy] of [
      [115, 140],
      [182, 122],
      [152, 185],
      [212, 188],
    ]) {
      ctx.beginPath();
      ctx.arc(fx, fy, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Enchanted glowing willow
    drawRoundedOutline(
      ctx,
      () => {
        ctx.arc(160, 155, 92, 0, Math.PI * 2);
      },
      '#28665b',
      7,
    );
    drawRoundedOutline(
      ctx,
      () => {
        ctx.arc(130, 135, 58, 0, Math.PI * 2);
      },
      '#358576',
      6,
    );
    ctx.fillStyle = '#a7f3d0';
    for (const [fx, fy] of [
      [105, 190],
      [135, 225],
      [185, 220],
      [215, 185],
      [160, 145],
    ]) {
      ctx.beginPath();
      ctx.arc(fx, fy, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  return c;
}

function drawHerbSprite(herbId: string): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(192, 192);

  // Soft grass tuft base
  drawRoundedOutline(
    ctx,
    () => {
      ctx.moveTo(56, 166);
      ctx.quadraticCurveTo(96, 146, 136, 166);
      ctx.quadraticCurveTo(96, 176, 56, 166);
    },
    '#346b45',
    5,
  );

  if (herbId === 'dewmint') {
    for (const [angle, lx, ly] of [
      [-0.5, 74, 118],
      [0.5, 118, 118],
      [0, 96, 86],
    ]) {
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(angle);
      drawRoundedOutline(
        ctx,
        () => {
          ctx.ellipse(0, 0, 22, 38, 0, 0, Math.PI * 2);
        },
        '#34d399',
        6,
      );
      ctx.restore();
    }
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.arc(90, 82, 6, 0, Math.PI * 2);
    ctx.arc(116, 110, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (herbId === 'crimson_cap') {
    // Two cute red spotted mushrooms
    const drawShroom = (mx: number, my: number, scale: number) => {
      ctx.save();
      ctx.translate(mx, my);
      ctx.scale(scale, scale);
      drawRoundedOutline(
        ctx,
        () => {
          ctx.roundRect(-14, 0, 28, 42, 10);
        },
        '#fef3c7',
        6,
      );
      drawRoundedOutline(
        ctx,
        () => {
          ctx.arc(0, 4, 42, Math.PI, 0);
          ctx.quadraticCurveTo(0, 16, -42, 4);
        },
        '#ef4444',
        6,
      );
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.arc(-16, -12, 7, 0, Math.PI * 2);
      ctx.arc(14, -18, 6, 0, Math.PI * 2);
      ctx.arc(4, -2, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
    drawShroom(80, 120, 0.95);
    drawShroom(128, 134, 0.65);
  } else if (herbId === 'moonbloom') {
    // Glowing stem + star petals
    ctx.beginPath();
    ctx.moveTo(96, 162);
    ctx.quadraticCurveTo(86, 120, 96, 86);
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#34d399';
    ctx.stroke();

    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
      drawRoundedOutline(
        ctx,
        () => {
          ctx.ellipse(96 + Math.cos(a) * 24, 78 + Math.sin(a) * 24, 15, 22, a, 0, Math.PI * 2);
        },
        '#818cf8',
        5,
      );
    }
    drawRoundedOutline(
      ctx,
      () => {
        ctx.arc(96, 78, 14, 0, Math.PI * 2);
      },
      '#fef08a',
      4,
    );
  } else if (herbId === 'emberberry') {
    // Leafy bush with glowing orange berries
    drawRoundedOutline(
      ctx,
      () => {
        ctx.arc(96, 114, 44, 0, Math.PI * 2);
      },
      '#2f6f44',
      6,
    );
    for (const [bx, by] of [
      [76, 102],
      [112, 98],
      [96, 124],
      [118, 126],
      [78, 128],
    ]) {
      drawRoundedOutline(
        ctx,
        () => {
          ctx.arc(bx, by, 12, 0, Math.PI * 2);
        },
        '#f97316',
        4,
      );
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.arc(bx - 3, by - 4, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (herbId === 'crystal_moss') {
    // Mossy stone + turquoise crystals
    drawRoundedOutline(
      ctx,
      () => {
        ctx.ellipse(96, 146, 48, 22, 0, 0, Math.PI * 2);
      },
      '#64748b',
      6,
    );
    const shards = [
      [72, 138, 62, 86, 86, 86],
      [92, 138, 96, 56, 114, 72],
      [112, 140, 128, 92, 134, 116],
    ];
    for (const [x1, y1, tx, ty, x2, y2] of shards) {
      drawRoundedOutline(
        ctx,
        () => {
          ctx.moveTo(x1, y1);
          ctx.lineTo(tx, ty);
          ctx.lineTo(x2, y2);
          ctx.lineTo(x1 + 22, y1);
          ctx.closePath();
        },
        '#2dd4bf',
        5,
      );
    }
  } else {
    // wild_honey: golden beehive / honey drop on stump
    drawRoundedOutline(
      ctx,
      () => {
        ctx.roundRect(62, 124, 68, 42, 8);
      },
      '#78350f',
      6,
    );
    drawRoundedOutline(
      ctx,
      () => {
        ctx.ellipse(96, 98, 34, 36, 0, 0, Math.PI * 2);
      },
      '#f59e0b',
      6,
    );
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(68, 90);
    ctx.lineTo(124, 90);
    ctx.moveTo(66, 108);
    ctx.lineTo(126, 108);
    ctx.stroke();
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.arc(82, 82, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  return c;
}

function drawCauldronSprite(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(256, 256);

  // Fire logs & glow beneath
  drawRoundedOutline(
    ctx,
    () => {
      ctx.ellipse(128, 224, 64, 18, 0, 0, Math.PI * 2);
    },
    '#ea580c',
    5,
  );
  // Cauldron pot
  drawRoundedOutline(
    ctx,
    () => {
      ctx.ellipse(128, 152, 74, 64, 0, 0, Math.PI * 2);
    },
    '#334155',
    7,
  );
  // Rim
  drawRoundedOutline(
    ctx,
    () => {
      ctx.ellipse(128, 102, 72, 22, 0, 0, Math.PI * 2);
    },
    '#475569',
    6,
  );
  // Bubbling emerald potion inside
  ctx.fillStyle = '#34d399';
  ctx.beginPath();
  ctx.ellipse(128, 102, 56, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wooden spoon sticking out
  ctx.save();
  ctx.translate(160, 82);
  ctx.rotate(0.45);
  drawRoundedOutline(
    ctx,
    () => {
      ctx.roundRect(-6, -54, 12, 74, 5);
    },
    '#b45309',
    4,
  );
  ctx.restore();

  // Bubbles
  ctx.fillStyle = '#a7f3d0';
  ctx.beginPath();
  ctx.arc(110, 74, 8, 0, Math.PI * 2);
  ctx.arc(136, 56, 6, 0, Math.PI * 2);
  ctx.arc(124, 88, 5, 0, Math.PI * 2);
  ctx.fill();

  return c;
}

export function getSpriteTexture(key: string, maxAnisotropy = 4): THREE.CanvasTexture {
  const existing = textureCache.get(key);
  if (existing) return existing;

  let canvas: HTMLCanvasElement;
  if (key === 'player_witch') {
    canvas = drawWitchSprite();
  } else if (key.startsWith('npc_')) {
    canvas = drawNpcSprite(key);
  } else if (key === 'tree_pine') {
    canvas = drawTreeSprite('pine');
  } else if (key === 'tree_oak') {
    canvas = drawTreeSprite('oak');
  } else if (key === 'tree_willow') {
    canvas = drawTreeSprite('willow');
  } else if (key.startsWith('herb_')) {
    canvas = drawHerbSprite(key.replace('herb_', ''));
  } else if (key === 'cauldron') {
    canvas = drawCauldronSprite();
  } else {
    canvas = drawHerbSprite('dewmint');
  }

  const tex = finalizeTexture(canvas, maxAnisotropy);
  textureCache.set(key, tex);
  return tex;
}

export function createGroundTexture(kind: 'forest' | 'town' | 'water'): THREE.CanvasTexture {
  const key = `ground_${kind}`;
  const existing = textureCache.get(key);
  if (existing) return existing;

  const [c, ctx] = makeCanvas(512, 512);
  if (kind === 'forest') {
    ctx.fillStyle = '#4c7a49';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 420; i++) {
      const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
      const y = (Math.sin(i * 78.233) * 43758.5453) % 1;
      const px = Math.abs(x) * 512;
      const py = Math.abs(y) * 512;
      ctx.fillStyle = i % 3 === 0 ? '#5c8f53' : i % 3 === 1 ? '#3e693c' : '#73a363';
      ctx.beginPath();
      ctx.ellipse(px, py, 6 + (i % 5), 3 + (i % 3), 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'town') {
    ctx.fillStyle = '#bfa684';
    ctx.fillRect(0, 0, 512, 512);
    // Warm cobblestone pattern
    const rows = 8;
    const cols = 8;
    const cw = 512 / cols;
    const ch = 512 / rows;
    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        const offset = (r % 2) * (cw * 0.5);
        const x = (col * cw + offset) % 512;
        const y = r * ch;
        const shade = ((r * 7 + col * 13) % 3);
        ctx.fillStyle = shade === 0 ? '#cbb596' : shade === 1 ? '#b89f7d' : '#d5c1a3';
        ctx.beginPath();
        ctx.roundRect(x + 3, y + 3, cw - 6, ch - 6, 10);
        ctx.fill();
        ctx.strokeStyle = 'rgba(72, 52, 34, 0.25)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
  } else {
    const grad = ctx.createLinearGradient(0, 0, 512, 0);
    grad.addColorStop(0, '#2c7a7b');
    grad.addColorStop(0.5, '#4fd1c5');
    grad.addColorStop(1, '#2c7a7b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 4;
    for (let i = 0; i < 24; i++) {
      const y = i * 22;
      ctx.beginPath();
      ctx.moveTo(40 + (i % 3) * 40, y);
      ctx.quadraticCurveTo(180, y + 8, 320, y);
      ctx.stroke();
    }
  }

  const tex = finalizeTexture(c, 4);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  textureCache.set(key, tex);
  return tex;
}

export function createRadialShadowTexture(): THREE.CanvasTexture {
  const key = 'radial_shadow';
  const existing = textureCache.get(key);
  if (existing) return existing;

  const [c, ctx] = makeCanvas(128, 128);
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  grad.addColorStop(0, 'rgba(24, 16, 10, 0.48)');
  grad.addColorStop(0.65, 'rgba(24, 16, 10, 0.18)');
  grad.addColorStop(1, 'rgba(24, 16, 10, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  const tex = finalizeTexture(c, 1);
  textureCache.set(key, tex);
  return tex;
}

const fileTextureCache = new Map<string, THREE.Texture>();
const textureLoader = new THREE.TextureLoader();

export function getCustomAssetTexture(spriteName: string, maxAnisotropy = 4): THREE.Texture {
  const existing = fileTextureCache.get(spriteName);
  if (existing) return existing;

  const tex = textureLoader.load(`/assets/sprites/${spriteName}.webp`);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  fileTextureCache.set(spriteName, tex);
  return tex;
}

const painterlyTexCache = new Map<string, THREE.CanvasTexture>();

export function getWatercolorSurfaceTexture(baseHex: string, grain = 0.09): THREE.CanvasTexture {
  const key = `${baseHex}:${grain}`;
  const existing = painterlyTexCache.get(key);
  if (existing) return existing;

  const [c, ctx] = makeCanvas(128, 128);
  const col = new THREE.Color(baseHex);
  const r = Math.round(col.r * 255);
  const g = Math.round(col.g * 255);
  const b = Math.round(col.b * 255);
  ctx.fillStyle = `rgb(${r},${g},${b})`;
  ctx.fillRect(0, 0, 128, 128);

  // Soft watercolor blotches so 3D surfaces share the warm hand-painted storybook feel
  for (let i = 0; i < 42; i++) {
    const x = ((i * 73) % 128);
    const y = ((i * 47) % 128);
    const rad = 14 + (i % 5) * 6;
    const delta = (i % 2 === 0 ? 1 : -1) * Math.round(255 * grain);
    const rr = Math.max(0, Math.min(255, r + delta));
    const gg = Math.max(0, Math.min(255, g + delta));
    const bb = Math.max(0, Math.min(255, b + delta));
    const grad = ctx.createRadialGradient(x, y, 2, x, y, rad);
    grad.addColorStop(0, `rgba(${rr},${gg},${bb},0.34)`);
    grad.addColorStop(1, `rgba(${rr},${gg},${bb},0)`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }

  const tex = finalizeTexture(c, 2);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  painterlyTexCache.set(key, tex);
  return tex;
}

let lyraPortraitCache: string | null = null;

export function getLyraPortraitDataUrl(): string {
  if (lyraPortraitCache) return lyraPortraitCache;
  const [c, ctx] = makeCanvas(240, 260);
  // Subtle watercolor scholar portrait matching the NPC concept art style
  const ink = '#3b281c';
  // Indigo cloak shoulders
  ctx.beginPath();
  ctx.moveTo(42, 250);
  ctx.quadraticCurveTo(48, 168, 120, 158);
  ctx.quadraticCurveTo(192, 168, 198, 250);
  ctx.closePath();
  const cloakGrad = ctx.createLinearGradient(50, 160, 190, 250);
  cloakGrad.addColorStop(0, '#5b568e');
  cloakGrad.addColorStop(1, '#393561');
  ctx.fillStyle = cloakGrad;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = ink;
  ctx.stroke();

  // Cream collar & gold clasp
  ctx.beginPath();
  ctx.moveTo(96, 160);
  ctx.lineTo(120, 196);
  ctx.lineTo(144, 160);
  ctx.closePath();
  ctx.fillStyle = '#f3e7d0';
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(120, 180, 8, 0, Math.PI * 2);
  ctx.fillStyle = '#eab308';
  ctx.fill();
  ctx.stroke();

  // Back hair
  ctx.beginPath();
  ctx.ellipse(120, 114, 56, 62, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#4c4673';
  ctx.fill();
  ctx.stroke();

  // Neck & head
  ctx.fillStyle = '#f8dec9';
  ctx.fillRect(108, 136, 24, 24);
  ctx.beginPath();
  ctx.ellipse(120, 108, 38, 42, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#fbe3d0';
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Rosy cheeks & gentle eyes
  ctx.fillStyle = 'rgba(244, 114, 182, 0.25)';
  ctx.beginPath();
  ctx.ellipse(98, 116, 8, 5, 0, 0, Math.PI * 2);
  ctx.ellipse(142, 116, 8, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.arc(104, 107, 4.2, 0, Math.PI * 2);
  ctx.arc(136, 107, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(105.5, 105.5, 1.5, 0, Math.PI * 2);
  ctx.arc(137.5, 105.5, 1.5, 0, Math.PI * 2);
  ctx.fill();

  // Gentle smile
  ctx.beginPath();
  ctx.arc(120, 121, 7, 0.2, Math.PI - 0.2);
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Bangs & moon circlet
  ctx.beginPath();
  ctx.moveTo(78, 102);
  ctx.quadraticCurveTo(96, 64, 120, 74);
  ctx.quadraticCurveTo(146, 64, 162, 102);
  ctx.quadraticCurveTo(142, 88, 120, 92);
  ctx.quadraticCurveTo(98, 88, 78, 102);
  ctx.fillStyle = '#635c8f';
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Pointed scholar hat
  ctx.beginPath();
  ctx.ellipse(120, 72, 66, 15, -0.05, 0, Math.PI * 2);
  ctx.fillStyle = '#474270';
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(86, 70);
  ctx.quadraticCurveTo(116, 12, 158, 18);
  ctx.quadraticCurveTo(142, 42, 152, 70);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  lyraPortraitCache = c.toDataURL('image/png');
  return lyraPortraitCache;
}


