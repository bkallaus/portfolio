# Meepleton

A small fantasy strategy game that plays itself. You watch it: a painted, living world on a
floating island that is always running, and that you can leave open and get drawn into.

This page is the goal. If a change does not serve it, leave it out.

## A match

1. A few clans arrive far apart on a floating piece of a broken world. Each lights a fire and
   builds up from tents to a citadel. Two clans on a small map, three on medium, four on large.
   Every clan builds in its own style and layout: basalt longhouses, sprawling hide tents, a ring
   of mossy round houses, or white stone laid out along two roads.
2. Towns feed their armies. Barracks drill people, smithies turn ore into arms, ranges train
   archers, infirmaries save the wounded, granaries see a town through. Each clan also has one
   building of its own. Burn a smithy and the army that depended on it is weaker.
3. Clans settle the land between them. Mines, farms and logging camps send carts home along tracks
   that wear into the grass, and watchtowers light beacons. All of it can be raided or captured,
   and what is captured changes colours.
4. Clans fight in different ways. Conquerors besiege. Raiders steal and run. Wardens wall up and
   only finish wars that others start. Crusaders wait, then march with nearly everyone.
5. A town that sees an army coming may march out to meet it. Bands fight in formation: a wedge, two
   horns, a shield wall or a deep column. Blows from the side and the back hurt most. Raiders would
   rather hide in the trees.
6. Large clans split their forces. Clans with a common enemy swear pacts and send each other help,
   until the enemy is gone.
7. Each clan works toward a great creation and takes it to war: a walking stone golem, a woken
   dragon, golden champions, or an army of bone. As one nears completion, the others get nervous
   and attack it.
8. Wars burn and destroy buildings, kill people, and end in peace, ruin or conquest.
9. When one clan is left standing it celebrates, the scene fades, and a new age begins on a fresh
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
- `src/` modules plug into it. `towns` decides what each clan builds and draws it, `land` runs
  outposts and carts, `war` runs armies, `clans` holds their tempers and feuds. The rest are
  `audio`, `avatars`, `battle`, `beasts`, `creations`, `figures`, `saga`, `scenery`, `souls`, `view`.
- Rules live in pure functions with unit tests. Drawing and movement live beside them.
