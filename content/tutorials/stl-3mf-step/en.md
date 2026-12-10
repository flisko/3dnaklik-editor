---
slug: stl-vs-3mf-vs-step
title: "STL vs 3MF vs STEP: the best file format for 3D printing"
description: STL vs 3MF vs STEP compared: what each file format stores, which one to use for 3D printing, which for CAD editing, and how to convert between them.
summary: What STL, 3MF and STEP store, when to use which, and how to convert between them for printing or further CAD work.
updated: 2026-12-10
time: 6 min
level: beginner
---

For 3D printing, use 3MF when you can: it keeps the unit, colours and separate parts. STL is the simple mesh every slicer reads, fine for one part in one colour. STEP holds exact CAD geometry: keep it for design work and convert it to STL or 3MF for printing. The free 3DnaKlik 3D Editor runs in your browser without an account and reads and writes all three.

## STL, 3MF and STEP compared

| Feature | STL | 3MF | STEP |
| --- | --- | --- | --- |
| Geometry | Triangle mesh | Triangle mesh | Exact surfaces and solids (B-rep) |
| Unit | Not stored | Stored in the file | Stored in the file |
| Colours | No | Yes, per part | Possible, per body |
| Separate named parts | No | Yes | Yes, also assemblies |
| Slicer settings and plates | No | Slicer projects can hold them | No |
| Best for | Any slicer, simple sharing | Printing, multicolour | Editing in CAD, machining |
| 3DnaKlik quote | Accepted | Accepted | Convert to STL or 3MF first |

## STL: the simple mesh

STL describes only the surface of a part, as a list of small triangles. It stores no unit, no colour and no names: a round hole becomes a ring of flat facets, and the program that opens the file assumes the numbers are millimetres. That simplicity is why almost every slicer and print service reads STL.

When the editor writes an STL, overlapping bodies are joined into one mesh in one colour. Use it for a single part, or when someone asks for STL.

## 3MF: the mesh with everything around it

3MF was designed for 3D printing. A 3MF file is a ZIP package that holds the meshes together with their unit, names, colours and materials, and slicers save whole projects in it, with several objects, plates and print settings.

The editor's 3MF export keeps every body as a part of its own with its name and colour, so a multicolour print arrives ready to map onto filaments. When you import a 3MF with several objects, each object comes in as a body of its own; slicer modifiers and support blockers are left out.

## STEP: exact geometry for CAD

STEP (`.step` or `.stp`) stores a part the way CAD programs build it: as exact faces, edges and solids, so a cylinder stays a true cylinder instead of a ring of facets. It is the format for editing a part further, for machining and for passing designs between CAD programs. A printer works from a mesh, so a STEP file is turned into triangles before it is printed.

The editor's STEP export keeps boxes, cylinders, spheres, cones, threads, fillets and chamfers as exact geometry. A STEP file with several solids is imported as one body each, with the names and colours the file gives them, and its assemblies become bundles.

## What the editor imports and exports

- **Import** with {{ui:editor.import}} ([[Ctrl]]+[[I]]): STL, OBJ, 3MF, STEP, SVG and DXF, plus PNG and JPG pictures, which are traced into outlines.
- **Export** with {{ui:editor.export}} ([[Ctrl]]+[[E]]): STL, 3MF and OBJ with colours, STEP, SVG and DXF for laser cutting, a PNG picture, and a 1:1 drawing as PDF or SVG.

OBJ is another mesh format with colours; for painted bodies 3MF is the better choice. More in [Exporting](/guide/files-and-saving.html#exporting).

## Which format to send for a print quote

The 3DnaKlik instant quote accepts STL and 3MF. In the editor's export window, choose one of them and press **Send to 3DnaKlik**: the quote opens with your model and shows the price of the print. Nothing is ordered until checkout.

Choose 3MF when the file holds several separate parts, because an STL joins overlapping bodies into one mesh. For a single part in one colour, either format will do.

## Converting between formats

- **STEP to STL or 3MF:** import the STEP file, then export STL or 3MF.
- **STL to 3MF:** import the STL and export 3MF; the new file names its unit.
- **STL to STEP:** import the STL, click {{ui:editor.tool.makeExact}}, then export STEP. This works for technical parts made of planes, cylinders, cones and spheres. Free-form meshes such as figures stay meshes and are left out of the STEP file.

## FAQ

### Is 3MF better than STL for 3D printing?

For most prints, yes. 3MF stores the unit and keeps separate parts with their names and colours, so nothing has to be guessed when the file is opened. STL is still the most widely supported format and is perfectly fine for a single part in one colour.

### Can I 3D print a STEP file?

Convert it first: a printer works from a triangle mesh, and the 3DnaKlik quote accepts STL and 3MF. Import the STEP file into the editor and export it as STL or 3MF. The exact shapes become a fine mesh that any slicer reads.

### Why does my STL come out the wrong size?

STL stores numbers without a unit, and programs usually read them as millimetres. A model drawn in inches therefore comes in 25.4 times too small. In the editor, click a dimension number, type the real size and press [[Shift]]+[[Enter]] so the other sizes follow, then export 3MF, which names its unit.
