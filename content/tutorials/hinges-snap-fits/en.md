---
slug: 3d-printed-hinge-snap-fit
title: 3D printed hinges and snap fits: print-in-place parts that move
description: Design a print-in-place hinge and a snap fit that work off the printer: the clearance each needs, arm length and strain, and a check before you print.
summary: A hinge that moves straight off the plate, a snap hook that bends without breaking, the clearance of every moving part and a check before you print.
updated: 2026-12-11
time: 20 min
level: intermediate
---

A 3D printed hinge that prints in place needs a gap of about 0.4 mm round the pin and between the knuckles, or the layers fuse. A snap fit needs an arm long and thin enough to bend over its catch without cracking at the root. The free 3DnaKlik 3D Editor makes both as ready shapes, with the gaps built in, and checks them before you print.

## Which moving and clipping parts can you make?

All of them are ready-made. Click {{ui:editor.addShape}}: the {{ui:shape.hinge}} and the {{ui:shape.dovetail}} are under {{ui:library.section.connections}}, the {{ui:shape.snapFit}} and the {{ui:shape.latch}} under {{ui:library.section.enclosure}}. {{ui:editor.tool.flexi}} and {{ui:editor.tool.lid}} are tools for a body you have already made. Each part starts with a gap per side:

| Part | Setting | Starts at | From your fit test? |
| --- | --- | --- | --- |
| {{ui:shape.hinge}}, printed in place | {{ui:prop.hingeClearance}} | 0.4 mm | No |
| {{ui:editor.tool.flexi}} | {{ui:flexi.clearance}} | 0.4 mm | No |
| {{ui:shape.snapFit}} | {{ui:prop.snapFitClearance}} | 0.2 mm | Yes |
| {{ui:shape.dovetail}} | {{ui:prop.dovetailClearance}} | 0.2 mm | Yes |
| {{ui:editor.tool.lid}} with {{ui:lid.hinge}} | {{ui:lid.hingePinPlay}} | 0.2 mm | Yes |
| {{ui:editor.tool.lid}} with {{ui:lid.hinge}} | {{ui:lid.hingeGap}} | 0.3 mm | No |
| {{ui:editor.tool.lid}} with {{ui:lid.latchStyle.snap}} | None, fixed | 0.2 mm | No |
| {{ui:shape.latch}}, and a {{ui:shape.hinge}} set to {{ui:hinge.styleSnap}} | {{ui:lid.latchGrip}}, {{ui:prop.hingeSnapGrip}} | 0.3 mm narrower than the pin | No |

The last row is a grip, not a gap: the clip opens narrower than its pin, so it has to spread to go on, and then it holds.

Parts printed in one piece keep the wider gaps, because the gap itself is printed. Parts printed apart and put together afterwards need less, and they take your printer's play once you have measured it. For press, sliding and threaded fits, see [3D print tolerances](/tutorials/3d-printing-tolerances-press-fit-clearance.html).

## How does a print-in-place hinge work?

The {{ui:shape.hinge}} prints as two leaves lying open, flat on the plate, with knuckles taking turns along one axis between them. The pin grows out of the back leaf's knuckles and runs through bores in the front leaf's knuckles. The number of knuckles is odd, 5 to begin with, so the back leaf sits at both ends and holds the pin there. Nothing is assembled: the printer builds the pin inside its bore, layer by layer, with a gap all round.

That gap is the {{ui:prop.hingeClearance}}, and it is everywhere two parts meet: round the pin, between neighbouring knuckles and where each leaf ends below the other leaf's knuckles. It has to be wider than for parts printed apart. Below the pin the gap lies between layers, and the pin's round underside is printed over it with nothing to rest on, so it sags a little; near the plate, the squashed first layer spreads into the gaps. A gap that is too narrow closes, and the hinge comes off the printer as one solid block. At the default 0.4 mm, two layers of 0.2 mm, a well-tuned printer usually breaks it free with a small twist.

The top of each bore is the other weak spot: printed lying flat, it is an overhang that droops onto the pin. {{ui:prop.hingeTeardrop}} gives every bore a 45° point on top, which prints without drooping and leaves at least 0.8 mm of knuckle above it.

## How do you make a print-in-place hinge?

