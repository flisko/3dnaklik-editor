---
slug: gear-generator-3d-printed-gears
title: Gear generator: design 3D printed gears that mesh
description: Free gear generator in your browser: spur, helical and herringbone gears, ring gears and racks by module, with centre distance and backlash for printing.
summary: Set the teeth and the module, place two gears at the right centre distance, check that they mesh and print them.
updated: 2026-12-11
time: 15 min
level: intermediate
---

A gear generator turns a number of teeth and a module into a gear you can print. The free 3DnaKlik 3D Editor has one built in: its {{ui:shape.gear}} shape makes spur, helical, herringbone and bevel gears, ring gears and racks with involute teeth, adds backlash for printing and tells you how far apart two gears must stand to mesh. It runs in your browser, with no account.

## How do you make two gears that mesh?

This pair has a ratio of 2:1: a gear with 12 teeth drives one with 24, both at the default module of 2.

1. Open [the editor](/) and click {{ui:dashboard.createDesign}}.
2. Click {{ui:editor.addShape}}, pick {{ui:shape.gear}} under {{ui:library.section.mechanics}} and click on the workplane to place it. It comes as a {{ui:gear.spur}} with {{ui:gear.profileInvolute}} teeth: 12 teeth, module 2, 28 mm across and 6 mm high, with a 6 mm centre hole.
3. Add a second gear the same way and, under {{ui:inspector.properties}}, set its {{ui:prop.teeth}} to 24. It grows to 52 mm across: the module stays and the size follows.
4. Select the small gear and open its {{ui:inspector.position}} card, with {{ui:inspector.positionFrom}} set to {{ui:inspector.positionCentre}}. Type 0 for {{ui:prop.positionX}} and for {{ui:prop.positionY}}.
5. Select the large gear and type 36 for {{ui:prop.positionX}} and 0 for {{ui:prop.positionY}}. The position is the gear's axis, so the centres now stand 36 mm apart.
6. Click the small gear, hold [[Shift]] and click the large one. The properties panel confirms that the pair meshes at a centre distance of 36 mm and that its centres are 36 mm apart.
7. Look where the teeth meet. If a tooth stands on a tooth instead of in a gap, select the small gear and, in its {{ui:inspector.rotation}} card, set {{ui:prop.rotateZ}} to 15°: half a tooth, or 180° divided by its 12 teeth.

Other ratios take the same steps; the table below has their numbers.

## What makes two gears mesh?

Three things must agree:

- **The same module.** The module is the size of a tooth in millimetres: the pitch circle measures module × teeth, the outside diameter module × (teeth + 2). Gears of one module have teeth of one size, whatever their count. For a diametral pitch (DP), the module is 25.4 divided by the DP.
- **The same pressure angle and tooth shape.** {{ui:prop.gearPressureAngle}} is the slope of the tooth flank: 20° by default, as on most bought gears. {{ui:gear.profileInvolute}} teeth mesh only with involute teeth and {{ui:gear.profileRound}} teeth only with round ones; {{ui:gear.profileSimple}} teeth are for looks.
- **The right centre distance.** For two spur gears it is module × (teeth + teeth) / 2. The editor sizes each gear from its module, so only the distance is up to you.

The ratio is the larger tooth count divided by the smaller. A 12-tooth gear driving a 36-tooth gear turns it three times slower, with about three times the torque, less friction.

Helical and herringbone gears add a fourth rule: the same {{ui:prop.helixAngle}}, positive on one gear and negative on the other. The editor compares only the modules of two selected gears, not their pressure or helix angles, so match those yourself.

## What centre distance and ratio do common gear pairs have?

You need no separate gear calculator. At the default module of 2, the centre distance in millimetres is simply the two tooth counts added together; at any other module, multiply that sum by half the module. At module 1.5, a 12-tooth and a 24-tooth gear stand 27 mm apart.

| Teeth | Ratio | Centre distance | Outside diameters |
| --- | --- | --- | --- |
| 12 and 12 | 1:1 | 24 mm | 28 and 28 mm |
| 12 and 24 | 2:1 | 36 mm | 28 and 52 mm |
| 17 and 34 | 2:1 | 51 mm | 38 and 72 mm |
| 20 and 30 | 1.5:1 | 50 mm | 44 and 64 mm |
| 12 and 36 | 3:1 | 48 mm | 28 and 76 mm |
| 15 and 45 | 3:1 | 60 mm | 34 and 94 mm |
| 12 and 60 | 5:1 | 72 mm | 28 and 124 mm |

The table is for involute teeth at module 2. {{ui:gear.profileRound}} teeth mesh at the same distances but stand lower: their outside diameter is module × (teeth + 1.2).

