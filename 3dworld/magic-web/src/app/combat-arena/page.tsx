import { readFile } from "node:fs/promises";
import { join } from "node:path";
import Game from "./Game";
import { parseConfig } from "./config";

// Server component: reads game-config.md at build time (or on reload in dev) and hands the numbers to the game.
export default async function CombatArenaPage() {
    const md = await readFile(join(process.cwd(), "src/app/combat-arena/game-config.md"), "utf8");
    return <Game cfg={parseConfig(md)} />;
}
