---
slug: 3d-print-box-with-lid
title: How to design a box with a lid for 3D printing
description: Design a 3D printable box with even walls and a snap-fit lid: round the corners, hollow it, add a matching lid with the right clearance and export.
summary: A rounded box with 2 mm walls and a push-in lid that clicks shut, designed in your browser in about 15 minutes.
updated: 2026-12-10
time: 15 min
level: beginner
---

To design a box with a lid for 3D printing, start from a box shape, round its corners, hollow it with the top open and let the {{ui:editor.tool.lid}} tool build a matching lid with the fit you choose, including bumps that click it shut. All of it happens in the free 3DnaKlik 3D Editor, which runs in your browser without an account or anything to install.

## Step 1: Make the box and round its corners

The example is an 80 × 60 × 40 mm box with 2 mm walls. Change the numbers as you like. The workplane starts at 325 × 320 mm, the build plate of the Bambu Lab H2C, so much larger boxes fit too.

1. [Open the editor](/) and click {{ui:dashboard.createDesign}}.
2. Click {{ui:editor.addShape}}, pick {{ui:shape.box}} and click the workplane to set it down.
3. In the settings on the right, type 80 mm for the length, 60 mm for the width and 40 mm for the height.
4. With the box selected, click {{ui:editor.tool.fillet}} or press [[B]].
5. Click {{ui:edge.verticalEdges}} to pick the four upright corners.
6. Set {{ui:edge.radius}} to 6 mm and confirm with {{ui:edge.apply}}.
7. Close the tool window with {{ui:edge.done}}.

Round the corners before you hollow the box: the inside then follows with the radius minus the wall, here 4 mm, so the walls stay even all the way round. Leave the top and bottom edges sharp for now.

## Step 2: Hollow it with even walls

1. Keep the box selected and click {{ui:editor.tool.hollow}}.
2. Set {{ui:shell.wall}} to 2 mm.
3. Under {{ui:shell.openings}}, leave only {{ui:shell.side.top}} switched on.
4. Click {{ui:shell.apply}}.

The walls grow inward, so the outside stays 80 × 60 × 40 mm. With a 0.4 mm nozzle, 1.2 to 2 mm makes a sturdy wall. Open only the top: a lid needs a rim that runs all the way round.

## Step 3: Add a lid that snaps shut

1. Select the hollowed box and click {{ui:editor.tool.lid}}.
2. Under {{ui:lid.type}}, choose {{ui:lid.type.plug}}: a plate with a lip that goes into the opening.
3. Set the {{ui:lid.thickness}} and the {{ui:lid.depth}}.
4. Under {{ui:lid.fit}}, keep the normal {{ui:lid.gap}} of 0.2 mm.
5. Tick {{ui:lid.clickBumps}}.
6. Click {{ui:lid.apply}}.

A grey preview shows the lid while you set it up. The finished lid lies beside the box, turned over with its plate down, so it prints without supports. The click bumps sit on the outside of the lip and snap into dimples cut into the box wall; {{ui:lid.clickBumpHeight}} starts at 0.4 mm, less for a small box, more for a firmer click. If you resize the box later, the lid is made again to match.

### Other kinds of lid

| Kind | How it closes |
| --- | --- |
| {{ui:lid.type.plug}} | A lip goes into the opening |
| {{ui:lid.type.cap}} | A rim goes over the outside |
| {{ui:lid.type.both}} | Lip and rim, like a food container |
| {{ui:lid.type.slide}} | Slides in through one wall, like a pencil box |
| {{ui:lid.type.screw}} | Screws on like a jar, round boxes only |

For latches instead of bumps, switch on {{ui:lid.latches}} and pick {{ui:lid.latchStyle.snap}}: hooks printed with the lid that need at least 8 mm of wall below the rim. {{ui:lid.magnets}}, {{ui:lid.hinge}} and {{ui:lid.cornerScrews}} are in the same window.

## Step 4: Check the fit and the walls

1. Open {{ui:editor.workspaceSettings}}, go to {{ui:workspace.workplane}} and click {{ui:workspace.fitTestMake}}.
2. Print the fit test and type the snuggest hole the pin still turns in under {{ui:workspace.printerPlay}}. New lids then start with your printer's own gap.
3. Select the box and click {{ui:editor.tool.printCheck}}. It marks walls thinner than two nozzle lines, 0.8 mm with a 0.4 mm nozzle.

Before a large box, print a small one with its lid. If the lid is too tight, take the next looser fit.

## Step 5: Export and print

1. Click {{ui:editor.export}} or press [[Ctrl]]+[[E]]. With nothing selected, the box and the lid are both exported.
2. Choose STL or 3MF. 3MF keeps the box and the lid as separate named parts.
3. Download the file for your slicer, or press **Send to 3DnaKlik**: the 3DnaKlik instant quote opens with your model. Nothing is ordered until checkout.

Print the box on its floor and the lid as it lies. The guide's [lid chapter](/guide/edges-and-hollowing.html#a-lid-for-an-open-body) covers every option.

## FAQ

### How much clearance does a 3D printed lid need?

The {{ui:editor.tool.lid}} tool uses 0.2 mm per side as its normal fit, 0.1 mm for tight and 0.3 mm for loose. The right number depends on your printer and material. Print the fit test once and every new lid starts from your printer's measured play.

### Can a snap-fit lid print in one piece?

Yes. Click bumps are part of the lid's lip and the dimples are cut into the box wall, so nothing prints loose. Snap hooks under {{ui:lid.latches}} are printed with the lid too, with arms long enough to bend in PLA without breaking.

### How thick should the walls of a 3D printed box be?

At least two extrusion lines, 0.8 mm with a 0.4 mm nozzle, and 1.2 to 2 mm for a sturdy box. {{ui:editor.tool.hollow}} gives every wall the same thickness and grows it inward, so the outside size you typed stays the same.
