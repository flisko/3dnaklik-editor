---
slug: svg-to-stl-online-free
title: SVG to STL online for free: turn a logo into a 3D model
description: Convert SVG to STL online for free: import a logo or lettering, set its size and height, keep the holes in letters and export STL or 3MF.
summary: Import an SVG logo or trace a PNG, give it height, add a plate or make a stencil, and export a print-ready STL or 3MF.
updated: 2026-12-11
time: 10 min
level: beginner
---

To convert an SVG to STL for free, import it into the free 3DnaKlik 3D Editor, which runs in your browser without an account. The closed outlines become a solid 4 mm high, and the middle of an O stays open. Set the width and height, add a base plate if you like, then export STL or 3MF. PNG and JPG pictures are traced the same way.

## What happens to an SVG when you import it?

- **Outlines become a sketch body.** Every filled or closed outline becomes the lines and curves of a sketch, 4 mm high and reading from above as in the drawing. {{ui:inspector.editSketch}} opens its points.
- **Holes stay holes.** An outline inside another is cut out, so the middles of O, A and B stay open. {{ui:prop.sketchSilhouette}} fills them.
- **Colours become parts.** A drawing in several flat colours comes in as one body per colour, each in its place, ready for a multicolour 3MF. Above 12 colours, as in a traced photo, it stays one body.
- **Size.** Each drawing unit is read as one millimetre. A drawing set up in millimetres, as Inkscape does by default, keeps its real size; a logo measured in pixels often comes in far too large.
- **Limits.** Up to 2 MB and 2,000 shapes per file. More than 10,000 lines and curves come in as a fixed mesh, without the fill settings.

Text that is still text, open lines and clip masks are not read: what a mask hides comes in whole. A stroke loses its width, so a closed stroke comes in as the filled area inside it.

## Prepare the SVG first

- **Convert text to paths:** Path > Object to Path in Inkscape, Type > Create Outlines in Illustrator.
- **Turn strokes into areas:** Path > Stroke to Path (Illustrator: Object > Path > Outline Stroke).
- **Close open paths** and join overlapping pieces with Path > Union.
- **Release clip masks** (Object > Clip > Release Clip) and delete what they hid.
- **Use flat fills,** one solid colour per part, and delete a background rectangle unless it should become a plate.

## How do you convert SVG to STL?

1. Open [the editor](/) and click {{ui:dashboard.createDesign}}.
2. Click {{ui:editor.import}} in the ribbon, or press [[Ctrl]]+[[I]].
3. Type the width the logo should have into {{ui:import.svgWidth}}, for example 80. Tick {{ui:import.svgSizeAsHeight}} to give its height instead.
4. Drop the SVG into the window, or click there to choose it. If shapes could not be built, the message says how many were left out.
5. In the properties, set the {{ui:prop.height}}, using the table below.