A pinion below about 17 teeth works, but the editor does not undercut its flanks at the root as a gear cutter would, so a very small one may rub slightly there. For a large ratio, use two stages: 12 to 36 twice gives 9:1 with no gear over 76 mm across, where one 12 to 108 pair needs a gear of 220 mm.

## How do you check that the gears mesh before printing?

With both gears selected, the properties panel shows the centre distance they mesh at and how far apart they stand now. When the two differ, it offers two fixes:

- **{{ui:inspector.gearPairFitApply}}** leaves both gears where they stand and gives both the module at which they mesh there, keeping their teeth, height and centre hole. Use it when the shafts are fixed: 12 and 36 teeth on shafts 50 mm apart get module 2.08, no standard size but fine for two printed gears.
- **A button for each gear that starts with “Keep”** leaves that gear as it is, gives the other its module and moves it along the line between the centres to the meshing distance. Fit a chain of gears this way, one pair after the other, always keeping the gear already in place.

Neither button turns a gear. So keep both selected and click {{ui:editor.tool.clearance}} in {{ui:editor.group.combine}}:

- {{ui:clearance.kind.overlap}}, in red, means a tooth stands on a tooth. Turn one gear about Z by 180° divided by its teeth and check again.
- A meshing pair shows no overlap. Its narrowest gap, between the flanks, comes from the backlash and lies well below the 0.3 mm {{ui:clearance.threshold}} the check starts with, so the pair is listed as {{ui:clearance.kind.tight}}. That limit is meant for parts printed in place; for gears printed separately, the narrow gap is right.