1. [Open the editor](/), click {{ui:editor.addShape}} and pick {{ui:shape.hinge}} under {{ui:library.section.connections}}. It starts 40 mm long, 40 mm wide when open, with 8 mm knuckles.
2. Set {{ui:prop.hingeLength}}, {{ui:prop.hingeOpenWidth}} and {{ui:prop.hingeKnuckleDiameter}} for your part.
3. Set the {{ui:prop.hingeKnuckles}}: an odd number from 3 to 15.
4. Keep {{ui:prop.hingePinDiameter}} at 3 mm and {{ui:prop.hingeLeafThickness}} at 2 mm, or change them.
5. Keep {{ui:prop.hingeClearance}} at 0.4 mm for the first print. It goes from 0.1 to 1 mm in steps of 0.05.
6. Tick {{ui:prop.hingeTeardrop}}.
7. Leave {{ui:prop.hingeAngle}} at 0°: flat, as it prints. 180° is closed.

The bore is the pin plus twice the clearance, 3.8 mm round a 3 mm pin. Print the hinge lying as it appears on the plate, without supports. If the first one fuses, raise the clearance by 0.05 mm; if it wobbles, lower it. To mount it, set {{ui:prop.hingeScrewHoles}}, or group the leaves with your own parts, such as a box and its lid.

## Which hinge style should you choose?

{{ui:prop.hingeStyle}} offers five:

| Style | How it works | Good for |
| --- | --- | --- |
| {{ui:hinge.stylePin}} | A printed pin on the back leaf turns in the front leaf's bores | Most hinges, printed in one piece |
| {{ui:prop.hingePinless}} | A bore runs through every knuckle for a pin you push in | A piece of filament or wire, smoother than a printed pin on a small hinge |
| {{ui:hinge.styleCone}} | Cones on every other knuckle nest into recesses in the next | Printing flat with no pin and no bridge to sag |
| {{ui:hinge.styleLiftOff}} | Two knuckles; the upper one is a sleeve that lifts off the pin | Doors and lids that come off and go back on |
| {{ui:hinge.styleSnap}} | The front leaf's knuckles are clips, open on top | Two halves printed apart that click together |

For a piece of filament as the pin, pick {{ui:prop.hingePinless}}, set {{ui:prop.hingePinDiameter}} to 1.75 mm and switch on {{ui:prop.hingePinTight}}. The back leaf's bores are then only half the clearance per side larger than the pin, at least 0.05 mm, so the filament stays put, while the front leaf turns on it with the full clearance: 0.2 and 0.4 mm at the default.

With {{ui:hinge.styleSnap}}, the clips open narrower than the pin by the {{ui:prop.hingeSnapGrip}}, 0.3 mm to begin with, behind a 45° lead-in. Split the hinge with {{ui:inspector.separateParts}}, print both halves flat without supports, lay the clip half on the pin as if the hinge were closed and press until it clicks. If a clip cracks, lower the grip.

## How does a snap fit work?

A snap fit is a hook on a springy arm. The {{ui:shape.snapFit}} is a cantilever, the most common kind: the arm hangs from a foot, and at its free end a barb reaches out by the {{ui:prop.snapFitUndercut}}, 1 mm to begin with. As the parts are pushed together, the barb's sloped underside rides over the catch, a small ledge on the other part, and bends the arm aside by the undercut. Once past the ledge, the arm springs back and the barb's top face hooks under it.

Two angles decide how it behaves. The {{ui:prop.snapFitLeadAngle}}, measured from the direction it goes in, is 30° to begin with and slides in easily; a smaller angle goes in more gently. The {{ui:prop.snapFitRetainAngle}} is the face that holds: 90° holds for good, 45° lets the parts be pulled apart again.

Whether the arm survives depends on how far its root stretches as it bends. The editor works it out as 1.5 × thickness × undercut ÷ length², the rule for a straight arm of even thickness, and shows the result under {{ui:prop.snapFitThickness}}. PLA takes up to about 2 %, PETG and ABS about 4 %; above that, the panel says the arm will break. The default hook, 16 mm tall with a 1.6 mm arm and a 1 mm undercut, bends about 1.6 %.

## How do you design a snap fit that does not break?

