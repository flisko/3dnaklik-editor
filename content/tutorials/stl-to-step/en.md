---
slug: stl-to-step
title: "STL to STEP: convert a mesh into an editable CAD file"
description: Convert STL to STEP free in your browser: turn the triangles into real flat and round CAD faces, export STEP, and convert STL to 3MF or STEP to STL.
summary: Turn an STL into a STEP file with real planes and cylinders, see what stays a mesh, and convert STL to 3MF or STEP to STL for printing.
updated: 2026-12-11
time: 10 min
level: intermediate
---

To convert STL to STEP, import the STL into the free 3DnaKlik 3D Editor, select it, click {{ui:editor.tool.makeExact}} and export STEP. The editor runs in your browser without an account. {{ui:editor.tool.makeExact}} finds the planes, cylinders, cones, spheres and tori in the triangles, so the STEP file opens in CAD with real faces. Figures and scans have no such faces and stay meshes.

## Which conversions can the editor do?

Every conversion starts with {{ui:editor.import}} ([[Ctrl]]+[[I]]) and ends with {{ui:editor.export}} ([[Ctrl]]+[[E]]). What happens in between decides what the new file holds.

| Conversion | Steps | What you get | Limits |
| --- | --- | --- | --- |
| STL to STEP | Import, {{ui:editor.tool.makeExact}}, export STEP | Real planes, cylinders, cones, spheres and tori; the rest as small flat facets | Up to 400,000 triangles; mostly free-form meshes stay out |
| STL to 3MF | Import, export 3MF | The same triangles, with unit, names and colours in the file | An STL has no unit: check the size first |
| STEP to STL | Import STEP, export STL | A fine triangle mesh that any slicer reads | How fine is fixed when the STEP file is read |
| STEP to 3MF | Import STEP, export 3MF | Each solid a part of its own, with name and colour | A file of more than 400 parts comes in as one body |
| OBJ or 3MF to STEP | As STL to STEP | As STL to STEP | One body at a time |

What each format stores, and which one to send to a printer, is compared in [STL vs 3MF vs STEP](/tutorials/stl-vs-3mf-vs-step.html). This page is about the conversion itself.

## Why can't an STL just be saved as STEP?

An STL holds nothing but triangles: no faces, no edges, no unit. A 10 mm bore is a ring of narrow flat strips, and a flat side is a few dozen triangles that happen to lie in one plane. A STEP file written straight from those triangles has one flat face per triangle. It opens in a CAD program, but it is still the mesh: you cannot pick the bore as a cylinder, measure its diameter, round its rim or move the side as one face, and a part of 50,000 triangles arrives as 50,000 faces.

A STEP file is only worth having when its faces are real. That takes a step in between that recognises what the triangles were made from, and in the editor that step is {{ui:editor.tool.makeExact}}. For a part drawn in CAD, such as a bracket, a housing or an adapter, it brings back most of the original faces. A figure, a sculpt or a 3D scan has nothing to recognise, and for those STL or 3MF stays the right format.

## How do you convert STL to STEP in the editor?

1. Open [the editor](/) and click {{ui:dashboard.createDesign}}.
2. Click {{ui:editor.import}} or press [[Ctrl]]+[[I]], and drop the STL into the window. OBJ and 3MF work the same way.
3. Check the size. An STL stores no unit, and the editor reads its numbers as millimetres. A part that comes in 25.4 times too small was drawn in inches: click its width, type the real width and press [[Shift]]+[[Enter]] so the other two sizes follow.
4. Select the part and click {{ui:editor.tool.makeExact}} in the {{ui:editor.section.surface}} group, or choose it in the right-click menu.
5. Watch the status line: it says how many triangles it is looking through, then what it found, for example "Made exact: planes: 9, cylinders: 4".
6. Click {{ui:editor.export}} or press [[Ctrl]]+[[E]], choose **STEP** and click **Export STEP**.

{{ui:editor.tool.makeExact}} works on one body at a time: an imported mesh, or what a split or a simplify left of one. Shapes from the editor and STEP imports are exact already. One undo step brings the mesh back.

