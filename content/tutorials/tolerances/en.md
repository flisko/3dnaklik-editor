---
slug: 3d-printing-tolerances-press-fit-clearance
title: 3D print tolerances: clearance for press, snug and sliding fits
description: 3D print tolerances for FDM: clearance per side for press, snug and sliding fits, why holes print small, a tolerance test and how to design the gaps.
summary: A clearance table for every kind of fit, a tolerance test print and the editor tools that build and check the gaps.
updated: 2026-12-11
time: 10 min
level: intermediate
---

Typical 3D print tolerances for FDM with a 0.4 mm nozzle are 0 to 0.1 mm per side for a press fit, 0.1 to 0.2 mm for a snug fit, 0.2 to 0.3 mm for a sliding fit and 0.3 to 0.5 mm for parts that turn or print in place. Test them on your printer. The free 3DnaKlik 3D Editor builds and checks these gaps.

## How much clearance does each fit need?

The values are per side of the gap, for a 0.4 mm nozzle and 0.2 mm layers. Printer, material and orientation move them by up to about 0.1 mm.

| Fit | Per side | Why |
| --- | --- | --- |
| Press fit | 0 to 0.1 mm | Holes print slightly small, so a tiny drawn gap already grips. Pushed in by force, held by friction. |
| Snug fit | 0.1 to 0.2 mm | Covers the printer's own error: goes together by hand without wobble. |
| Sliding fit | 0.2 to 0.3 mm | Lets layer lines slide past each other: drawers, sliding lids, pins in guides. |
| Loose or rotating fit | 0.3 to 0.4 mm | Keeps turning as the surfaces wear in: axles, knobs, hinges assembled after printing. |
| Print-in-place moving parts | 0.3 to 0.5 mm, 0.4 to start | The gap is printed, so sagging layers and the squashed first layer close a narrower one. |
| Threads | 0.15 to 0.25 mm (0.3 to 0.5 mm across the diameter) | The sloped flanks open by only about half the gap in the diameter. |
| Lids | 0.1 to 0.3 mm, 0.2 to start | The lip runs round the whole rim, so one tight spot jams it. |

A gap above or below a part, between layers, needs at least one layer height: the slicer can only leave whole layers free.

## Per side or total: which number do you type?

Per side is the gap between one wall and the wall facing it. Total is the hole's diameter minus the pin's, twice as much: an 8 mm pin with a 0.2 mm sliding fit needs an 8.4 mm hole.

In the editor, {{ui:lid.gap}}, the {{ui:offset.distance}} of {{ui:editor.tool.offset}}, the {{ui:cutOut.clearance}} of {{ui:editor.tool.cutOut}} and {{ui:workspace.printerPlay}} are per side. A thread's {{ui:prop.clearance}} is across the diameter: its 0.4 mm is 0.2 mm per side.

Give the clearance to one part only. With two printed parts the hole or nut gets it, and the pin or screw keeps its true size.

## Why do holes print smaller and pins larger?

Four effects close the gap you drew, which is why a drawn gap of 0 rarely fits:

- **Polygon facets:** an STL turns a circle into straight segments with their corners on the circle, so the flats lie inside it. On a small, coarsely exported hole that costs up to a tenth of a millimetre.
- **Squeezed plastic:** each line is pressed wider than the nozzle path. In a hole the extra plastic bulges inward and pulls in further as it cools; on a pin it bulges outward.
- **Elephant's foot:** the first layers spread on the bed by a few tenths of a millimetre, so a pin is fatter at its foot. A 0.5 mm chamfer on the bottom edge, or the slicer's elephant foot compensation, fixes it.
- **Horizontal holes:** a hole lying on its side has a sagging bridge across its top and comes out lower than it is wide. Use a {{ui:shape.teardrop}} or add about 0.1 mm per side.

## How to run a 3D print tolerance test

1. In [the editor](/), open {{ui:editor.workspaceSettings}}, go to {{ui:workspace.workplane}} and click {{ui:workspace.fitTestMake}}.
2. Print it in the material and with the slicer settings of the real part. For a printer whose bed moves back and forth, tick {{ui:workspace.fitTestBase}} first.
3. Push the pin, chamfered end first, into the holes, starting with the tightest.
4. Type the snuggest hole the pin still turns in under {{ui:workspace.printerPlay}}.

The test is a 60 × 20 × 4 mm plate with seven holes for one 5 mm pin, drawn 0.05, 0.1, 0.15, 0.2, 0.25, 0.3 and 0.4 mm per side larger, each number raised beside its hole. It prints without supports.

That number is your printer's play: the smallest gap in which printed parts still move. The hole a step tighter, where the pin only goes in with force, is a good start for a press fit. New lids, dovetails, snap-fits, nuts, tapped holes and the minimum gap of {{ui:editor.tool.clearance}} then start from your play. Print-in-place hinges and flexi joints keep 0.4 mm, as the test cannot show how a printed gap closes between layers.

## Material notes: PLA, PETG and ASA

- **PLA** is stiff and shrinks little, so the table suits it as it is. Too tight a press fit cracks it.
- **PETG** oozes and its layers bond readily. Add about 0.05 to 0.1 mm per side, most of all for print-in-place parts.
- **ASA** shrinks more than PLA as it cools. Two ASA parts shrink together, but a seat for a bought bearing gets smaller: 0.5 % of 22 mm is about 0.1 mm.

