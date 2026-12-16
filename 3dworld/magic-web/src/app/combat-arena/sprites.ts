// Pixel-art sprites for Combat Arena. Each one is painted once, when the game starts, into a small offscreen
// canvas (1 canvas pixel = 1 art pixel). There are no image files to download; drawing them is one drawImage each.

export const S = 2.5; // game units per art pixel

type Pal = Record<string, string>;
export type Img = HTMLCanvasElement;

const canvas = (w: number, h: number) => {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    return c;
};

// rows of characters -> pixels; '.' (or any char missing from the palette) is transparent
function fromRows(rows: string[], pal: Pal, flip = false): Img {
    const w = rows[0].length, h = rows.length, c = canvas(w, h), g = c.getContext("2d")!;
    for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
            const col = pal[rows[y][x]];
            if (!col) continue;
            g.fillStyle = col;
            g.fillRect(flip ? w - 1 - x : x, y, 1, 1);
        }
    }
    return c;
}

// same shape, one colour (for the hurt flash, the reload blink and shot soldiers)
const mono = (pal: Pal, color: string): Pal => Object.fromEntries(Object.keys(pal).map((k) => [k, color]));

// small seeded random, so the generated art looks the same every time
function rng(seed: number) {
    return () => {
        seed = (seed + 0x6d2b79f5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

// paint a w×h image pixel by pixel from a function
function paint(w: number, h: number, seed: number, fn: (x: number, y: number, r: () => number) => string | null): Img {
    const c = canvas(w, h), g = c.getContext("2d")!, r = rng(seed);
    for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
            const col = fn(x, y, r);
            if (col) { g.fillStyle = col; g.fillRect(x, y, 1, 1); }
        }
    }
    return c;
}

// add a 1-pixel outline around a sprite, so dark sprites stand out on the dark sky
function outlined(img: Img, color: string): Img {
    const shape = canvas(img.width, img.height), sg = shape.getContext("2d")!;
    sg.drawImage(img, 0, 0);
    sg.globalCompositeOperation = "source-in"; // keep the shape, paint it one colour
    sg.fillStyle = color;
    sg.fillRect(0, 0, shape.width, shape.height);
    const c = canvas(img.width + 2, img.height + 2), g = c.getContext("2d")!;
    g.drawImage(shape, 1, 0); g.drawImage(shape, 1, 2); g.drawImage(shape, 0, 1); g.drawImage(shape, 2, 1);
    g.drawImage(img, 1, 1);
    return c;
}

// tile an image into a bigger one (ground and wall strips; rebuilt only when the screen size changes)
export function tiled(tile: Img, w: number, h: number): Img {
    const c = canvas(Math.max(1, Math.ceil(w)), Math.max(1, Math.ceil(h))), g = c.getContext("2d")!;
    for (let y = 0; y < c.height; y += tile.height) for (let x = 0; x < c.width; x += tile.width) g.drawImage(tile, x, y);
    return c;
}

// ---- people: 20×24, facing right, outlined like the reference ----
export const PS = 1.75; // game units per art pixel for people, parachutes and the rifle (finer than S)

const HEAD = [
    "......oooooo........",
    ".....oHHlHHHHo......",
    "....oHHHlHHHHHo.....",
    "...ohHHHHHHHHHHo....",
    "..ohhhhhhhhhhhhho...",
    "....osSSSSSESo......",
    "....osSSSSSSSo......",
    ".....ossSSSo........",
];
const BODY_RIFLE = [ // rifle held across the chest, pointing forward
    "..oBBBooLUUUUo......",
    "..oBBBoLUUUUuUo.....",
    "..oBbBoLUUUSSGGGGGGo",
    "..oBbBoLUWWgGGo.....",
    "..oBBBoLUUuUUo......",
    "...ooooeeyeeeo......",
    ".....oUUuUUUo.......",
];
const BODY_ARMS = [ // the player's rifle is drawn separately, turning toward the mouse
    "..oBBBooLUUUUo......",
    "..oBBBoLUUUUuUo.....",
    "..oBbBoLUUUUUSSo....",
    "..oBbBoLUUUUuSo.....",
    "..oBBBoLUUuUUo......",
    "...ooooeeyeeeo......",
    ".....oUUuUUUo.......",
];
const LEGS_A = [ // running, legs apart
    ".....oUUuo.oUUo.....",
    "....oUUuo...oUUo....",
    "....oUUo.....oUUo...",
    "...oUUo......oUUo...",
    "...oUUo.......oUUo..",
    "..oKKKo.......oKKKo.",
    ".oKKKKo.......oKKKKo",
    ".okkkko.......okkkko",
    "....................",
];
const LEGS_B = [ // running, legs passing
    ".....oUUuUo.........",
    ".....oUUuUo.........",
    "......oUUo..........",
    "......oUuo..........",
    "......oUUo..........",
    ".....oKKKo..........",
    ".....oKKKKo.........",
    ".....okkkko.........",
    "....................",
];
const LEGS_JUMP = [ // in the air (also the parachute pose)
    ".....oUUuUUo........",
    "....oUUo.oUUo.......",
    "...oUUo...oUUo......",
    "..oKKKo....oUUo.....",
    "..okkko.....oKKKo...",
    "............okkko...",
    "....................",
    "....................",
    "....................",
];

const SKIN = { S: "#f2c18d", s: "#d9a066", E: "#111111" };
const PLAYER: Pal = {
    ...SKIN, o: "#0f1a33", H: "#2f5fb3", h: "#1f3f80", l: "#5b8ae0", B: "#5b6470", b: "#3d434c",
    U: "#3f73c9", u: "#2b549a", L: "#6b9be6", e: "#1a2238", y: "#d4a017", K: "#2a2f3a", k: "#171a22",
};
const ENEMY: Pal = {
    ...SKIN, o: "#1c2412", H: "#4f6b2a", h: "#3a4f1f", l: "#6d8f3a", B: "#7a5530", b: "#5a3d20",
    U: "#5c7a2e", u: "#435a22", L: "#7a9a42", e: "#3a2a16", y: "#d4a017", K: "#5a3a1e", k: "#3a2410",
    G: "#3b3f45", g: "#22262b", W: "#8b5a2b",
};

// [facing right, facing left]
const both = (rows: string[], pal: Pal): [Img, Img] => [fromRows(rows, pal), fromRows(rows, pal, true)];

// the player's rifle, pointing right; drawn rotated toward the mouse
const RIFLE = [
    "......g.......",
    "WWWgggggggggGG",
    "WWWWgGgg......",
    "..W..gg.......",
];
const RIFLE_PAL: Pal = { W: "#8b5a2b", g: "#22262b", G: "#4b5058" };

// parachute: green and white panels, darker lower edge, an outline, and cords to the shoulders
function parachute(): Img {
    const w = 22, h = 14;
    const cords: [number, number, number, number][] = [[2, 9, 7, 13], [8, 9, 9, 13], [14, 9, 13, 13], [20, 9, 15, 13]];
    return paint(w, h, 1, (x, y) => {
        if (y < 9) {
            const dx = (x + 0.5 - 11) / 11, dy = (y + 0.5 - 9) / 9, d = dx * dx + dy * dy;
            if (d >= 1) return null;
            if (d > 0.78 || y === 8) return "#1c2412";
            const green = ((x / (w / 6)) | 0) % 2 === 0, shade = y > 5;
            return green ? (shade ? "#3f6212" : "#4d7c0f") : (shade ? "#c8c8bf" : "#eeeee6");
        }
        for (const [x0, y0, x1, y1] of cords) {
            const t = (y - y0) / (y1 - y0);
            if (Math.abs(x - (x0 + (x1 - x0) * t)) < 0.6) return "#9ca3af";
        }
        return null;
    });
}

const MINI_BOMB = [
    ".......Y.",
    "......f.O",
    ".....f...",
    "..kkkk...",
    ".kwkkkk..",
    "kwkkkkkk.",
    "kkkkkkkk.",
    ".kkkkkk..",
    "..kkkk...",
];

const BIG_BOMB = [ // falls nose down
    "FF...FF",
    "FFFFFFF",
    ".FFFFF.",
    "..ooo..",
    ".OOOOO.",
    "OOOOOOO",
    "YkYkYkY",
    "OOOOOOO",
    "OOOOOOO",
    "OOOOOOO",
    "OOOOOOO",
    ".OOOOO.",
    "..OYO..",
    "...Y...",
];

const NUKE = [
    "FF............",
    "FFOOOOOOOOO...",
    ".OOOYYYOkOOOO.",
    "OOOOYkYOkOOOOY",
    ".OOOYYYOkOOOO.",
    "FFOOOOOOOOO...",
    "FF............",
];

const COIN = [
    "..ooo..",
    ".oYYYo.",
    "oYWYYYo",
    "oYYdYYo",
    "oYYdYYo",
    ".oYYYo.",
    "..ooo..",
];

// fiery pixel ball: white-hot core, yellow, orange, red rim, grey smoke and sparks
function explosion(n: number, seed: number): Img {
    return paint(n, n, seed, (x, y, r) => {
        const dx = x + 0.5 - n / 2, dy = y + 0.5 - n / 2;
        const d = Math.sqrt(dx * dx + dy * dy) / (n / 2) + (r() - 0.5) * 0.3;
        if (d < 0.3) return "#fff7c2";
        if (d < 0.5) return "#fde047";
        if (d < 0.7) return "#f97316";
        if (d < 0.85) return "#dc2626";
        if (d < 1) return r() < 0.55 ? "#57534e" : null;
        return r() < 0.03 ? "#fbbf24" : null;
    });
}

// mushroom cloud: cap, stem and a flat base ring
function mushroom(): Img {
    const w = 30, h = 32;
    const fire = (d: number) => d < 0.4 ? "#fff7c2" : d < 0.6 ? "#fde047" : d < 0.8 ? "#f97316" : d < 0.95 ? "#dc2626" : "#78716c";
    return paint(w, h, 7, (x, y, r) => {
        const n = (r() - 0.5) * 0.25;
        const cap = Math.sqrt(((x - 15) / 13) ** 2 + ((y - 9) / 8) ** 2) + n;
        if (cap < 1) return fire(cap);
        const base = Math.sqrt(((x - 15) / 15) ** 2 + ((y - 28) / 4) ** 2) + n;
        if (base < 1) return fire(Math.max(0.5, base));
        if (y > 14 && y < 28 && Math.abs(x - 15) < 3.5 + (y - 14) * 0.08) return fire(Math.abs(x - 15) / 5 + 0.3 + n);
        return null;
    });
}

// soft pixel cloud: a few overlapping bumps, lighter on top
function cloud(w: number, h: number, seed: number): Img {
    const r0 = rng(seed);
    const bumps = [0.25, 0.5, 0.75].map((cx) => ({ x: cx * w, y: h * (0.55 + r0() * 0.15), r: h * (0.35 + r0() * 0.25) }));
    return paint(w, h, seed, (x, y) => {
        if (y > h - 2) return null;
        const inside = bumps.some((b) => (x - b.x) ** 2 + ((y - b.y) * 1.3) ** 2 < b.r * b.r);
        if (!inside) return null;
        return y > h * 0.7 ? "#93c5fd" : y > h * 0.5 ? "#bfdbfe" : "#e0f2fe";
    });
}

// 16×16 grass tile: blades on top, dirt with pebbles below
function grass(): Img {
    const blades = Array.from({ length: 16 }, (_, i) => 1 + ((i * 7) % 3));
    return paint(16, 16, 3, (x, y, r) => {
        if (y < 3) return y >= 3 - blades[x] ? (r() < 0.3 ? "#86efac" : "#4ade80") : null;
        if (y < 6) return r() < 0.25 ? "#15803d" : "#22c55e";
        const v = r();
        return v < 0.05 ? "#a8a29e" : v < 0.25 ? "#5c3412" : "#7c4a1e";
    });
}

// 16×16 yellow mud tile
function mud(): Img {
    return paint(16, 16, 5, (x, y, r) => {
        if (y < 2) return r() < 0.4 ? "#e5c35a" : "#d4af37";
        const v = r();
        return v < 0.04 ? "#8b7355" : v < 0.22 ? "#a8841c" : v < 0.3 ? "#e0bb4a" : "#c9a227";
    });
}

// 16×16 stone bricks for the walls
function stone(): Img {
    return paint(16, 16, 9, (x, y, r) => {
        const row = (y / 4) | 0, off = row % 2 ? 4 : 0;
        if (y % 4 === 3 || (x + off) % 8 === 7) return "#3f3a36";
        return r() < 0.2 ? "#6b6460" : "#57524d";
    });
}

export function makeArt() {
    const coinPal = { o: "#a16207", Y: "#facc15", W: "#fef9c3", d: "#ca8a04" };
    const enemyPose = [...HEAD, ...BODY_RIFLE, ...LEGS_JUMP];
    const rifleDown = [...RIFLE].reverse();
    return {
        // player frames: [walk A, walk B, jump], each [right, left]; red copies for the hurt flash
        player: [LEGS_A, LEGS_B, LEGS_JUMP].map((legs) => both([...HEAD, ...BODY_ARMS, ...legs], PLAYER)),
        playerHurt: [LEGS_A, LEGS_B, LEGS_JUMP].map((legs) => both([...HEAD, ...BODY_ARMS, ...legs], mono(PLAYER, "#ef4444"))),
        enemy: both(enemyPose, ENEMY),
        enemyWhite: both(enemyPose, mono(ENEMY, "#ffffff")),
        enemyDead: both(enemyPose, mono(ENEMY, "#6b7280")),
        chute: parachute(),
        rifle: [fromRows(RIFLE, RIFLE_PAL), fromRows(rifleDown, RIFLE_PAL)], // [aiming right, aiming left (flipped so the stock stays below)]
        // bombs get a light outline (white for the catchable mini bombs) so they're easy to see on the dark sky
        bomb: outlined(fromRows(MINI_BOMB, { k: "#1f2937", w: "#6b7280", f: "#a16207", Y: "#fde047", O: "#f97316" }), "#f1f5f9"),
        bigBomb: outlined(fromRows(BIG_BOMB, { F: "#4b5320", o: "#3f4520", O: "#6b7a3a", Y: "#facc15", k: "#1f2937" }), "#fca5a5"),
        nuke: fromRows(NUKE, { F: "#4b5320", O: "#6b7a3a", Y: "#facc15", k: "#1f2937" }),
        coin: fromRows(COIN, coinPal),
        boom: explosion(24, 11),
        mushroom: mushroom(),
        clouds: [cloud(14, 6, 21), cloud(22, 9, 22), cloud(32, 12, 23)],
        grass: grass(),
        mud: mud(),
        stone: stone(),
    };
}

export type Art = ReturnType<typeof makeArt>;