After you import a single mesh of 10,000 to 400,000 triangles, the editor looks through it in the background for up to 5 seconds. If it is made mostly of simple faces such as planes and cylinders, a message offers {{ui:editor.tool.makeExact}} with a button. That offer keeps the mesh when the exact body would not be lighter; the right-click menu converts it anyway. Resizing, cutting and adding to an STL are covered in [How to edit an STL file](/tutorials/edit-stl-file-online-free.html).

## What happens to flat and curved faces?

{{ui:editor.tool.makeExact}} sorts the triangles into areas that each fit one surface, and builds an exact CAD body from those surfaces:

| In the mesh | In the exact body |
| --- | --- |
| Flat sides, floors and pockets | One plane face each, however many triangles it had |
| Bores, pins and edges rounded along a straight line | Cylinders |
| Countersinks, tapers and chamfered bores | Cones |
| Balls and domes | Spheres |
| Fillets round a circular edge, O-ring grooves | Tori |
| Free-form areas | Small flat facets, as before |

The edges between the faces become straight lines and circular arcs, or a spline where two curved faces meet in a curve of their own. The result is only taken when it closes into a valid solid with the volume of the mesh, and the message says what share of the surface stayed as facets.

A mesh stays a mesh in two cases:

- **Mostly free-form:** more than half of its surface fits no plane, cylinder, cone, sphere or torus. The message says how many percent did fit.
- **Gaps or crossed walls:** the faces cannot close into a solid. Repair the mesh, for example in your slicer, and try again.

