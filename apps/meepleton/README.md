# Meepleton

A small fantasy strategy game that plays itself. You watch it: a painted, living world on a
floating island that is always running, and that you can leave open and get drawn into.

This page is the goal. If a change does not serve it, leave it out.

## A match

1. A few clans arrive far apart on a floating piece of a broken world. Each lights a fire and
   builds up from tents to a citadel. Two clans on a small map, three on medium, four on large.
2. Clans fight in different ways. Conquerors besiege. Raiders steal and run. Wardens wall up and
   only finish wars that others start. Crusaders wait, then march with nearly everyone.
3. Each clan works toward a great creation and takes it to war: a walking stone golem, a woken
   dragon, golden champions, or an army of bone. As one nears completion, the others get nervous
   and attack it.
4. Wars burn and destroy buildings, kill people, and end in peace, ruin or conquest.
5. When one clan is left standing it celebrates, the scene fades, and a new age begins on a fresh
   island.

You care because they are people, with faces, tempers, families, earned names and opinions.

## The viewer

- Takes no side and plays no part.
- Controls time and map size, can switch the automatic camera and the sound off, and can move the
  camera freely.
- Can click anything to open one small window describing it. Clicking a person also follows them.
- Gets no other menus, panels, trays or buttons, and no narration, captions or story text. The
  world and the camera do the telling.
- Hears sound after the first click. Pausing time silences it.

## Style

Northgard is the reference: clean stylised low-poly, painterly ground, soft light, muted earthy
colours. No pixelation and no ink outlines. Epic high fantasy with a dry sense of humour. All
names and designs are original.

## How it is put together

- `index.html` holds the simulation and renderer, and exposes one `Realm` object, typed in
  `src/realm.ts`.
- `src/` modules plug into it: `audio`, `avatars`, `battle`, `beasts`, `clans`, `god`, `souls`.
- Rules live in pure functions with unit tests. Drawing and movement live beside them.
