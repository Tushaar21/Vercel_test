"use client";

import { useEffect, useRef, useState } from "react";
import type { Card, GameConfig } from "./config";
import { makeArt, PS, S, tiled, type Img } from "./sprites";

/*
 * Combat Arena: a tiny canvas game, built to be as light as possible.
 * - one <canvas>, opaque context (alpha:false); pixel art is painted once into small offscreen canvases (no image files)
 * - ground and wall strips are pre-tiled when the screen size changes, so each is one drawImage per frame
 * - all game state lives in this effect's closure; React re-renders only when the status or the card dialog changes
 * - every moving thing sits in a pre-allocated typed array (no allocations, so no GC hitches)
 * - the loop stops completely while paused, and pauses itself when the tab is hidden
 * - frame time is capped, the pixel ratio is capped at 2, and collisions use squared distances (no sqrt)
 * - tuning numbers come from game-config.md, parsed on the server
 */

const H = 1000;           // logical height; logical width follows the screen. Bigger = everything looks smaller
const K = H / 540;        // speed scale, so the game feels as fast at any H
const GROUND = 40;
const FLOOR = H - GROUND; // y of the ground's top
const PW = 26, PH = 38;   // player hitbox (the sprite is 35×42)
const GRAVITY = 1900 * K;
const SHIELD_R = 62;      // shield distance from the player's centre
const GUN_LEN = 18;       // rifle muzzle distance from the player's centre
const MAX = 128;          // pool size for bombs, explosions and enemy bullets
const MAX_SOLDIERS = 16, MAX_SHOTS = 32, MAX_COINS = 48, CLOUDS = 6;
const EFFECTS = new Set(["shield", "damage", "catch", "ammo", "wall", "hp", "firerate", "regen"]);

type Status = "ready" | "running" | "paused" | "cards" | "dead" | "over" | "won";
type Offer = { i: number; card: Card; why: string | null };
type Shop = { dp: number; offer: Offer[] };