Once the body is exact, {{ui:editor.tool.fillet}} and {{ui:editor.tool.chamfer}} follow one clean edge, and {{ui:editor.tool.deleteFace}} removes a whole fillet or the wall of a hole, so you can tidy the part before it goes to STEP. More in [Making an imported mesh exact](/guide/files-and-saving.html#making-an-imported-mesh-exact).

## What if the STL has more than 400,000 triangles?

{{ui:editor.tool.makeExact}} takes meshes of up to 400,000 triangles. A finer one is refused with a message that gives its triangle count, and importing a mesh of 400,000 triangles or more makes the editor warn once that it is large. Reduce it first:

1. Select the part and click {{ui:simplify.title}} in the {{ui:editor.section.surface}} group or the right-click menu.
2. The window shows the mesh beside the result and starts at half its triangles. Type a percentage or a number of triangles below 400,000.
3. Leave {{ui:simplify.keepEdges}} switched on, as it is to begin with. Sharp edges and the rims of holes then stay exactly where they are, while flat faces lose most of their triangles.
4. Click {{ui:simplify.apply}}, then {{ui:editor.tool.makeExact}}.

If the simplifier stops above your number, a body of flat faces and sharp edges cannot lose more while it keeps them. With {{ui:simplify.keepEdges}} switched off it goes lower, but it may round off the edges that {{ui:editor.tool.makeExact}} needs.

Below the limit, take the mesh as it came: it gives the cleanest result. The search and rebuild get 90 seconds; a mesh that needs longer stays as it is, and the message suggests exporting the part again with fewer triangles or simplifying it. If you have the original CAD file, exporting STEP from there is better still. More in [Simplifying an imported mesh](/guide/files-and-saving.html#simplifying-an-imported-mesh).

## What goes into the STEP file, and what stays out?

STEP carries only exact CAD bodies, so the export decides body by body:

| Body | In the STEP file |
| --- | --- |
| Most shapes from the editor: boxes, cylinders, spheres, cones, threads, springs, gears and text | Exact geometry |
| Bodies with rounded or chamfered edges ({{ui:editor.tool.fillet}}, {{ui:editor.tool.chamfer}}) | Exact geometry |
| Bodies imported from a STEP file | Their exact geometry from the file |
| A mesh made exact with {{ui:editor.tool.makeExact}} | Its planes, cylinders, cones, spheres and tori, the rest as flat facets |
| An STL, OBJ or 3MF not made exact | Made exact during the export if it has at most 200,000 triangles and time is left, otherwise left out |
| A body with a surface texture | Treated as a mesh: made exact if it can be, otherwise left out |
| A mostly free-form mesh, such as a figure or a scan | Left out |
| A plate with a pattern ({{ui:shape.patties}}) | Left out: it has no exact form |

The export makes meshes exact on its own, but with less room than the tool: at most 200,000 triangles and 20 seconds per mesh, and 60 seconds for all meshes of one export. Click {{ui:editor.tool.makeExact}} first and you see the result before the STEP export writes it out.

After the export, the message names up to three bodies that were left out, with the reason, and counts the rest; if nothing can be written, it suggests STL. The file is in millimetres with Z pointing up, and every body keeps its name and colour. A group goes in as one body where its parts meet; with {{ui:inspector.multicolor}} on, each part stays a body of its own. The first STEP export of a session loads the CAD kernel, about 22 MB, once. More in [Exporting](/guide/files-and-saving.html#exporting).

## How do you convert STL to 3MF?

1. Import the STL as above and check its size.
2. Click {{ui:editor.export}}, choose **3MF** and click **Export 3MF**.

The triangles stay exactly as they were: 3MF does not make a coarse mesh smoother. What the conversion adds is everything an STL leaves out. The editor's 3MF names its unit, millimetres, so the slicer does not have to guess. Every body is an object of its own with its name and colour, and overlapping bodies are only joined when they share a colour. A small picture of the design goes along as the file's preview.

That makes 3MF the way to combine several STL files: import them all, arrange them and export one 3MF in which each stays a part you can give its own filament. Parts of one model that were exported as separate files, such as a figure in pieces, fit together again if you switch on {{ui:import.keepMeshPosition}} in the import window before you import them.

A 3MF from the editor holds the model and its picture, no print settings. If the design uses more than one plate ({{ui:editor.tool.buildPlates}}), the export window asks under {{ui:export.plates}} what to export: a slicer opens a file as one plate, so {{ui:export.platesEach}} writes one file per plate.

## How do you convert STEP to STL for printing?

1. Click {{ui:editor.import}} and drop the STEP file, `.step` or `.stp`.
2. Click {{ui:editor.export}} and choose **STL** for one part, or **3MF** to keep the parts apart.
3. Click **Export STL** to save the file, or press **Send to 3DnaKlik** for the price of a print.

The CAD kernel reads the STEP file and turns its faces into triangles straight away. A single part gets a fine mesh: the triangles stay within 0.001 mm of the true surface for every 10 mm of the part's diagonal, so within 0.01 mm on a part 100 mm across, and on curves each facet turns by at most 0.1 rad (about 6°) from the next. The parts of an assembly get the kernel's standard setting. There is no setting to change this; the STL is written from these triangles as a binary file with its numbers in millimetres.

The exact geometry stays with the body. Cut holes in it, round its edges or move it, and a later STEP export still writes real faces, while STL and 3MF get triangles.

A STEP file with several solids, such as an assembly from another CAD program, comes in as one body per part with its name and colour, and its assemblies become bundles. Up to 400 parts are read this way; a file with more comes in as one body. An STL joins overlapping bodies into one mesh, while a 3MF keeps them apart.

## FAQ

### Is the STL to STEP conversion free, and is my file uploaded?

The editor is free and needs no account. Import, {{ui:editor.tool.makeExact}} and the STEP export all run in your browser, and the file stays on your computer. It only leaves it when you press **Send to 3DnaKlik** for a print quote.

### Why does my STEP file still contain small triangles?

Those are areas that fit no plane, cylinder, cone, sphere or torus, such as a free-form handle or the curved walls of raised lettering. {{ui:editor.tool.makeExact}} keeps them as small flat facets, and its message says what share of the surface they make up. If the part has an original CAD file, export STEP from that; otherwise redraw those areas.

### Can I convert OBJ or 3MF to STEP as well?

Yes, the same way as an STL. A coloured OBJ or 3MF comes in as one body per colour, and {{ui:editor.tool.makeExact}} takes one body at a time, so select them one after the other. A body you leave as a mesh is made exact by the STEP export itself, up to 200,000 triangles.

### How do I make an STL file in the first place?

Draw the part in the editor, or import a STEP, OBJ or 3MF file, then click {{ui:editor.export}}, choose **STL** and click **Export STL**. Overlapping bodies are joined into one mesh. The beginners' tutorial shows how to [build your first part](/tutorials/3d-modeling-for-beginners.html).
