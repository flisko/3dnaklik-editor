---
slug: edit-stl-file-online-free
title: How to edit an STL file online for free
description: Edit an STL file online for free: open an STL, OBJ or 3MF in your browser, resize it, cut parts away, add holes and shapes, then export it for printing.
summary: Open a downloaded STL, resize it, cut it, add holes and new shapes, check it and export a print-ready STL or 3MF.
updated: 2026-12-10
time: 10 min
level: beginner
---

To edit an STL file online for free, open it in the free 3DnaKlik 3D Editor, which runs in your browser without an account or installation. Import the STL, OBJ or 3MF, then resize it, cut away what you do not need, add holes or new shapes, check it for printing and export a new STL or 3MF. The file stays on your computer while you work.

## Open the STL in the editor

An STL holds only a surface made of small triangles, without the shapes and sizes of the CAD file it came from. The editor still treats it as a body you can scale, cut and combine.

1. Open [the editor](/) and click {{ui:dashboard.createDesign}}.
2. Click {{ui:editor.import}} in the ribbon, or press [[Ctrl]]+[[I]].
3. Drop the STL, OBJ or 3MF file into the window, or click there to choose it.

You can also drop the file straight onto the 3D view. A coloured OBJ or 3MF comes in as one body per colour. A very fine mesh, such as a scan, makes the editor slow: right-click it and choose {{ui:simplify.title}} to keep fewer triangles.

## Resize it

- Drag a corner handle. Hold [[Shift]] while dragging to keep the proportions.
- Click a dimension number beside the part, type the size you want and press [[Enter]]. With [[Shift]]+[[Enter]] the other two sizes follow by the same factor.
- Right-click the part and choose {{ui:scalePercent.title}}: 120 % is a fifth larger, 50 % half the size.

STL files store no unit. If a model comes in tiny, it was probably drawn in inches: type its real width and press [[Shift]]+[[Enter]].

## Cut part away or add holes

Every shape in the editor is either a solid or a hole. A hole takes material away once it is grouped with a solid.

1. Click {{ui:editor.addShape}} and pick a {{ui:shape.cylinder}} for a round hole, or a {{ui:shape.box}} to remove a corner or side.
2. Press [[H]], or click {{ui:inspector.hole}} in its settings, to make it a hole.
3. Move and size it so it reaches about 1 mm past the faces it should cut through.
4. Select the hole and the model and click {{ui:editor.tool.group}} ([[Ctrl]]+[[G]]).

For a straight cut, select the model and click {{ui:editor.tool.split}} in the {{ui:editor.section.splitShape}} group. Place the plane, press {{ui:split.apply}}, then select the half you do not need and press [[Delete]].

The same window can make a part longer: choose {{ui:split.modeStretch}} at the top and type the extra length. Walls and floors grow, while holes and compartments keep their size. More in [Splitting](/guide/solids-and-holes.html#splitting).

## Combine it with new shapes

Add a shape, place it where it should join the model, select both and click {{ui:editor.tool.group}}. Solids that touch become one part. To change the group later, select it and press [[E]]; {{ui:group.done}} rebuilds it.

To keep parts separate, such as a logo in another colour, use {{ui:editor.tool.bundle}} ([[Ctrl]]+[[B]]) instead. Nothing is merged, and every part keeps its colour in a 3MF export.

## Optional: make the mesh an exact body

A part drawn in CAD, with flat faces and round bores, can become a real CAD body again. Select it and click {{ui:editor.tool.makeExact}} in the {{ui:editor.section.surface}} group, or in the right-click menu. The editor finds the planes, cylinders, cones, spheres and tori in the triangles, so a bore becomes one true cylinder.

After that, {{ui:editor.tool.fillet}} and {{ui:editor.tool.chamfer}} follow clean edges, and a STEP export carries the real faces. Figures and scans stay a mesh, and one undo step brings the original back. Details in [Making an imported mesh exact](/guide/files-and-saving.html#making-an-imported-mesh-exact).

## Fix it for printing

- {{ui:editor.tool.layFlat}}: click the face that should rest on the print bed.
- {{ui:editor.tool.dropToWorkplane}} ([[D]]) sets a floating part down on the workplane.
- {{ui:editor.tool.printCheck}}, in the {{ui:editor.group.combine}} group, looks for thin walls, floating parts, overhangs and open meshes, and shows you each place.
- A model saved as a hollow shell becomes solid when you click {{ui:inspector.separateParts}} and delete the inner shell.

More in [Checking the print](/guide/printing.html#checking-the-print).

## Export STL or 3MF

1. Click {{ui:editor.export}} or press [[Ctrl]]+[[E]].
2. Choose **STL** for a part in one colour, or **3MF** to keep separate parts with their names and colours.
3. Click **Export STL** (or **Export 3MF**) to save the file, or press **Send to 3DnaKlik**: the 3DnaKlik instant quote opens with your model and shows the price of the print. Nothing is ordered until checkout.

## FAQ

### Is my STL uploaded anywhere while I edit it?

No. The editor keeps your designs in your browser, on your computer, without an account. A file only leaves your computer when you press **Send to 3DnaKlik**. Clearing the browser's data removes the designs, so save important ones as files too.

### Why does a cut fail on my STL?

A mesh can only be cut when its surface is closed. The editor closes small openings by itself and says how many it closed. A large opening has to be repaired in the program the model came from or in a mesh repair tool; {{ui:editor.tool.printCheck}} shows which body is open.

### Can I turn an STL into a STEP file?

Yes, for technical parts. Import the STL, click {{ui:editor.tool.makeExact}} and export **STEP**. A mostly free-form mesh, such as a figure, cannot be written as exact geometry, so it is left out of the STEP file and the message after the export names it.