1. Click {{ui:editor.addShape}} and pick {{ui:shape.snapFit}} under {{ui:library.section.enclosure}}.
2. Keep {{ui:prop.snapFitPart}} at {{ui:snapFit.both}}: hook and catch stand as they sit snapped in, the lid on top.
3. Set {{ui:prop.snapFitWidth}}, {{ui:prop.snapFitHeight}} and {{ui:prop.snapFitDepth}}. They start at 8, 16 and 9 mm.
4. Set {{ui:prop.snapFitThickness}} and {{ui:prop.snapFitUndercut}}, and read the strain below the thickness.
5. Keep {{ui:prop.snapFitClearance}} at 0.2 mm, or at your printer's play.
6. Put the hook's foot under the lid and the catch's back against the inside of the box wall.
7. Click {{ui:inspector.separateParts}}, then group the hook with the lid and the catch with the box.

Length is the strongest lever, as the strain falls with the square of the arm's length. Made 20 mm tall instead of 16, the default hook bends about 0.9 %; with a 2.4 mm arm at 16 mm it bends 2.4 %, too much for PLA. The {{ui:prop.snapFitFoot}}, 1.6 mm, is the plate the arm hangs from, and a fillet where the arm leaves it keeps the root from cracking. The undercut is what holds; the clearance, the gap above the barb and beside the arm, only gives it room.

How it lies on the plate matters as much. Print the arm lying flat if you can, so it bends along its printed lines. An arm standing upright bends at the seams between its layers, the weakest place of any print, and snaps there first. PETG forgives more than PLA.

## How do lids get a hinge, snap hooks or latches?

The {{ui:editor.tool.lid}} tool builds them into a lid for an open box; [How to design a box with a lid](/tutorials/3d-print-box-with-lid.html) covers the whole lid. These are the parts that move or clip:

- {{ui:lid.hinge}}: knuckles take turns on the box and the lid, with a hole for the pin through all of them. A {{ui:lid.hingePin}} of 1.75 mm takes a piece of filament; tick {{ui:lid.hingePrintPin}} for a thicker pin printed apart. {{ui:lid.hingePinPlay}}, 0.2 mm, is the pin's room in the lid's holes; the box's holes get half, at least 0.05 mm, so the filament stays put. {{ui:lid.hingeGap}}, 0.3 mm, is the room between the knuckles. {{ui:lid.hingeTeardrop}} is on to begin with.
- {{ui:lid.hingeSnap}}: with the {{ui:lid.hingeStyle}} {{ui:lid.hingeStyle.outside}}, the pin is printed on the box's knuckles and the lid's knuckles are open clips. Hold the lid upright, set it on the pin from above and press until it clicks. Take a pin of 3 mm or more.
- {{ui:lid.latchStyle.snap}}: under {{ui:lid.latches}}, snap-fit hooks print with the lid and click under a catch below the rim. {{ui:lid.snapUndercut}} starts at 1 mm, and the arm is made long enough to bend at most 1.5 %: at least 8 mm, and 13 mm at the default undercut.
- {{ui:lid.latchStyle.clip}}: a clip over two pins, as on a camera battery box. {{ui:lid.latchInPlace}} prints each clip on its pin, loose enough to turn.

For the same clip on any box, take the {{ui:shape.latch}} shape: a 12 mm clip on 3 mm pins with a {{ui:lid.latchGrip}} of 0.3 mm. A clip made for one fits the other when width and grip match.

## How do you make flexi links and sliding dovetails?

{{ui:editor.tool.flexi}}, under {{ui:editor.section.splitShape}}, cuts a flat body into links with a joint printed in place at every cut: a fish, a snake or a dragon that moves straight off the plate. Each joint is an upright knuckle, wider in the middle than at its ends, held in a socket with the {{ui:flexi.clearance}} all round, 0.4 mm to begin with. Every slope is 45°, so it prints without supports. {{ui:flexi.swing}} starts at 30°; with {{ui:flexi.bend}} set to {{ui:flexi.bend.fold}}, the links fold up and down instead, 45° to begin with. Where a joint goes, the body should be about 6 mm high and 12 mm wide; a folding hinge needs at least 3.5 mm of height. Select the body, set the values and click {{ui:flexi.apply}}. A first print with two or three joints shows whether the clearance suits your printer.

The {{ui:shape.dovetail}} joins two flat printed parts without screws: they lock together and come apart only by sliding sideways. It starts 30 mm wide at the wide end, 20 mm long and 10 mm high. Copy the tail, make the copy a {{ui:inspector.hole}} and group it with the other part: as a hole it grows by the {{ui:prop.dovetailClearance}}, 0.2 mm on every side, so the tail slides in without jamming.