The editor keeps one {{ui:workspace.printerPlay}} per printer, so print the test again after changing material.

## How do you design the gaps in the editor?

### Type the hole size

1. Click {{ui:editor.addShape}} and pick {{ui:shape.cylinder}}.
2. Set {{ui:prop.diameter}} to the pin plus twice the clearance: 8.4 mm for an 8 mm pin and a sliding fit.
3. Click {{ui:inspector.hole}} or press [[H]].
4. Move the hole into the part, select both and click {{ui:editor.tool.group}} or press [[Ctrl]]+[[G]].

For a square peg, make a {{ui:shape.box}} a hole and switch on {{ui:prop.cornerRelief}}: it gives the peg room in the corners a round nozzle cannot print sharp.

### Cut a matching cavity with Cut out

1. Place the part where it sits in the other body and select both.
2. Click {{ui:editor.tool.cutOut}} in {{ui:editor.group.combine}}. The smaller body is taken as the part that stays; {{ui:cutOut.swap}} turns that round.
3. Set the {{ui:cutOut.clearance}}. It starts at 0, an exact fit, so type 0.2 for a usual printed fit.
4. Click {{ui:cutOut.apply}}.

### Grow or shrink a body with Offset

1. Select the body and click {{ui:editor.tool.offset}} in {{ui:editor.section.edgesWalls}}.
2. Choose {{ui:offset.grow}} or {{ui:offset.shrink}} and set the {{ui:offset.distance}}, which starts at 0.2 mm.
3. Tick {{ui:offset.copy}} to get the grown body as a hole, then group it with the mating part.
4. Click {{ui:offset.apply}}.

{{ui:offset.shrink}} makes a pin thinner when its hole cannot change.

### Gaps the tools already have

| Setting | Where | Starts at |
| --- | --- | --- |
| {{ui:lid.gap}} | {{ui:editor.tool.lid}} | 0.2 mm; {{ui:lid.fit}} offers tight 0.1, normal 0.2 and loose 0.3 |
| {{ui:lid.hingeGap}} | {{ui:editor.tool.lid}} with {{ui:lid.hinge}} | 0.3 mm |
| {{ui:lid.magnetGap}} | {{ui:editor.tool.lid}} with {{ui:lid.magnets}} | 0.1 mm to press magnets in, more to glue them |
| {{ui:prop.clearance}} | {{ui:shape.thread}} as {{ui:thread.nut}} or {{ui:thread.bore}} | 0.4 mm across the diameter |
| {{ui:prop.hingeClearance}} | {{ui:shape.hinge}}, printed in place | 0.4 mm |
| {{ui:flexi.clearance}} | {{ui:editor.tool.flexi}} | 0.4 mm, which suits most printers |
| {{ui:split.connectorClearance}} | Dowels and plugs of {{ui:editor.tool.split}} | 0.2 mm |

## Check the gaps before you print

1. Put the parts together as they will sit once assembled.
2. Select them, or nothing to check every visible object.
3. Click {{ui:editor.tool.clearance}} in {{ui:editor.group.combine}}. The check runs at once.
4. Set {{ui:clearance.threshold}} to the gap your fit needs. It starts at 0.3 mm, or at your printer play once measured.
5. Fix every pair marked {{ui:clearance.kind.overlap}} or {{ui:clearance.kind.touching}}: those parts would print as one piece. {{ui:clearance.kind.tight}} means below your minimum gap.

Each row gives the narrowest gap and whether it lies {{ui:clearance.direction.side}} or {{ui:clearance.direction.layer}}; a click shows the place. For a hinge or flexi figure that is one object, keep {{ui:clearance.splitParts}} ticked. Round parts can read a few hundredths small, as the check measures the triangle mesh.

Then lay the parts out for printing, click {{ui:editor.export}}, choose STL or 3MF and download the file, or press **Send to 3DnaKlik** for an instant quote. For a critical fit printed by 3DnaKlik, order a short test pair first.

More on fits: [Threads for 3D printing](/tutorials/3d-print-threads.html), [a box with a snap-fit lid](/tutorials/3d-print-box-with-lid.html) and the guide chapter [Threads, gears and other parts](/guide/threads-and-mechanics.html), which also covers the [teardrop hole](/guide/threads-and-mechanics.html#teardrop-hole).

## FAQ

### What is a good default tolerance for 3D printing?

0.2 mm per side, 0.4 mm across a diameter, suits most parts that go together by hand on a well-tuned FDM printer. Go down to 0.1 mm for a snug fit and up to 0.4 mm for parts that must turn freely.

### Why did my print-in-place hinge fuse?

The gap was too small for your printer, or a gap between layers was thinner than one layer. Raise the clearance to 0.5 mm and run {{ui:editor.tool.clearance}} again.

### Does scaling a model change its clearance?

Yes. A model scaled to 70 % keeps only 70 % of its gaps, so 0.4 mm becomes 0.28 mm. After scaling, run {{ui:editor.tool.clearance}} again and restore the gaps where needed.
