---
slug: tinkercad-alternative
title: A free Tinkercad alternative that runs in your browser
description: The free 3DnaKlik 3D Editor has controls Tinkercad users know, runs in your browser without an account and adds fillets, sketches and threads.
summary: Familiar controls plus fillets, sketches, threads and STEP export: what carries over from Tinkercad and what the editor adds.
updated: 2026-12-10
time: 6 min
level: beginner
---
The free 3DnaKlik 3D Editor is a Tinkercad alternative that runs in your browser, with no account and nothing to install. Its controls are deliberately close to Tinkercad's: you drag shapes onto a workplane, turn some of them into holes and group them. On top of that it adds exact fillets and chamfers, sketches, threads, hollowing, STEP export and a print check.

The editor is run by 3DnaKlik, a 3D printing service in Slovenia, and is based on the open-source editor layerling. Your designs are saved automatically in your browser, and what you build stays on your computer until you choose to send it for printing.

## What works the way you know it

If you know Tinkercad, you can start building straight away. These basics work almost the same:

- **Shapes:** {{ui:editor.addShape}} opens the shape library. The shape you pick hangs on the pointer and lands where you click, on the workplane or on the face of another body, sloped faces too.
- **Solids and holes:** {{ui:inspector.hole}} ([[H]]) turns a shape into a hole, and {{ui:inspector.solid}} ([[S]]) makes it solid again.
- **Grouping:** {{ui:editor.tool.group}} ([[Ctrl]]+[[G]]) joins the selection into one body, and the holes cut away the solids they touch. A double click on a group opens it, so you can change a single part.
- **Align and mirror:** {{ui:editor.tool.align}} ([[L]]) shows dots around the selection; click one to line the shapes up. {{ui:editor.tool.mirror}} ([[M]]) flips the selection across a plane.
- **Copy by dragging:** hold [[Alt]] before you start dragging, and you drag a copy while the original stays where it is.
- **Bundles:** {{ui:editor.tool.bundle}} ([[Ctrl]]+[[B]]) holds parts together without merging them, handy for multicolour prints.

One button also gives the work area a Tinkercad-style look: white ground, pale blue millimetre grid, black edge lines and light from above.

1. Open {{ui:editor.workspaceSettings}} with the cogwheel.
2. Go to {{ui:workspace.appearance}}.
3. Click {{ui:workspace.classicLook}}. Each value can still be changed afterwards.

## What the editor adds

- **Exact fillets and chamfers:** {{ui:editor.tool.fillet}} ([[B]]) rounds the edges you click and {{ui:editor.tool.chamfer}} ([[Shift+B]]) cuts them off at an angle. You can change or remove them again later.
- **Sketches:** at the top, switch from {{ui:editor.modeGeometry}} to {{ui:editor.modeSketch}}, choose {{ui:sketch.extrude}}, {{ui:sketch.revolve}} or {{ui:sketch.sweep}}, and draw the outline with lines, curves and ready-made shapes.
- **Threads:** the {{ui:shape.thread}} shape makes threaded rods, screws, nuts and tapped holes, from M2 to M12 and in inch sizes.
- **Hollowing:** {{ui:editor.tool.hollow}} turns a body into walls of one thickness, open on the sides you choose, for boxes, cups and cases.
- **Print check:** {{ui:editor.tool.printCheck}} finds walls too thin for the nozzle, floating parts, parts standing on too little, overhangs and open meshes.
- **STEP export:** the editor keeps exact CAD geometry, not only a mesh, so a STEP file carries real fillets and curved faces on into a full CAD program.
- **Ready-made parts:** the shape library also holds gears, springs, print-in-place hinges, and Gridfinity bins and baseplates.

The full list is in [Everything at a glance](/guide/features.html).

## Bringing your designs over

STL, OBJ and 3MF files come in through {{ui:editor.import}} ([[Ctrl]]+[[I]]) as mesh bodies that you can move, cut and build on.

To bring over the shapes themselves instead of a mesh, there is a free community tool: [Export to layerling](https://taylormadearmy.github.io/tinkercad-layerling-importer/) by taylormadearmy. It is a browser bookmark that converts a Tinkercad design into a layerling file (`.lyl`), and this editor opens such files. It is a third-party tool, not made or tested by 3DnaKlik.

1. Follow the tool's own instructions to save your design as a `.lyl` file.
2. In the editor, click {{ui:editor.import}} or press [[Ctrl]]+[[I]].
3. Click {{ui:import.openProject}} and choose the file. It opens as a new design.

Every format the editor reads is listed under [Importing](/guide/files-and-saving.html#importing) in the user guide.

## Getting your design printed

The editor's build plate starts at 325 × 320 mm, the size of the Bambu Lab H2C plate. When your part is ready:

1. Click {{ui:editor.tool.printCheck}} and fix anything it marks in orange.
2. Click {{ui:editor.export}} and choose STL or 3MF. A 3MF keeps the names and colours of the bodies.
3. Download the file for your own slicer, or press **Send to 3DnaKlik**. The 3DnaKlik instant quote opens with your model, and nothing is ordered until checkout.

More tips on wall thickness, overhangs and clearance are in [Preparing for 3D printing](/guide/printing.html).

## FAQ

### Is the editor really free?

Yes. It runs in your browser with no account and nothing to install, and every change is saved automatically in the browser. Back your designs up now and then with {{ui:dashboard.backupAll}} on the start page, or save them as files. Ordering a print from 3DnaKlik is entirely optional.

### Can I open my Tinkercad designs?

STL, OBJ and 3MF files come in as mesh bodies through {{ui:editor.import}}. For the shapes themselves, the third-party community tool Export to layerling converts a Tinkercad design into a `.lyl` file, which you open with {{ui:import.openProject}}. 3DnaKlik did not make this tool and has not tested it.

### Do I have to learn everything again?

No. Shapes, solids and holes, grouping, aligning and mirroring work almost the same, so you start with what you know. Fillets, sketches and threads wait until a part needs them, and the [user guide](/guide/getting-started.html) explains each step.

Tinkercad is a trademark of Autodesk, Inc. The 3DnaKlik 3D Editor is an independent project and is not affiliated with Autodesk.