export default function Game({ cfg }: { cfg: GameConfig }) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const api = useRef<{ toggle(): void; replay(): void; revive(): void; closeCards(): void; buy(i: number): void } | null>(null);
    const [status, setUiStatus] = useState<Status>("ready");
    const [shop, setShop] = useState<Shop | null>(null);

    useEffect(() => {
        const canvas = canvasRef.current!;
        const ctx = canvas.getContext("2d", { alpha: false, desynchronized: true })!;
        const art = makeArt();

        // tuning, from game-config.md (with defaults if a row is missing)
        const n = (k: string, d: number) => cfg.values[k] ?? d;
        const MAX_HP = n("player.hp", 10), SPEED = n("player.speed", 320) * K, JUMP = n("player.jump", 680) * K;
        const REVIVES = n("player.revives", 1);
        const MAX_EN = n("player.shield_energy", 10), EN_REGEN = n("player.shield_recharge", 0.25), EN_COST = n("player.shield_block_cost", 1);
        const AMMO = n("player.gun_ammo", 5), RELOAD = n("player.reload_time", 1), FIRE_DELAY = n("player.fire_delay", 0.4);
        const MINI_BLAST = n("bombs.mini_blast", 72), BIG_BLAST = n("bombs.big_blast", 96);
        const ROUND_TIME = n("rounds.round_time", 30), LAST_ROUND = n("rounds.last_round", 10);
        const WALL_CLOSE = n("rounds.wall_close", 4) / 100, CARDS_SHOWN = n("rounds.cards_shown", 4);
        const ROUND_DP = n("rounds.round_dp", 20), MUD_ROUND = n("rounds.mud_round", 6);
        const D_BOMB = n("damage.bomb", 1), D_BLAST = n("damage.explosion", 1), D_BULLET = n("damage.bullet", 0.5);
        const B_MINI = n("bombs.mini_speed", 50), B_ACCEL = n("bombs.mini_accel", 160), B_BIG = n("bombs.big_speed", 220), B_UP = n("bombs.round_speedup", 8) / 100;
        const D_NUKE = n("damage.nuke", 5), SHIELD_BOMB = n("damage.shield_bomb", 0.5);
        const SHIELD_ROUND = n("items.shield", 2), GUN_ROUND = n("items.gun", 2);
        const COIN_DP = n("items.dp_coin", 1), COIN_CHANCE = n("items.dp_drop_chance", 30) / 100, COIN_LIFE = n("items.dp_coin_time", 10);
        const START_NUKES = n("items.nuke", 0);
        const SOLDIER_ROUND = n("soldiers.round", 3), S_FIRE = n("soldiers.fire_delay", 2.2);
        const S_MAG = n("soldiers.magazine", 3), S_RELOAD = n("soldiers.reload_time", 2.5);
        const S_SHIELD_ROUND = n("soldiers.shield_round", 9), S_SHIELD_TIME = n("soldiers.shield_time", 2);

        let W = 1400, cssW = 1, cssH = 1;
        let status: Status = "ready", before: Status = "paused";
        let raf = 0, last = 0;
        // pre-tiled ground and wall strips and the sky gradient, rebuilt on resize
        let grassStrip: Img = art.grass, mudStrip: Img = art.mud, wallStrip: Img = art.stone;
        let sky: CanvasGradient | string = "#0f172a";

        // player
        let px = 0, py = 0, vy = 0, onGround = true, face = 0, walk = 0; // face: 0 right, 1 left
        let maxHp = MAX_HP, hp = MAX_HP, hurt = 0, safe = 0, revives = REVIVES, fireDelay = FIRE_DELAY, cool = 0, regen = EN_REGEN; // regen = shield energy per second; cool = time until the gun can fire again; hurt = red flash, safe = invulnerable after a revive
        let energy = MAX_EN, shieldCos2 = 0.5, ammo = AMMO, reload = 0;
        let dp = 0, nukes = START_NUKES, caught = 0, nukeT = 0;
        // card effects
        let shieldMult = SHIELD_BOMB, dmgMult = 1, catchPer = 0, ammoCap = AMMO, brokenL = false, brokenR = false;
        let offer: number[] = [];
        // aim (unit vector toward the mouse) and the mouse, in game units
        let mx = 0, my = 0, ax = 0, ay = -1;
        // round
        let round = 1, time = 0, spawnIn = 0, soldierIn = 0;
        let wallL = 0, wallR = 0;
        // bombs (kind 0 = mini bomb, 1 = bigger bomb)
        const bx = new Float32Array(MAX), by = new Float32Array(MAX), bv = new Float32Array(MAX), bk = new Uint8Array(MAX);
        let bombs = 0;
        // explosions: position, age, max radius, already hit the player
        const ex = new Float32Array(MAX), ey = new Float32Array(MAX), et = new Float32Array(MAX), er = new Float32Array(MAX), eh = new Uint8Array(MAX);
        let blasts = 0;
        // soldiers: position, shot cooldown, dead, bullets left, reload timer, shield wait (-1 = none), shield time
        const sx = new Float32Array(MAX_SOLDIERS), sy = new Float32Array(MAX_SOLDIERS), sc = new Float32Array(MAX_SOLDIERS);
        const sd = new Uint8Array(MAX_SOLDIERS), sm = new Uint8Array(MAX_SOLDIERS), sr = new Float32Array(MAX_SOLDIERS);
        const sw = new Float32Array(MAX_SOLDIERS), ss = new Float32Array(MAX_SOLDIERS);
        let soldiers = 0;
        // enemy bullets
        const qx = new Float32Array(MAX), qy = new Float32Array(MAX), qvx = new Float32Array(MAX), qvy = new Float32Array(MAX);
        let bullets = 0;
        // the player's gun shots
        const gx = new Float32Array(MAX_SHOTS), gy = new Float32Array(MAX_SHOTS), gvx = new Float32Array(MAX_SHOTS), gvy = new Float32Array(MAX_SHOTS);
        let shots = 0;
        // DP coins dropped by explosions: position, fall speed, age
        const kx = new Float32Array(MAX_COINS), ky = new Float32Array(MAX_COINS), kv = new Float32Array(MAX_COINS), kt = new Float32Array(MAX_COINS);
        let coins = 0;
        // background clouds
        const cx_ = new Float32Array(CLOUDS), cy_ = new Float32Array(CLOUDS), cv_ = new Float32Array(CLOUDS), ci_ = new Uint8Array(CLOUDS);
        // input
        let left = false, right = false, jump = false;

        const hasShield = () => round >= SHIELD_ROUND;
        const shieldUp = () => hasShield() && energy >= EN_COST;
        const hasGun = () => round >= GUN_ROUND;

        const shuffle = () => {
            const idx = cfg.cards.map((_, i) => i);
            for (let i = idx.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [idx[i], idx[j]] = [idx[j], idx[i]]; }
            offer = idx.slice(0, CARDS_SHOWN);
        };

        const reset = () => {
            round = 1; time = 0; spawnIn = 1; soldierIn = 2;
            bombs = 0; blasts = 0; soldiers = 0; bullets = 0; shots = 0; coins = 0;
            wallL = 0; wallR = W;
            px = W / 2 - PW / 2; py = FLOOR - PH; vy = 0; onGround = true; face = 0;
            maxHp = MAX_HP; hp = MAX_HP; hurt = 0; safe = 0; revives = REVIVES; fireDelay = FIRE_DELAY; cool = 0; regen = EN_REGEN;
            energy = MAX_EN; ammo = AMMO; reload = 0;
            dp = 0; nukes = START_NUKES; caught = 0; nukeT = 0;
            shieldMult = SHIELD_BOMB; dmgMult = 1; catchPer = 0; ammoCap = AMMO; brokenL = brokenR = false;
            mx = W / 2; my = 0;
            for (let i = 0; i < CLOUDS; i++) {
                ci_[i] = i % 3; cx_[i] = Math.random() * W; cy_[i] = 110 + Math.random() * H * 0.4; cv_[i] = (6 + Math.random() * 14) * K; // clouds stay below the HUD
            }
            shuffle();
        };

        const setStatus = (s: Status) => {
            status = s;
            setUiStatus(s);
            cancelAnimationFrame(raf); // never two loops at once
            if (s === "running") { last = performance.now(); raf = requestAnimationFrame(frame); }
            else draw();
        };

        // bomb damage is softened while the shield has energy (and that uses energy)
        const damage = (d: number, bomb: boolean) => {
            if (safe > 0) return;
            let m = dmgMult;
            if (bomb && shieldUp()) { m *= shieldMult; energy -= EN_COST; }
            hp -= d * m;
            hurt = 0.15;
        };

        // an exploding bomb; some leave a DP coin behind
        const blast = (x: number, y: number, r: number) => {
            if (blasts < MAX) { ex[blasts] = x; ey[blasts] = y; et[blasts] = 0; er[blasts] = r; eh[blasts] = 0; blasts++; }
            if (coins < MAX_COINS && Math.random() < COIN_CHANCE) { kx[coins] = x; ky[coins] = Math.min(y, FLOOR - 9); kv[coins] = 0; kt[coins] = 0; coins++; }
        };

        const removeBomb = (i: number) => { bombs--; bx[i] = bx[bombs]; by[i] = by[bombs]; bv[i] = bv[bombs]; bk[i] = bk[bombs]; };
        const removeSoldier = (i: number) => {
            soldiers--;
            sx[i] = sx[soldiers]; sy[i] = sy[soldiers]; sc[i] = sc[soldiers]; sd[i] = sd[soldiers];
            sm[i] = sm[soldiers]; sr[i] = sr[soldiers]; sw[i] = sw[soldiers]; ss[i] = ss[soldiers];
        };
        const removeBullet = (i: number) => { bullets--; qx[i] = qx[bullets]; qy[i] = qy[bullets]; qvx[i] = qvx[bullets]; qvy[i] = qvy[bullets]; };
        const removeShot = (i: number) => { shots--; gx[i] = gx[shots]; gy[i] = gy[shots]; gvx[i] = gvx[shots]; gvy[i] = gvy[shots]; };
        const removeCoin = (i: number) => { coins--; kx[i] = kx[coins]; ky[i] = ky[coins]; kv[i] = kv[coins]; kt[i] = kt[coins]; };

        const spawnBomb = () => {
            if (bombs >= MAX) return;
            const big = Math.random() < 0.15 + round * 0.04;
            bx[bombs] = wallL + 14 + Math.random() * (wallR - wallL - 28);
            by[bombs] = -24;
            bv[bombs] = (big ? B_BIG : B_MINI) * (1 + B_UP * (round - 1)) * K;
            bk[bombs] = big ? 1 : 0;
            bombs++;
        };

        const spawnSoldier = () => {
            if (soldiers >= MAX_SOLDIERS) return;
            const i = soldiers++;
            sx[i] = wallL + 24 + Math.random() * (wallR - wallL - 48);
            sy[i] = -40;
            sc[i] = 1 + Math.random() * S_FIRE;
            sd[i] = 0; sm[i] = S_MAG; sr[i] = 0; ss[i] = 0;
            sw[i] = round >= S_SHIELD_ROUND ? 0.5 + Math.random() * 4 : -1; // from round 9: one shield, at a random moment
        };

        // is a circle (cx, cy, r) touching the player box?
        const hits = (cx: number, cy: number, r: number) => {
            const dx = cx - Math.max(px, Math.min(cx, px + PW));
            const dy = cy - Math.max(py, Math.min(cy, py + PH));
            return dx * dx + dy * dy < r * r;
        };

        // is (x, y) on the shield's arc? The arc gets narrower as energy drops (shieldCos2 is set each frame)
        const onShield = (x: number, y: number, pad: number) => {
            const dx = x - (px + PW / 2), dy = y - (py + PH / 2), d2 = dx * dx + dy * dy, dot = dx * ax + dy * ay;
            return d2 > (SHIELD_R - pad) ** 2 && d2 < (SHIELD_R + pad) ** 2 && dot > 0 && dot * dot >= shieldCos2 * d2;
        };

        const fire = () => {
            if (status !== "running" || !hasGun() || cool > 0 || reload > 0 || ammo <= 0 || shots >= MAX_SHOTS) return;
            cool = fireDelay;
            ammo--;
            gx[shots] = px + PW / 2 + ax * GUN_LEN; gy[shots] = py + PH / 2 + ay * GUN_LEN;
            gvx[shots] = ax * 820 * K; gvy[shots] = ay * 820 * K;
            shots++;
        };

        const startReload = () => { if (status === "running" && hasGun() && reload <= 0 && ammo < ammoCap) reload = RELOAD; };

        // a nuke wipes the screen; it hurts you unless your shield energy is full
        const nuke = () => {
            if (status !== "running" || nukes <= 0) return;
            nukes--;
            bombs = 0; soldiers = 0; bullets = 0; blasts = 0;
            nukeT = 1.2;
            if (!hasShield() || energy < MAX_EN) damage(D_NUKE, false);
        };

        // ---- cards ----
        const why = (c: Card) =>
            !EFFECTS.has(c.effect) ? "Unknown effect"
            : c.effect === "catch" && catchPer ? "Owned"
            : c.effect === "wall" && brokenL && brokenR ? "No walls left this round"
            : dp < c.cost ? `Need ${c.cost} DP` : null;

        const showShop = () => setShop({ dp, offer: offer.map((i) => ({ i, card: cfg.cards[i], why: why(cfg.cards[i]) })) });

        const apply = (c: Card) => {
            switch (c.effect) {
                case "shield": shieldMult /= c.value || 2; break;
                case "damage": dmgMult *= c.value || 0.5; break;
                case "catch": catchPer = Math.max(1, c.value || 5); break;
                case "ammo": ammoCap += c.value; ammo += c.value; break;
                case "hp": maxHp += c.value; hp += c.value; break;
                case "firerate": fireDelay = Math.max(0.05, fireDelay / (c.value || 2)); break; // stacks; never faster than 20 shots/s
                case "regen": regen += c.value || 0.25; break; // stacks
                case "wall": // break the wall that has closed in more
                    for (let k = 0; k < (c.value || 1); k++) {
                        if (!brokenL && (brokenR || wallL >= W - wallR)) brokenL = true;
                        else brokenR = true;
                    }
                    break;
            }
        };

        const openCards = () => {
            if (status !== "running" && status !== "paused") return;
            before = status;
            showShop();
            setStatus("cards");
        };
        const closeCards = () => {
            if (status !== "cards") return;
            setShop(null);
            setStatus(before);
        };

        const update = (dt: number) => {
            // round timer: every 30 s the next round starts, the walls close in and you earn DP; cards reshuffle every 2 rounds
            time += dt;
            if (time >= ROUND_TIME) {
                if (round >= LAST_ROUND) { setStatus("won"); return; }
                round++; time = 0; dp += ROUND_DP;
                brokenL = brokenR = false; // broken walls only last for the round they were broken in
                if (round % 2 === 1) shuffle();
            }
            if (hurt > 0) hurt -= dt;
            if (safe > 0) safe -= dt;
            if (nukeT > 0) nukeT -= dt;
            if (hasShield() && energy < MAX_EN) energy = Math.min(MAX_EN, energy + regen * dt);
            if (reload > 0 && (reload -= dt) <= 0) ammo = ammoCap;
            if (cool > 0) cool -= dt;

            // clouds drift and wrap around
            for (let i = 0; i < CLOUDS; i++) if ((cx_[i] += cv_[i] * dt) > W) cx_[i] = -art.clouds[ci_[i]].width * S;

            // walls slide toward this round's position (a broken wall goes back to the edge)
            const inset = (round - 1) * W * WALL_CLOSE, step = 120 * K * dt;
            wallL += Math.max(-step, Math.min(step, (brokenL ? 0 : inset) - wallL));
            wallR += Math.max(-step, Math.min(step, (brokenR ? W : W - inset) - wallR));

            // player
            const move = (right ? 1 : 0) - (left ? 1 : 0);
            px += move * SPEED * dt;
            if (move) { walk += dt; face = move > 0 ? 0 : 1; }
            if (jump && onGround) { vy = -JUMP; onGround = false; }
            vy += GRAVITY * dt; py += vy * dt;
            if (py >= FLOOR - PH) { py = FLOOR - PH; vy = 0; onGround = true; }
            px = Math.max(wallL, Math.min(wallR - PW, px));
            const cx = px + PW / 2, cy = py + PH / 2;

            // shield and gun aim at the mouse (one sqrt per frame); the character faces the aim
            if (hasShield() || hasGun()) {
                const dx = mx - cx, dy = my - cy, d = Math.sqrt(dx * dx + dy * dy);
                if (d > 1) { ax = dx / d; ay = dy / d; }
                face = ax >= 0 ? 0 : 1;
                const c = Math.cos(Math.PI / 4 * energy / MAX_EN); // arc half-width shrinks with energy
                shieldCos2 = c * c;
            }

            // spawn faster each round; soldiers from round 3
            spawnIn -= dt;
            if (spawnIn <= 0) { spawnBomb(); spawnIn = Math.max(0.15, 0.85 - round * 0.07) * (0.6 + Math.random() * 0.8); }
            if (round >= SOLDIER_ROUND) {
                soldierIn -= dt;
                if (soldierIn <= 0) { spawnSoldier(); soldierIn = Math.max(1.2, 4.5 - round * 0.35) * (0.7 + Math.random() * 0.6); }
            }

            // bombs fall: mini bombs are caught by the shield (with the card), they hit you, or explode on the ground
            const catching = catchPer > 0 && shieldUp();
            for (let i = bombs - 1; i >= 0; i--) {
                if (bk[i] === 0) bv[i] += B_ACCEL * K * dt;
                by[i] += bv[i] * dt;
                const r = bk[i] ? 8 : 10;
                if (catching && !bk[i] && onShield(bx[i], by[i], r + 6)) {
                    if (++caught >= catchPer) { caught -= catchPer; nukes++; }
                    removeBomb(i);
                } else if (hits(bx[i], by[i], r)) {
                    damage(D_BOMB, true);
                    removeBomb(i);
                } else if (by[i] + r >= FLOOR) {
                    blast(bx[i], FLOOR, bk[i] ? BIG_BLAST : MINI_BLAST);
                    removeBomb(i);
                }
            }

            // soldiers drift down and shoot from a small magazine, then reload (and blink); shot ones drop fast
            for (let i = soldiers - 1; i >= 0; i--) {
                sy[i] += (sd[i] ? 700 : 55) * K * dt;
                sx[i] = Math.max(wallL + 18, Math.min(wallR - 18, sx[i]));
                if (ss[i] > 0) ss[i] -= dt;
                if (sw[i] > 0 && (sw[i] -= dt) <= 0) { ss[i] = S_SHIELD_TIME; sw[i] = -1; }
                if (!sd[i]) {
                    if (sr[i] > 0) { if ((sr[i] -= dt) <= 0) sm[i] = S_MAG; }
                    else if ((sc[i] -= dt) <= 0 && sy[i] > 10 && bullets < MAX) {
                        const gunX = sx[i] + (cx >= sx[i] ? 16 : -16);
                        const dx = cx - gunX, dy = cy - sy[i], d = Math.sqrt(dx * dx + dy * dy) || 1;
                        qx[bullets] = gunX; qy[bullets] = sy[i];
                        qvx[bullets] = dx / d * 290 * K; qvy[bullets] = dy / d * 290 * K;
                        bullets++;
                        sc[i] = Math.max(0.9, S_FIRE - round * 0.05) * (0.8 + Math.random() * 0.4);
                        if (--sm[i] === 0) sr[i] = S_RELOAD;
                    }
                }
                if (sy[i] + 21 >= FLOOR) removeSoldier(i);
            }

            // enemy bullets: blocked by the shield (uses energy), otherwise they hurt
            for (let i = bullets - 1; i >= 0; i--) {
                qx[i] += qvx[i] * dt; qy[i] += qvy[i] * dt;
                if (qy[i] >= FLOOR || qy[i] < -20 || qx[i] < wallL || qx[i] > wallR) removeBullet(i);
                else if (shieldUp() && onShield(qx[i], qy[i], 9)) { energy -= EN_COST; removeBullet(i); }
                else if (hits(qx[i], qy[i], 2)) { damage(D_BULLET, false); removeBullet(i); }
            }

            // gun shots, in 3 small steps so fast shots can't skip over a target
            const sub = dt / 3;
            shot: for (let i = shots - 1; i >= 0; i--) {
                for (let s = 0; s < 3; s++) {
                    gx[i] += gvx[i] * sub; gy[i] += gvy[i] * sub;
                    if (gy[i] < -20 || gy[i] >= FLOOR || gx[i] < wallL || gx[i] > wallR) { removeShot(i); continue shot; }
                    for (let j = 0; j < soldiers; j++) {
                        if (!sd[j] && Math.abs(gx[i] - sx[j]) < 14 && gy[i] > sy[j] - 40 && gy[i] < sy[j] + 21) {
                            if (ss[j] <= 0) sd[j] = 1; // a shielded soldier just stops the shot
                            removeShot(i); continue shot;
                        }
                    }
                    for (let j = 0; j < bombs; j++) {
                        const dx = gx[i] - bx[j], dy = gy[i] - by[j], r = bk[j] ? 12 : 13;
                        if (dx * dx + dy * dy < r * r) { blast(bx[j], by[j], bk[j] ? BIG_BLAST : MINI_BLAST); removeBomb(j); removeShot(i); continue shot; }
                    }
                }
            }

            // DP coins fall to the ground, wait to be picked up, then vanish
            for (let i = coins - 1; i >= 0; i--) {
                if (ky[i] < FLOOR - 9) { kv[i] += GRAVITY * 0.5 * dt; ky[i] = Math.min(FLOOR - 9, ky[i] + kv[i] * dt); }
                if (hits(kx[i], ky[i], 10)) { dp += COIN_DP; removeCoin(i); }
                else if ((kt[i] += dt) > COIN_LIFE) removeCoin(i);
            }

            // explosions grow for 0.35 s; they hurt once, and only while growing
            for (let i = blasts - 1; i >= 0; i--) {
                et[i] += dt;
                if (et[i] < 0.35) {
                    if (!eh[i] && hits(ex[i], ey[i], er[i] * (et[i] / 0.35))) { damage(D_BLAST, true); eh[i] = 1; }
                } else if (et[i] > 0.6) {
                    blasts--; ex[i] = ex[blasts]; ey[i] = ey[blasts]; et[i] = et[blasts]; er[i] = er[blasts]; eh[i] = eh[blasts];
                }
            }
        };

        // draw a sprite at its art size, centred on (x, y)
        const sprite = (img: Img, x: number, y: number, scale = S) => {
            const w = img.width * scale, h = img.height * scale;
            ctx.drawImage(img, x - w / 2, y - h / 2, w, h);
        };

        const draw = () => {
            ctx.fillStyle = sky;
            ctx.fillRect(0, 0, W, H);
            for (let i = 0; i < CLOUDS; i++) {
                const c = art.clouds[ci_[i]];
                ctx.drawImage(c, cx_[i], cy_[i], c.width * S, c.height * S);
            }

            // explosions first, so the ground covers the lower half of ground blasts
            for (let i = 0; i < blasts; i++) {
                const r = er[i] * Math.min(1, et[i] / 0.35);
                ctx.globalAlpha = et[i] < 0.35 ? 1 : Math.max(0, 1 - (et[i] - 0.35) * 4);
                ctx.drawImage(art.boom, ex[i] - r, ey[i] - r, r * 2, r * 2);
            }
            ctx.globalAlpha = 1;

            // ground and walls: one pre-tiled strip each
            const g = round >= MUD_ROUND ? mudStrip : grassStrip;
            ctx.drawImage(g, 0, FLOOR, g.width * S, g.height * S);
            const rows = FLOOR / S;
            if (wallL > 1) ctx.drawImage(wallStrip, 0, 0, wallL / S, rows, 0, 0, wallL, FLOOR);
            if (W - wallR > 1) ctx.drawImage(wallStrip, 0, 0, (W - wallR) / S, rows, wallR, 0, W - wallR, FLOOR);

            // DP coins (blink before they vanish)
            for (let i = 0; i < coins; i++) {
                if (kt[i] > COIN_LIFE - 3 && ((kt[i] * 8) | 0) % 2) continue;
                sprite(art.coin, kx[i], ky[i]);
            }

            // bombs
            for (let i = 0; i < bombs; i++) {
                if (bk[i]) sprite(art.bigBomb, bx[i], by[i] - 8);
                else sprite(art.bomb, bx[i] + 2, by[i] - 5);
            }

            // soldiers: parachute + soldier facing the player; white blink while reloading, grey when shot
            const pcx = px + PW / 2;
            for (let i = 0; i < soldiers; i++) {
                const f = pcx >= sx[i] ? 0 : 1;
                if (!sd[i]) sprite(art.chute, sx[i], sy[i] - 25, PS);
                const img = sd[i] ? art.enemyDead[f]
                    : sr[i] > 0 && ((sr[i] * 8) | 0) % 2 ? art.enemyWhite[f]
                    : art.enemy[f];
                sprite(img, sx[i], sy[i], PS);
                if (ss[i] > 0) { // round-9 bubble shield
                    ctx.strokeStyle = "#67e8f9";
                    ctx.lineWidth = 3;
                    ctx.globalAlpha = 0.5 + 0.3 * Math.sin(ss[i] * 20);
                    ctx.beginPath(); ctx.arc(sx[i], sy[i] - 8, 34, 0, 6.2832); ctx.stroke();
                    ctx.globalAlpha = 1;
                }
            }

            // bullets as dashes along their direction: enemy yellow, yours cyan (one path each)
            ctx.lineWidth = 3;
            ctx.lineCap = "round";
            if (bullets) {
                ctx.strokeStyle = "#fde047";
                ctx.beginPath();
                for (let i = 0; i < bullets; i++) { ctx.moveTo(qx[i], qy[i]); ctx.lineTo(qx[i] - qvx[i] * 0.03, qy[i] - qvy[i] * 0.03); }
                ctx.stroke();
            }
            if (shots) {
                ctx.strokeStyle = "#67e8f9";
                ctx.beginPath();
                for (let i = 0; i < shots; i++) { ctx.moveTo(gx[i], gy[i]); ctx.lineTo(gx[i] - gvx[i] * 0.012, gy[i] - gvy[i] * 0.012); }
                ctx.stroke();
            }

            // player: walk frames while moving, jump frame in the air; red when hit, blinking after a revive
            const x = px, y = py, cx = x + PW / 2, cy = y + PH / 2;
            if (!(safe > 0 && ((safe * 10) | 0) % 2)) {
                const fi = !onGround ? 2 : ((walk * 8) | 0) % 2;
                sprite((hurt > 0 ? art.playerHurt : art.player)[fi][face], cx, y + PH - 19, PS);
            }

            // gun: the rifle sprite, turned toward the mouse (dimmed while reloading)
            if (hasGun()) {
                const r = art.rifle[ax < 0 ? 1 : 0];
                ctx.save();
                ctx.translate(cx, cy + 3);
                ctx.rotate(Math.atan2(ay, ax));
                if (reload > 0) ctx.globalAlpha = 0.5;
                ctx.drawImage(r, -4 * PS, -r.height * PS / 2, r.width * PS, r.height * PS);
                ctx.restore();
            }

            // shield: a glowing arc toward the mouse that narrows as energy drops; gone at 0
            if (shieldUp()) {
                const a = Math.atan2(ay, ax), half = Math.PI / 4 * energy / MAX_EN;
                ctx.lineCap = "round";
                ctx.strokeStyle = "#22d3ee";
                ctx.globalAlpha = 0.3;
                ctx.lineWidth = 11;
                ctx.beginPath(); ctx.arc(cx, cy, SHIELD_R, a - half, a + half); ctx.stroke();
                ctx.globalAlpha = 1;
                ctx.strokeStyle = "#a5f3fc";
                ctx.lineWidth = 4;
                ctx.beginPath(); ctx.arc(cx, cy, SHIELD_R, a - half, a + half); ctx.stroke();
            }

            // HP bar under the player: green, orange at half, red at a quarter. Shield energy below it
            const bw = 44, hx = cx - bw / 2, hy = FLOOR + 6;
            ctx.fillStyle = "#111827";
            ctx.fillRect(hx - 1, hy - 1, bw + 2, 8);
            ctx.fillStyle = hp > maxHp / 2 ? "#22c55e" : hp > maxHp / 4 ? "#f97316" : "#ef4444";
            ctx.fillRect(hx, hy, bw * Math.max(0, hp) / maxHp, 6);
            if (hasShield()) {
                ctx.fillStyle = "#111827";
                ctx.fillRect(hx - 1, hy + 9, bw + 2, 5);
                ctx.fillStyle = "#67e8f9";
                ctx.fillRect(hx, hy + 10, bw * energy / MAX_EN, 3);
            }

            // nuke: white flash, then a mushroom cloud that fades
            if (nukeT > 0) {
                const m = art.mushroom, mh = H * 0.55, mw = mh * m.width / m.height;
                ctx.globalAlpha = Math.min(1, nukeT);
                ctx.drawImage(m, W / 2 - mw / 2, FLOOR - mh + 10, mw, mh);
                if (nukeT > 0.9) { ctx.fillStyle = "#fff"; ctx.globalAlpha = (nukeT - 0.9) * 3; ctx.fillRect(0, 0, W, H); }
                ctx.globalAlpha = 1;
            }

            // HUD (font is set once per resize, not per frame)
            ctx.fillStyle = "#fff";
            ctx.textAlign = "left";
            ctx.fillText(`Round ${round}/${LAST_ROUND}   ${Math.ceil(ROUND_TIME - time)}s   Revive ×${revives}`, 18, 34);
            drawCounters();

            if (status !== "running") {
                ctx.fillStyle = "rgba(0,0,0,0.55)";
                ctx.fillRect(0, 0, W, H);
                if (status === "cards") return; // the card dialog is HTML on top
                ctx.fillStyle = "#fff";
                ctx.textAlign = "center";
                if (status === "ready") ctx.fillText("A/D ←/→ move · Space jump · mouse aims · click shoot · R reload · Q nuke · E cards", W / 2, H / 2 + 36);
                const msg = status === "ready" ? "Press ▶ to start"
                    : status === "paused" ? "Paused"
                    : status === "dead" ? `You died in round ${round}!`
                    : status === "over" ? `You died in round ${round}! Press ↻ for round 1`
                    : "You survived all rounds! Press ↻ to replay";
                ctx.fillText(msg, W / 2, status === "dead" ? H / 2 - 50 : H / 2);
            }
        };

        // top-left counters with the game's own sprites: DP coin, caught bombs, nukes, and the gun's magazine
        const drawCounters = () => {
            const y = 72;
            ctx.textAlign = "left";
            ctx.fillStyle = "#fff";
            sprite(art.coin, 30, y);
            ctx.fillText(`${dp}`, 48, y);
            sprite(art.bomb, 132, y - 3);
            ctx.fillText(catchPer ? `${caught}/${catchPer}` : `${caught}`, 150, y);
            sprite(art.nuke, 248, y);
            ctx.fillText(`×${nukes}`, 270, y);
            if (hasGun()) {
                for (let i = 0; i < ammoCap; i++) {
                    ctx.fillStyle = reload > 0 || i >= ammo ? "#374151" : "#67e8f9";
                    ctx.fillRect(330 + i * 9, y - 9, 5, 18);
                }
                if (reload > 0) { ctx.fillStyle = "#fff"; ctx.fillText("reloading", 340 + ammoCap * 9, y); }
            }
        };

        const frame = (now: number) => {
            const dt = Math.min(0.033, (now - last) / 1000); // capped, so a slow frame never teleports things
            last = now;
            update(dt);
            if (status !== "running") return;
            if (hp <= 0) { hp = 0; setStatus(revives > 0 ? "dead" : "over"); return; }
            draw();
            raf = requestAnimationFrame(frame);
        };

        // canvas fills its box; the logical width follows the box's aspect ratio
        const resize = () => {
            const box = canvas.getBoundingClientRect();
            if (!box.height) return;
            cssW = box.width; cssH = box.height;
            const oldW = W;
            W = Math.round(H * box.width / box.height);
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.round(W * dpr);
            canvas.height = Math.round(H * dpr);
            ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
            ctx.imageSmoothingEnabled = false; // crisp pixel art (resizing the canvas resets this)
            ctx.font = "bold 22px monospace";
            ctx.textBaseline = "middle";
            // pre-tile the ground and wall strips and the sky for this size
            grassStrip = tiled(art.grass, W / S + 16, GROUND / S);
            mudStrip = tiled(art.mud, W / S + 16, GROUND / S);
            wallStrip = tiled(art.stone, W / S / 2 + 16, FLOOR / S);
            const grad = ctx.createLinearGradient(0, 0, 0, FLOOR);
            grad.addColorStop(0, "#0f1b33");
            grad.addColorStop(1, "#2b4a6f");
            sky = grad;
            if (status === "ready") reset();
            else { // keep everything in the same relative place
                const k = W / oldW;
                wallL *= k; wallR = W - (oldW - wallR) * k; px *= k; mx *= k;
                for (let i = 0; i < bombs; i++) bx[i] *= k;
                for (let i = 0; i < blasts; i++) ex[i] *= k;
                for (let i = 0; i < soldiers; i++) sx[i] *= k;
                for (let i = 0; i < bullets; i++) qx[i] *= k;
                for (let i = 0; i < shots; i++) gx[i] *= k;
                for (let i = 0; i < coins; i++) kx[i] *= k;
                for (let i = 0; i < CLOUDS; i++) cx_[i] *= k;
            }
            if (status !== "running") draw();
        };

        const key = (down: boolean) => (e: KeyboardEvent) => {
            switch (e.code) {
                case "KeyA": case "ArrowLeft": left = down; break;
                case "KeyD": case "ArrowRight": right = down; break;
                case "Space": jump = down; break;
                case "KeyE": if (down && !e.repeat) { if (status === "cards") closeCards(); else openCards(); } break;
                case "Escape": if (down) closeCards(); return;
                case "KeyR": if (down) startReload(); break;
                case "KeyQ": if (down && !e.repeat) nuke(); break;
                default: return;
            }
            e.preventDefault(); // no page scrolling from space or arrows
        };
        const onDown = key(true), onUp = key(false);
        const onBlur = () => { left = right = jump = false; };
        const onHidden = () => { if (document.hidden && status === "running") setStatus("paused"); };
        // offsetX/Y avoid a layout read per mouse move; the scale comes from the last resize
        const onMove = (e: PointerEvent) => { mx = e.offsetX * W / cssW; my = e.offsetY * H / cssH; };
        const onPress = (e: PointerEvent) => { if (e.button === 0) { onMove(e); fire(); } };

        api.current = {
            toggle() {
                if (status === "running") setStatus("paused");
                else if (status === "paused" || status === "ready") setStatus("running");
            },
            replay() { setShop(null); reset(); setStatus("running"); },
            revive() {
                if (status !== "dead") return;
                revives--; hp = maxHp; safe = 2; bullets = 0;
                setStatus("running");
            },
            closeCards,
            buy(i) {
                const c = cfg.cards[i];
                if (status !== "cards" || !c || why(c)) return;
                dp -= c.cost;
                apply(c);
                showShop();
                draw();
            },
        };

        const ro = new ResizeObserver(resize);
        ro.observe(canvas);
        canvas.addEventListener("pointermove", onMove, { passive: true });
        canvas.addEventListener("pointerdown", onPress);
        window.addEventListener("keydown", onDown);
        window.addEventListener("keyup", onUp);
        window.addEventListener("blur", onBlur);
        document.addEventListener("visibilitychange", onHidden);

        return () => {
            cancelAnimationFrame(raf);
            ro.disconnect();
            canvas.removeEventListener("pointermove", onMove);
            canvas.removeEventListener("pointerdown", onPress);
            window.removeEventListener("keydown", onDown);
            window.removeEventListener("keyup", onUp);
            window.removeEventListener("blur", onBlur);
            document.removeEventListener("visibilitychange", onHidden);
        };
    }, [cfg]);

    const running = status === "running";

    return (
        <div className="relative h-[calc(100dvh-3.5rem)] bg-[#0f1b33] select-none">
            <canvas ref={canvasRef} className="block w-full h-full cursor-crosshair" />

            <div className="absolute top-3 right-3 flex gap-2">
                <button
                    onClick={(e) => { e.currentTarget.blur(); api.current?.toggle(); }}
                    aria-label={running ? "Pause" : "Play"}
                    className="size-8 rounded bg-gray-900/80 text-white text-sm hover:bg-gray-700"
                >
                    {running ? "❚❚" : "▶"}
                </button>
                <button
                    onClick={(e) => { e.currentTarget.blur(); api.current?.replay(); }}
                    aria-label="Replay from round 1"
                    className="size-8 rounded bg-gray-900/80 text-white text-base hover:bg-gray-700"
                >
                    ↻
                </button>
            </div>

            {status === "dead" && (
                <div className="absolute inset-0 flex items-center justify-center gap-3 pointer-events-none">
                    <button
                        onClick={(e) => { e.currentTarget.blur(); api.current?.revive(); }}
                        className="pointer-events-auto rounded bg-green-600 px-3 py-1 text-sm font-mono font-bold text-white hover:bg-green-500"
                    >
                        Revive
                    </button>
                    <button
                        onClick={(e) => { e.currentTarget.blur(); api.current?.replay(); }}
                        className="pointer-events-auto rounded bg-gray-700 px-3 py-1 text-sm font-mono font-bold text-white hover:bg-gray-600"
                    >
                        Back to round 1
                    </button>
                </div>
            )}

            {shop && (
                <div className="absolute inset-0 flex items-center justify-center p-4" onMouseDown={(e) => e.target === e.currentTarget && api.current?.closeCards()}>
                    <div className="w-full max-w-3xl rounded-lg bg-gray-900 p-4 font-mono text-white">
                        <div className="mb-3 flex items-center justify-between text-sm">
                            <span className="font-bold">Upgrades · <span className="text-yellow-400">{shop.dp} DP</span></span>
                            <button onClick={() => api.current?.closeCards()} className="text-gray-400 hover:text-white">E / Esc to close ✕</button>
                        </div>
                        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                            {shop.offer.map(({ i, card, why }) => (
                                <button
                                    key={i}
                                    disabled={!!why}
                                    onClick={(e) => { e.currentTarget.blur(); api.current?.buy(i); }}
                                    className="flex flex-col rounded border border-gray-700 bg-gray-800 p-3 text-left text-xs enabled:hover:border-yellow-400 disabled:opacity-50"
                                >
                                    <span className="mb-1 text-sm font-bold">{card.name}</span>
                                    <span className="grow text-gray-300">{card.text}</span>
                                    <span className="mt-2 text-yellow-400">{why ?? `${card.cost} DP`}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
