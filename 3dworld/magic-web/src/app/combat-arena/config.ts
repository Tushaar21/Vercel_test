// Parses game-config.md into plain data. Runs on the server only, so the browser never loads this code.

export type Card = { effect: string; name: string; cost: number; value: number; text: string };

export type GameConfig = {
    values: Record<string, number>; // "section.key" -> value, e.g. "damage.bomb" -> 1
    text: Record<string, string>;   // "section.key" -> description
    cards: Card[];
};

export function parseConfig(md: string): GameConfig {
    const cfg: GameConfig = { values: {}, text: {}, cards: [] };
    let section = "", headerRow = false;

    for (const raw of md.split(/\r?\n/)) {
        const line = raw.trim();
        if (line.startsWith("## ")) { section = line.slice(3).trim().toLowerCase(); headerRow = true; continue; }
        if (!line.startsWith("|")) continue;
        if (headerRow) { headerRow = false; continue; } // column titles

        const c = line.replace(/^\||\|$/g, "").split("|").map((s) => s.trim().replace(/`/g, ""));
        if (/^:?-+:?$/.test(c[0])) continue; // the |---| row

        if (section === "cards") {
            cfg.cards.push({ effect: c[0].toLowerCase(), name: c[1] ?? "", cost: Number(c[2]) || 0, value: Number(c[3]) || 0, text: c[4] ?? "" });
        } else {
            const key = `${section}.${c[0].toLowerCase()}`;
            const v = Number(c[1]);
            if (Number.isFinite(v)) cfg.values[key] = v;
            cfg.text[key] = c[2] ?? "";
        }
    }
    return cfg;
}
