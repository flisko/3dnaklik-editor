---
slug: 3d-modeling-for-beginners
title: "3D modeling for 3D printing: a beginner's first part"
description: 3D modeling for 3D printing, for beginners: build a pen holder from a box and three holes, round its corners and export an STL, free in your browser.
summary: Build a desk pen holder from a box and three holes, round its corners and export it for printing in about 15 minutes.
updated: 2026-12-11
time: 15 min
level: beginner
---

The easiest way to learn 3D modeling for 3D printing is to make one useful part from start to finish. Here you build a desk pen holder in the free 3DnaKlik 3D Editor: a box with three pen pockets cut by hole shapes and rounded corners, exported as an STL or 3MF file ready to print. The editor runs in your browser, with no install and no account.

## What you will build

The pen holder is 80 × 30 × 40 mm, with three 14 mm pockets for pens and markers above a 3 mm floor. It is made of four simple shapes:

| Shape | Type | Size | {{ui:inspector.position}} X / Y / Z |
| --- | --- | --- | --- |
| {{ui:shape.box}} | {{ui:inspector.solid}} | 80 × 30 × 40 mm | 0 / 0 / 0 |
| {{ui:shape.cylinder}} | {{ui:inspector.hole}} | 14 mm across, 40 mm high | -22 / 0 / 3 |
| {{ui:shape.cylinder}} | {{ui:inspector.hole}} | 14 mm across, 40 mm high | 0 / 0 / 3 |
| {{ui:shape.cylinder}} | {{ui:inspector.hole}} | 14 mm across, 40 mm high | 22 / 0 / 3 |

The one idea to learn first: a solid stays, and a hole takes material away from the solids it touches once you group them. Bores, slots and pockets are all made this way.

## Start a new design

Open [the editor](/) and click {{ui:dashboard.createDesign}}. An empty workplane opens: the grid is the build plate, 325 × 320 mm to begin with, the plate of a Bambu Lab H2C.

## Place the box

1. Click {{ui:editor.addShape}} in the ribbon and pick {{ui:shape.box}} under {{ui:library.section.basic}}.
2. Click on the workplane to set it down.
3. In the properties on the right, type {{ui:prop.width}} 80, {{ui:prop.length}} 30 and {{ui:prop.height}} 40, pressing [[Enter]] after each.
4. Open the {{ui:inspector.position}} card and type 0 for X and 0 for Y.

Typing is more exact than dragging the handles. {{ui:prop.width}} runs from left to right (X), {{ui:prop.length}} from front to back (Y), and X 0, Y 0 is the middle of the plate. More in [Typing a position](/guide/select-and-arrange.html#typing-a-position).

## Add three pen pockets

1. Click {{ui:editor.addShape}}, pick {{ui:shape.cylinder}} and click anywhere on the plate.
2. Set {{ui:prop.diameter}} to 14 and {{ui:prop.height}} to 40.
3. Click {{ui:inspector.hole}} or press [[H]]. The cylinder turns see-through.
4. Under {{ui:inspector.position}}, type X -22, Y 0 and {{ui:prop.positionZ}} 3.
5. Press [[Ctrl]]+[[D]] to duplicate the hole, then type X 0, Y 0 and Z 3 for the copy.
6. Press [[Ctrl]]+[[D]] again and type X 22, Y 0 and Z 3.

Z is the height of a shape's underside: starting 3 mm up leaves a floor under the pockets, and at 40 mm tall the holes stick out of the top of the box. A hole should always reach a little past the surface it opens, so the cut goes cleanly through.

## Cut the pockets by grouping

1. Press [[Ctrl]]+[[A]] to select all four shapes.
2. Click {{ui:editor.tool.group}} or press [[Ctrl]]+[[G]].

The holes take their material out of the box, and the four shapes become one part. Nothing is lost: {{ui:editor.tool.ungroup}} takes the group apart again if you want to move a pocket. More in [Solids and holes](/guide/solids-and-holes.html#grouping).

## Round the corners

1. With the group selected, click {{ui:editor.tool.fillet}} in the ribbon or press [[B]].
2. Click {{ui:edge.verticalEdges}} in the tool window to pick the four upright corners.
3. Set {{ui:edge.radius}} to 5 mm.
4. Click {{ui:edge.apply}}, then {{ui:edge.done}}.

Round edges last, after grouping, because a rounded edge belongs to the finished body. If you like, chamfer the bottom edges by 0.5 mm the same way ([[Shift+B]], then {{ui:edge.bottomEdges}}): it keeps the first layer from spreading into an "elephant foot". More in [Chamfering and filleting edges](/guide/edges-and-hollowing.html#chamfering-and-filleting-edges).

## Check it and export

1. Click {{ui:editor.tool.printCheck}} in the {{ui:editor.group.combine}} group. A green line means nothing was found; an orange one says what and where.
2. Click {{ui:editor.export}} or press [[Ctrl]]+[[E]].
3. Choose **STL**, the simplest format, or **3MF** to keep names and colours.
4. Click **Export STL** to download the file for your own slicer, or press **Send to 3DnaKlik** to open the 3DnaKlik instant quote with your model. Nothing is ordered until you check out.

The pen holder prints just as you built it: flat bottom on the plate, pockets open at the top, so it needs no supports. Every wall is at least 8 mm thick, well above the [0.8 mm minimum](/guide/printing.html#wall-thickness-clearance-and-chamfers) for a 0.4 mm nozzle.

## FAQ

### Is the 3DnaKlik 3D Editor free 3D design software for beginners?

Yes. It is free and runs in your web browser, with no install and no account. You build parts from simple shapes such as boxes and cylinders, type exact sizes and cut holes by grouping. Designs are kept in the browser's storage, so back them up now and then with {{ui:dashboard.backupAll}} on the start page.

### What is the difference between a solid and a hole?

A solid is material that stays in the part. A hole removes material from every solid it touches once the shapes are grouped; until then it only shows where material will disappear. Press [[H]] to make the selected shape a hole and [[S]] to make it a solid again.

### Should I export STL or 3MF?

STL is the simplest and most widespread format, and every slicer opens it; overlapping bodies are joined into one mesh. 3MF keeps every body as a part of its own with its name and colour, which is what a multi-colour print needs. The 3DnaKlik quote accepts both.