The guide explains the list under [Checking clearance](/guide/measuring-and-notes.html#checking-clearance).

## What do the gear settings do?

| Setting | Default | Range |
| --- | --- | --- |
| {{ui:prop.teeth}} | 12 | 6 to 500 |
| {{ui:prop.gearModule}} | 2 | 0.3 to 10 |
| {{ui:prop.gearPressureAngle}} | 20° | 14.5° to 30° |
| {{ui:prop.gearBacklash}} | 0.2 mm | 0 to half the module, at most 2 mm |
| {{ui:prop.helixAngle}} | 22.5° on helical and herringbone gears | −45° to 45° |
| {{ui:prop.centerHole}} | 6 mm | up to three quarters of the root circle |
| {{ui:prop.height}} | 6 mm | the face width, free |

Teeth and module set the size. {{ui:prop.width}} and {{ui:prop.length}} are both the outside diameter: type either and the module changes to fit, while the gear stays round and keeps its teeth. Only the height is free.

{{ui:prop.gearBacklash}} is the play of the pair, taken off the teeth on the pitch circle, half by each gear. Give both gears the same value and together they have the play you typed. 0.2 mm is a good start for a printed pair and 0 gives the exact gear; if a printed pair binds, raise it on both in steps of 0.05 mm. Each gap also reaches a quarter of a module deeper than the other gear's tips, 0.5 mm at module 2, so the tips never touch the bottom.

## Which gear type do you need?

{{ui:inspector.gearType}}, at the top of a gear's {{ui:inspector.properties}}, switches between six types and keeps the module.

- **{{ui:gear.helical}}:** teeth slanted by the {{ui:prop.helixAngle}}, measured on the pitch circle. A pair needs the same module and angle, positive on one gear and negative on the other. It pushes sideways along its axis, so hold it on its shaft with a collar or a shoulder.
- **{{ui:gear.herringbone}}:** two helical halves slanting opposite ways, like an arrow. Their forces cancel, so it has no axial thrust and centres itself on its shaft, two advantages for 3D printing. Same rule: the same angle, opposite signs.
- **{{ui:gear.bevel}}:** involute teeth that grow smaller towards the top. It is an approximation, not an exactly calculated bevel pair.
- **{{ui:gear.internal}}:** a ring with its teeth pointing in and a {{ui:prop.gearRim}} of 3 mm round them. A gear of the same module runs inside it, its centre module × (ring teeth − its teeth) / 2 from the ring's; the panel gives this distance too. For a planetary set, ring teeth = sun teeth + 2 × planet teeth: a sun of 12, planets of 9 and a ring of 30 at module 2 put each planet 21 mm from the centre, in a ring 71 mm across.
- **{{ui:gear.rack}}:** a straight bar with π × module per tooth, 6.28 mm at module 2. The panel gives no distance here: the gear's centre stands teeth × module / 2 in front of the pitch line, which lies one module behind the tooth tips. For 12 teeth at module 2, that is 10 mm in front of the tips.

A ring gear or rack running with a helical gear takes the same {{ui:prop.helixAngle}}, sign included.

## How do you fit a gear on a motor shaft?

Under {{ui:prop.centerHole}}, {{ui:prop.boreShaft}} fills in the bore from the data sheet of three common motors: NEMA 17, 14 and 11 steppers (a 5 mm shaft with one flat, 4.5 mm across it), NEMA 23 (6.35 mm, 5.85 mm across the flat) and the 28BYJ-48 (5 mm with two flats 3 mm apart).

For another shaft, set {{ui:prop.boreForm}} to {{ui:prop.boreFormD}} or {{ui:prop.boreFormDoubleD}} and type {{ui:prop.boreFlatD}} or {{ui:prop.boreFlatDoubleD}} from its drawing. The flat lies along +X, on the right of the gear as it was made. A D-shaped bore drives the gear by its flat, so it cannot slip on the shaft as a round bore can.

{{ui:prop.boreClearance}} adds room on every side, flats included. At 0 the hole is the shaft's exact size, which usually prints too tight; with 0.1 to 0.2 mm the gear slides on. For an idler gear turning freely on a pin, keep the bore round and take the clearance of a rotating fit from [3D print tolerances](/tutorials/3d-printing-tolerances-press-fit-clearance.html). Ring gears and racks have no centre hole.

## What about a Hirth joint or a GT2 pulley?

{{ui:library.section.mechanics}} holds two more toothed parts, with the same motor-shaft bores.

The {{ui:shape.hirth}} is a disc with V-shaped teeth on its face. A copy turned over locks into it at any multiple of one tooth and centres itself: for a hinge set at an angle, a tripod head or a knob that clicks into place. It starts with 24 teeth (6 to 90 possible), so it locks every 15°, and is 40 mm across and 10 mm high with a 10 mm bore. {{ui:prop.hirthProfile}} switches from {{ui:hirth.profileSymmetric}} to {{ui:hirth.profileSaw}}, which slip one way and hold the other like a ratchet, with the {{ui:prop.hirthSteepFlank}} set from 45° to 90°. For the partner, duplicate the joint, turn it 180° about X and set it on the first, lifted by its height less the {{ui:prop.hirthToothHeight}}.

The {{ui:shape.pulley}} fits the 2 mm GT2 belt of most 3D printers. Its teeth (10 to 200) set its size: the default 20 give 12.22 mm outside. It starts with a {{ui:prop.pulleyBeltWidth}} of 7 mm for a 6 mm belt, 1 mm flanges standing 1.5 mm past the teeth, a hub 6 mm high and 12 mm across, and a 5 mm bore. Two pulleys on one belt have the ratio of their teeth, as gears do.

## How should you print gears?

General FDM guidance, to adapt to your printer and material:

- **Print them flat,** as the editor lays them. Each tooth is then drawn in full lines round its outline, and the load runs along the layers, not across them.
- **Keep the module at 1 or more** with a 0.4 mm nozzle. At module 2 a tooth is about 3 mm thick on the pitch circle; at module 1, about 1.5 mm.
- **Use 3 or more walls** (perimeters) in the slicer, so the teeth are solid plastic rather than infill.
- **Choose PLA or PETG.** PLA is stiff and accurate, good for models and light drives; PETG is tougher and less brittle, better for gears under load.
- **Watch the first layer.** An elephant's foot at the bottom of the teeth makes a pair bind; the slicer's elephant foot compensation removes it.
- **Test a thin slice first,** on two pins at the centre distance, before printing a large gearbox.

Then click {{ui:editor.export}} or press [[Ctrl]]+[[E]] and choose STL or 3MF. The guide chapter [Gears](/guide/threads-and-mechanics.html#gears) describes every setting, and [Threads for 3D printing](/tutorials/3d-print-threads.html) shows how to add screw holes to the housing.

## FAQ

### What module is best for 3D printed gears?

Module 2, the editor's default, is a safe start with a 0.4 mm nozzle: sturdy teeth that forgive small printing errors. Use 1 or 1.5 for small mechanisms, and less only with a finer nozzle. Both gears of a pair need the same module.

### How do I calculate the centre distance of two gears?

Add the two tooth counts, multiply by the module and halve: 2 × (12 + 24) / 2 = 36 mm. For a gear inside a ring gear, subtract instead: module × (ring teeth − gear teeth) / 2. In the editor, select both gears and the properties panel gives the distance.

### How much backlash do 3D printed gears need?

Start with the default 0.2 mm on both gears; each takes half of it off its teeth. If the printed pair binds, raise it in steps of 0.05 mm, up to half the module. 0 gives the exact gear, with no play.

### Can I export the gears as STEP for another CAD program?

Yes. Choose STEP under {{ui:editor.export}}: each gear goes out as an exact body with smooth involute flanks. Only a bevel gear with a {{ui:prop.helixAngle}}, or a helical gear stretched to an oval, stays a triangle mesh.
