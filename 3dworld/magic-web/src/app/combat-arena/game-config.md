# Combat Arena: game config

Change the numbers, names and descriptions below to tune the game. The page reads this file on the server
(at build time, or on every reload while running `next dev`), so editing it costs the game nothing.

Rules:
- Keep the section headings (`## ...`) and the first column (`key` / `effect`) as they are; change the other columns.
- To add a card, add a row to **Cards** using one of the effects listed there (e.g. a cheaper, weaker "Ammo" card).
  A new kind of effect needs code in `Game.tsx`.

## Player

| key | value | description |
|---|---|---|
| hp | 10 | Maximum health. |
| speed | 320 | How fast the character walks. |
| jump | 680 | How high the character jumps. |
| revives | 1 | Revives per run; after these, dying sends you back to round 1. |
| shield_energy | 10 | Shield energy when full. Blocking a bullet or softening a bomb uses energy. The shield shrinks as energy drops and is gone at 0. |
| shield_recharge | 0.25 | Shield energy regained per second (the Shield Recharge card adds to this). |
| shield_block_cost | 1 | Energy used per bullet blocked or bomb softened. |
| gun_ammo | 5 | Bullets in the gun's magazine at the start. |
| reload_time | 1 | Seconds it takes to reload (R). |
| fire_delay | 0.4 | Seconds between gun shots (clicks faster than this are ignored). |

## Rounds

| key | value | description |
|---|---|---|
| round_time | 30 | Seconds per round. |
| last_round | 10 | Survive this round to win. |
| wall_close | 4 | How far each wall closes in per round, in % of the screen width. |
| cards_shown | 4 | Cards in the upgrade dialog (E). Which ones show is reshuffled every 2 rounds. |
| round_dp | 20 | DP earned for every round you complete. |
| mud_round | 6 | From this round the ground turns from grass to yellow mud. |

## Bombs

| key | value | description |
|---|---|---|
| mini_speed | 50 | Starting fall speed of mini bombs (round, black). They speed up as they fall. |
| mini_accel | 160 | How quickly mini bombs speed up while falling. |
| big_speed | 220 | Fall speed of bigger bombs (olive, striped). They fall at a steady speed. |
| round_speedup | 8 | Bombs fall this much faster (%) with every round. |
| mini_blast | 72 | Explosion (splash) radius of a mini bomb. |
| big_blast | 96 | Explosion (splash) radius of a bigger bomb. |

## Damage

| key | value | description |
|---|---|---|
| bomb | 1 | HP lost when a bomb (mini or bigger) hits you. |
| explosion | 1 | HP lost when you are caught in an explosion. |
| bullet | 0.5 | HP lost per soldier bullet. |
| nuke | 5 | HP lost when you set off a nuke while your shield energy is not full. |
| shield_bomb | 0.5 | While the shield has energy, bomb and explosion damage is multiplied by this. |

## Items

| key | value | description |
|---|---|---|
| shield | 2 | Round the shield arrives. An arc that follows the mouse: blocks soldier bullets and softens bombs. |
| gun | 2 | Round the gun arrives. Aims at the mouse, 1 shot per click; kills soldiers and blows up bombs mid-air. R reloads. |
| dp_coin | 1 | DP in each coin. Some exploding bombs leave a coin; walk over it to pick it up. Spend DP on cards. |
| dp_drop_chance | 30 | Chance (%) that an exploding bomb leaves a DP coin. |
| dp_coin_time | 10 | Seconds a coin stays before it vanishes (it blinks for the last 3). |
| nuke | 0 | Nukes you start with. Q sets one off: it wipes out every bomb, soldier and bullet on screen. |

## Soldiers

| key | value | description |
|---|---|---|
| round | 3 | First round with parachute soldiers. They don't explode; they vanish when they land. |
| fire_delay | 2.2 | Seconds between a soldier's shots. |
| magazine | 3 | Shots before a soldier has to reload. |
| reload_time | 2.5 | Seconds a soldier reloads; it blinks white and doesn't shoot meanwhile. |
| shield_round | 9 | From this round each soldier gets a bubble shield once, at a random moment while falling. |
| shield_time | 2 | Seconds the soldier's shield lasts; it stops your shots. |

## Cards

Effects: `shield` (shield damage divided by value), `damage` (all damage times value), `catch` (shield catches mini bombs,
not bigger bombs; value bombs make 1 nuke), `ammo` (magazine plus value), `wall` (breaks value walls until the round ends),
`hp` (max HP plus value, and heals that much), `firerate` (time between shots divided by value),
`regen` (shield energy regained per second plus value). `catch` can be bought once; all other cards stack.

| effect | name | cost | value | description |
|---|---|---|---|---|
| shield | Shield Boost | 10 | 2 | Your shield blocks twice as much bomb damage. |
| damage | Tough Skin | 10 | 0.5 | All damage you take is halved. |
| catch | Bomb Catcher | 10 | 5 | Mini bombs (round, black) that hit your shield are caught; every 5 make 1 nuke (Q). Bigger bombs still hurt. |
| ammo | Bigger Magazine | 10 | 2 | Gun magazine holds 2 more bullets. |
| wall | Wall Breaker | 10 | 1 | Breaks 1 wall until the end of this round, so you have more room to move. Buy again next round. |
| hp | Extra Health | 10 | 2 | Your max HP goes up by 2 (and you heal 2). |
| firerate | Rapid Fire | 10 | 2 | Your gun fires twice as fast. Stacks every time you buy it. |
| regen | Shield Recharge | 10 | 0.25 | Your shield regains 0.25 more energy per second. Stacks. |