To resize it later, click the width number beside the part, type the new width and press [[Shift]]+[[Enter]]: depth and height follow, so set the height again. Every import option is in [Importing](/guide/files-and-saving.html#importing).

## How thick should a 3D printed logo, sign or stencil be?

For an FDM printer with a 0.4 mm nozzle and 0.2 mm layers:

| Part | Good value | Why |
| --- | --- | --- |
| Line or stroke width | at least 0.8 mm, better 1.2 mm | Two or three nozzle passes; thinner lines break or vanish |
| Gap between lines | at least 0.6 mm | A narrower gap fills up |
| Capital letters | at least 6 mm tall, 10 mm for thin fonts | Smaller letters lose their shape |
| Freestanding logo or sign | 3 to 5 mm thick | Stiff enough to hang or stand |
| Raised logo on a plate | plate 2 to 3 mm, logo 1 to 1.5 mm | Stands out clearly, room for a colour change |
| Engraved logo | 0.6 to 1 mm deep | Readable, plate stays strong |
| Stencil | 0.8 to 1.2 mm thick, bridges 1.5 mm | Lies flat under the brush |
| Cookie cutter | wall 1.2 mm, 15 mm high | Cuts cleanly, stays stiff |

Keep heights at whole multiples of your layer height, so the slicer does not round them away.

## Add a plate, or make a stencil or a cookie cutter

- **A tag in the logo's shape:** select the logo and click {{ui:nameTag.makeLayers}} at the top of its settings. The logo sits on top, the same outline a little wider in a second colour below, and a plate without holes at the bottom, as on a [name keychain](/tutorials/custom-name-keychain-3d-print.html), with a key ring hole if you want one.
- **A raised logo on a plate:** click {{ui:editor.addShape}} and place a {{ui:shape.roundedBox}} of about 100 × 60 × 3 mm. Select the logo, set its {{ui:prop.height}} to 1.2 mm, press [[C]] and click the top of the plate. For one colour, select both and click {{ui:editor.tool.group}}; for two, use {{ui:editor.tool.bundle}}, so each part keeps its colour in a 3MF.
- **An engraved logo:** make it a {{ui:inspector.hole}} 0.8 mm high and hold [[Shift]] while you set it down with [[C]]: its top ends flush with the plate.
- **Only the outline:** set {{ui:prop.sketchFill}} to {{ui:prop.sketchFill.outside}} with a {{ui:prop.sketchLineWidth}} of 1 to 2 mm, and a wall runs round the outline instead of a filled area.
- **A stencil:** place a {{ui:shape.box}} 1 mm high, move the logo over it, make the logo a {{ui:inspector.hole}} and set its {{ui:prop.positionZ}} to 0, so it reaches through. Select both, click {{ui:stencilBridges.title}} in the {{ui:editor.section.splitShape}} group, set {{ui:stencilBridges.width}} and {{ui:stencilBridges.count}}, then {{ui:stencilBridges.apply}}: bridges keep the middles of letters from falling out.
- **A cookie cutter:** select the logo, click {{ui:editor.tool.cookieCutter}} in the same group, then {{ui:cookieCutter.apply}}. You get a 1.2 mm wall 15 mm high with a cutting edge and a flat rim, mirrored so the logo comes out the right way round on the dough. [How to make a custom cookie cutter](/tutorials/custom-cookie-cutter-3d-print.html) covers its settings and printing.

## How do you make a 3D model from a picture?

The editor turns a PNG or JPG into a flat outline with height: a sign, a badge, a cookie cutter.

**Quick:** import the picture like an SVG. It is traced into a sketch body 50 mm wide, unless you type a width. Whatever is not background becomes the shape: the background is the part, dark or light, that covers more of the picture's edge, and transparent pixels never count. A few hundred pixels or more give a smooth edge.

**With control,** in sketch mode:

1. At the top, switch from {{ui:editor.modeGeometry}} to {{ui:editor.modeSketch}} and click {{ui:sketch.extrude}}.
2. Click {{ui:sketch.addImage}}, choose the picture and drag its corners to the size the part should have, or use {{ui:sketch.calibrateImage}} with a distance you know.
3. In the picture's settings, click {{ui:sketch.traceImage}}. The outline shows in red.
4. Under {{ui:sketch.tracePart}}, pick {{ui:sketch.traceDark}}, {{ui:sketch.traceLight}} or, for a photo of a thing on a plain background, {{ui:sketch.traceObject}}.
5. Adjust the settings below until the red outline matches.
6. Click {{ui:sketch.traceApply}}, then {{ui:sketch.finishSketch}}. The body stands 10 mm high; set its {{ui:prop.height}}.

The settings:

- **{{ui:sketch.traceThreshold}}** (2 to 98 %) sets where dark turns light; it starts where the picture splits.
- **{{ui:sketch.tracePoints}}:** fewer give smoother curves, more follow the picture closely.
- **{{ui:sketch.traceCorners}}** (10° to 180°, starting at 45°): a sharper turn becomes a corner.
- **{{ui:sketch.traceSpeck}}** sets, in mm, how small a speck is dropped; **{{ui:sketch.traceHoles}}** keeps the middle of an A.
- **{{ui:sketch.tracePickAreas}}** cuts out a window or an eye you click; {{ui:sketch.traceAreaTolerance}} (1 to 50 %, starting at 12 %) sets how alike its colours must be.
- **{{ui:sketch.traceLasso}}** catches a shape before a busy background: click roughly along its edge.

Clear contrast traces best. More in [A picture as template](/guide/sketches.html#a-picture-as-template). For a full 3D model from a photo, such as a figure or a pet, the [3DnaKlik AI studio](https://3dnaklik.si/en/blog/iz-fotografije-do-3d-tiska-ai-studio) does that.

## Common problems and fixes

| Problem | Cause | Fix |
| --- | --- | --- |
| Letters are missing | The text is still text | Convert it to paths |
| A ring comes in as a disc | A stroke's width is not kept | Stroke to Path, or {{ui:prop.sketchFill}}: {{ui:prop.sketchFill.center}} with the stroke's width |
| Shapes were left out | An outline crosses or touches itself | Union the pieces, close the outlines, save again |
| The size is far off | Units are read as millimetres | Type the width before importing |
| No {{ui:prop.sketchFill}} settings | It came in as a mesh | Path > Simplify, then import again |

## Export STL or 3MF

1. Click {{ui:editor.export}} or press [[Ctrl]]+[[E]].
2. Choose **STL** for one colour, or **3MF** to keep each colour as a part of its own.
3. Click **Export STL** (or **Export 3MF**), or press **Send to 3DnaKlik** to open the 3DnaKlik instant quote with your model. Nothing is ordered until checkout.

Which format suits which print: [STL vs 3MF vs STEP](/tutorials/stl-vs-3mf-vs-step.html).

## FAQ

### Is this SVG to STL converter really free?

Yes. The editor is free, needs no account and keeps your designs in your browser. A file only leaves your computer when you press **Send to 3DnaKlik**.

### Can I convert a DXF to STL as well?

Yes, with {{ui:editor.import}}. Every closed outline becomes a body 4 mm high, and every hole in it a hole of its own beside it, a round one as a cylinder. Holes cut through when you export; if you make the part thicker, raise its holes too. Inches are converted, a file without a unit is read as millimetres, and text, dimensions and hatches are left out.