## Which clearances follow your printer's fit test?

The fit test measures your printer's play: the smallest gap in which a pin printed apart still turns in a hole printed apart. Open {{ui:editor.workspaceSettings}}, go to {{ui:workspace.workplane}}, click {{ui:workspace.fitTestMake}}, print it and type the result under {{ui:workspace.printerPlay}}. The [tolerance test](/tutorials/3d-printing-tolerances-press-fit-clearance.html#how-to-run-a-3d-print-tolerance-test) walks you through it.

Once it is set, new parts start from it wherever the fit is of that kind: the {{ui:prop.snapFitClearance}}, the {{ui:prop.dovetailClearance}}, the lid's {{ui:lid.gap}} and {{ui:lid.hingePinPlay}}, and the {{ui:clearance.threshold}} of {{ui:editor.tool.clearance}}. A part already in your design keeps the value it was made with. The play is kept in your browser, one for each printer you pick under {{ui:workspace.printer}}.

The parts printed in place do not follow it. The {{ui:prop.hingeClearance}} and the {{ui:flexi.clearance}} keep 0.4 mm and the lid's {{ui:lid.hingeGap}} keeps 0.3 mm, because their gaps are printed, not assembled: they also have to stay open between layers, below the pin and under the other leaf's knuckles, where a sagging layer or the spread first layer closes them. A pin printed apart says nothing about that.

## How do you check the clearance before you print?

1. Leave a hinge at {{ui:prop.hingeAngle}} 0°, as it prints. Put parts printed apart, such as a hook and its catch, together as they sit.
2. Select them, or nothing to check every visible object.
3. Click {{ui:editor.tool.clearance}} in {{ui:editor.group.combine}}. The check runs at once.
4. Keep {{ui:clearance.splitParts}} ticked: a hinge or a flexi figure is one object made of separate parts.
5. Set {{ui:clearance.threshold}} a little below the part's own clearance, for example 0.3 mm for a hinge made with 0.4 mm. It starts at 0.3 mm, or at your printer's play.
6. Fix every pair marked {{ui:clearance.kind.overlap}} or {{ui:clearance.kind.touching}}: those parts would print as one piece.

Each row gives the narrowest gap and whether it lies {{ui:clearance.direction.side}} or {{ui:clearance.direction.layer}}; a click shows the place. A gap between layers needs at least one layer height. The check measures the triangle mesh, so a round pin can read a few hundredths below its clearance, and {{ui:clearance.kind.tight}} only means below your minimum.

The opening angle does not stop where the leaves meet. Set {{ui:prop.hingeAngle}} to 180°, check again to see whether the closed leaves touch, and set it back to 0° before you export. More in the guide: [Hinge](/guide/threads-and-mechanics.html#hinge), [Snap-fit](/guide/threads-and-mechanics.html#snap-fit), [Latch](/guide/threads-and-mechanics.html#latch), [Flexi joints](/guide/threads-and-mechanics.html#flexi-joints) and [Checking clearance](/guide/measuring-and-notes.html#checking-clearance).

## FAQ

### How much clearance does a print-in-place hinge need?

The editor's hinge starts at 0.4 mm per side and takes 0.1 to 1 mm. With a 0.4 mm nozzle and 0.2 mm layers, 0.3 to 0.5 mm suits most printers; PETG, which oozes, needs the upper end. Print one small hinge first and change the clearance by 0.05 mm at a time.

### How much clearance does a snap fit need?

Less than a hinge, as hook and catch are printed apart: the {{ui:shape.snapFit}} starts at 0.2 mm above the barb and beside the arm, or at your printer's play once measured. The clearance only gives room. What holds is the undercut, 1 mm by default, with a holding angle of 90°.

### Can a print-in-place hinge stay in position?

Not by itself: the hinge is made to turn freely. A smaller clearance adds friction, but below what your printer can keep open the knuckles fuse. Lower it by 0.05 mm per test print and keep the last one that still breaks free.

### Why did my 3D printed snap fit break?

Usually the arm bent further than the plastic takes, or it broke along a layer. Keep the strain the panel shows under 2 % for PLA and 4 % for PETG or ABS by making the arm longer or thinner or the undercut smaller, and print the arm lying flat.
