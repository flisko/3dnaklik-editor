---
slug: image-to-stl
title: Image to STL: convert a PNG or JPG into a 3D model for printing
description: Convert an image to STL for free: trace a PNG or JPG logo, drawing or silhouette into a 3D outline, set its size and height and export STL or 3MF.
summary: Trace a PNG or JPG logo, drawing or silhouette into an outline with height, clean it up in sketch mode and export STL or 3MF, or find the right tool for a lithophane or a 3D figure.
updated: 2026-12-11
time: 15 min
level: beginner
---

To convert an image to STL, import the PNG or JPG into the free 3DnaKlik 3D Editor, which runs in your browser without an account. It traces the shape that stands out from the background into an outline 4 mm high, at the width you type, keeps the holes in letters and exports STL or 3MF. For a lithophane or a 3D figure, see the table below.

## What do people mean by “image to STL”?

The same three words stand for three different jobs, and each needs its own tool. Pick the row that matches what you want to hold in your hand:

| You want | Typical pictures | Tool |
| --- | --- | --- |
| An outline with height: a flat part to stand, hang, wear or press | Logo, drawing, silhouette, sign, badge, stencil, cookie cutter | The 3DnaKlik 3D Editor, as on this page |
| A relief that shows the photo when light shines through it (a lithophane) | Portrait, pet, holiday photo | [3DnaKlik lithophane generator](https://3dnaklik.si/en/tools/lithophane-generator) |
| A full 3D object from a photo of that object | Figure, toy, vase, ornament | [3DnaKlik AI 3D generator](https://3dnaklik.si/en/tools/ai-3d-generator) |

The lithophane generator turns an uploaded photo into a printable relief that reveals the picture when it is lit from behind. You adjust the crop, brightness, contrast, inversion, thickness and border, and can add a printed stand.

The AI 3D generator takes a photo of an object, as a JPG, PNG or WebP file of up to 10 MB, and makes a printable 3D model of it in 1 to 3 minutes. It is free for 5 generations a day. 3DnaKlik prints the model for you; the file itself is not for download.

The rest of this page is about the first row: pictures that become a flat outline with height.

## How do you convert a PNG or JPG to STL?

The quickest way is the import, which traces the picture as it comes in:

1. Open [the editor](/) and click {{ui:dashboard.createDesign}}.
2. Click {{ui:editor.import}} in the ribbon, or press [[Ctrl]]+[[I]].
3. Type the width the shape should have under {{ui:import.svgWidth}}, for example 80. Tick {{ui:import.svgSizeAsHeight}} to give its height instead.
4. Drop the PNG or JPG into the window, or click there to choose it.
5. In the properties, set the {{ui:prop.height}}; the table further down has values for signs and badges.

The editor first shrinks the picture to at most 1,000 pixels on its longer side, then traces it in your browser. The background is whichever part, dark or light, covers more of the picture's edge; everything else becomes the shape, with dark and light split at 50 % lightness. On a PNG with a transparent background, every pixel that is not transparent is the shape, whatever its colour. Specks of a few pixels are left out. The width you type is the width of the traced shape, not of the picture with its margin. Left empty, the shape comes in 50 mm wide, or at its size on paper if the file carries a scan resolution such as 300 dpi.

The result is a sketch body 4 mm high that reads from above as the picture does. An outline inside another is cut out, so the middle of an O stays open. {{ui:inspector.editSketch}} opens its points, and {{ui:prop.sketchSilhouette}} fills the holes. An SVG that holds nothing but one PNG or JPG picture is traced the same way. Every import option is in [Importing](/guide/files-and-saving.html#importing).

## Which pictures trace well?

The tracer follows contrast, not meaning: it sees dark and light, or transparent and not. A dark, filled shape on a plain, light background traces cleanly; a photo of a face does not turn into a relief this way.

| Picture | What the import makes of it | Better |
| --- | --- | --- |
| Black logo or drawing on white | A clean outline | Import it as it is |
| White shape on black | The light part becomes the shape | Import it as it is |
| Coloured logo on a transparent PNG | Every visible pixel, whatever its colour | Import it as it is |
| Yellow or light grey on white | Nothing to trace: both are lighter than 50 % | Sketch mode, {{ui:sketch.traceObject}} |
| Photo of an object on a plain background | Only its dark parts | Sketch mode, {{ui:sketch.traceObject}} |
| Shape in front of a busy background | A tangle of outlines | Sketch mode, {{ui:sketch.traceLasso}} |
| Small or blurred picture | A rough, wobbly edge | A larger, sharper picture |

A few hundred pixels across give a smooth edge. More than 1,000 on the longer side add nothing, as the picture is shrunk to that first. If the shape fills a picture 1,000 pixels wide and comes in 50 mm wide, each pixel is 0.05 mm, so a line must be about 16 pixels wide to print 0.8 mm wide, two passes of a 0.4 mm nozzle.

Fill shapes in rather than drawing them with a thin line: a ring drawn with a fine pen traces as two outlines close together, a thin wall. Colour a child's drawing in with a thick marker, and photograph or scan it in even light, as a shadow across the paper is dark too. A scan at 300 dpi comes in at its size on paper.

## How do you trace a picture in sketch mode?

Sketch mode traces with curves and corners instead of the import's short straight pieces, shows the outline before you take it, and lets you choose what counts as the shape.

1. At the top, switch from {{ui:editor.modeGeometry}} to {{ui:editor.modeSketch}} and click {{ui:sketch.extrude}}.
2. Click {{ui:sketch.addImage}} or press [[Ctrl]]+[[I]], and choose the picture. Besides PNG and JPG, it takes WebP, GIF and BMP.
3. Give the picture the size the part should have: drag its corners, type its {{ui:sketch.imageWidth}}, or click {{ui:sketch.calibrateImage}}, click two points whose distance you know and type the real distance.
4. In the picture's settings, click {{ui:sketch.traceImage}}. The outline shows in red over the picture, square points for corners, round ones for smooth points.
5. Under {{ui:sketch.tracePart}}, check the choice: {{ui:sketch.traceDark}}, {{ui:sketch.traceLight}}, {{ui:sketch.traceObject}} or {{ui:sketch.traceLassoOnly}}.
6. Change the settings in the next table until the red line matches the picture.
7. Click {{ui:sketch.traceApply}}, then {{ui:sketch.finishSketch}}. The body stands 10 mm high; set its {{ui:prop.height}}.

The trace starts on the part that is not the background; a colourful picture on an even background starts as {{ui:sketch.traceObject}}, without holes. {{ui:sketch.traceApply}} lays the outlines exactly where the picture lies, at its size, turn and crop, so size the picture first. They become ordinary sketch points, already selected, and [[Ctrl]]+[[Z]] takes them back in one step. This trace too reads at most 1,000 pixels on the picture's longer side, and a crop is cut from those: if the shape is a small part of a large photo, crop the file before you add it.

## What do the trace settings do?

| Setting | Range and start | What it does |
| --- | --- | --- |
| {{ui:sketch.traceThreshold}} | 2 to 98 %, starts where the picture splits into dark and light | Where dark turns light; with {{ui:sketch.traceObject}}, how clearly a colour must stand out from the colour at the picture's edge |
| {{ui:sketch.tracePoints}} | From the fewest to the most the picture allows; starts close to the picture | Fewer points give smoother curves, more follow every bump |
| {{ui:sketch.traceCorners}} | 10° to 180°, starts at 45° | A sharper turn than this becomes a corner; at 180° there are none |
| {{ui:sketch.traceSpeck}} | 0 to a tenth of the picture's shorter side, in mm; starts at a few pixels | Drops dust, noise and stray dots |
| {{ui:sketch.traceHoles}} | On; off when the trace starts as {{ui:sketch.traceObject}} | Keeps the middle of an A or an O |
| {{ui:sketch.traceAreaTolerance}} | 1 to 50 %, starts at 12 % | How alike the colours of a picked area must be |

Under {{ui:sketch.tracePoints}}, a line counts the points and corners the outline has right now. Outlines that lie so close that loose curves would cross get more points on their own, and the card says so. The guide chapter [A picture as template](/guide/sketches.html#a-picture-as-template) describes every control.

## How do you clean up a traced picture?

Most of the cleaning happens before {{ui:sketch.traceApply}}, while the outline is still a preview:

- **Dust and JPG noise:** raise {{ui:sketch.traceSpeck}} until the dots go.
- **A window, an eye or a gap that should stay open:** click {{ui:sketch.tracePickAreas}}, then the area in the picture. The patch of like colour round the spot is outlined as a hole. An area that reaches the picture's edge is background and is not taken.
- **A hole you do not want:** holes and picked areas are listed under {{ui:sketch.traceList}}. Point at one to see it, ✕ takes it out, and with {{ui:sketch.traceCut}} off it becomes a construction line instead of a hole.
- **A shadow joined to the shape:** click {{ui:sketch.traceTrim}} and click corners round the shadow. A click on the first corner or [[Enter]] closes it, [[Esc]] discards it.
- **A shape in front of a busy background:** click {{ui:sketch.traceLasso}} and click roughly along the shape's edge; between two clicks the line finds the edge by itself. Each lasso is set to {{ui:sketch.traceRegionAdd}} or {{ui:sketch.traceTrim}}, and {{ui:sketch.traceLassoOnly}} under {{ui:sketch.tracePart}} makes the shape of the lasso alone.

After {{ui:sketch.traceApply}}, the outline is made of ordinary sketch points. Select three or more along a jagged stretch and click {{ui:sketch.curveThroughPoints}} to lay one smooth curve through them, or remove single points with {{ui:sketch.refine}}.

## How do you set the real size?

- **Before the import:** type the width under {{ui:import.svgWidth}}. Tick {{ui:import.svgSizeAsHeight}} when you know the height instead, and {{ui:import.svgSizeKeep}} to bring several pictures in at the same size; without that tick the number counts for one import only.
- **From a scan:** a PNG or JPG that carries a real scan resolution comes in at its size on paper when the field is empty. 72, 96 and other screen resolutions say nothing about size, so such a picture comes in 50 mm wide.
- **After the import:** click the width number beside the part, type the new width and press [[Shift]]+[[Enter]], or tick {{ui:inspector.keepProportions}} first. Depth and height follow, so set the height again.
- **In sketch mode:** size the picture before {{ui:sketch.traceApply}}, with {{ui:sketch.calibrateImage}} if you know a distance in it, such as a ruler you laid beside a sign before taking the photo.

## How thick should a sign or a badge be?

For an FDM printer with a 0.4 mm nozzle and 0.2 mm layers:

| Part | Height | Why |
| --- | --- | --- |
| Freestanding sign or logo | 3 to 5 mm | Stiff enough to stand or hang |
| Raised logo on a plate | Plate 2 to 3 mm, logo 1 to 1.5 mm | Stands out clearly, room for a colour change |
| Badge or key tag from {{ui:nameTag.makeLayers}} | 1.2 + 1.2 + 3 mm, 5.4 mm in all | The picture on top, a rim 1.5 mm wider all round, a plate 3 mm wider |
| Stencil | 0.8 to 1.2 mm | Lies flat under the brush |
| Cookie cutter | Wall 1.2 mm, 15 mm high | Cuts cleanly, stays stiff |
| Thinnest line in the picture | At least 0.8 mm wide | Two passes of the nozzle |

For a badge or a key tag, select the traced body and click {{ui:nameTag.makeLayers}} at the top of its settings: the picture stays on top, the same outline 1.5 mm wider in a second colour lies below it, and a 3 mm plate without holes at the bottom. {{ui:nameTag.keyring}} adds a hole for a key ring. You can also start from {{ui:shape.iconTag}} under {{ui:library.section.lettering}}: click {{ui:iconTag.browse}}, choose the PNG or JPG, pick the part under {{ui:iconTag.part}} and type the {{ui:iconTag.width}}, 36 mm to start. The [custom name keychain](/tutorials/custom-name-keychain-3d-print.html) tutorial covers the key ring and the colours, and [Icon tags](/guide/text.html#icon-tags) every setting.

## How do you keep the holes in letters?

The import keeps them on its own: an outline lying inside another is cut out, so the middles of A, B, O and R stay open. In sketch mode, leave {{ui:sketch.traceHoles}} switched on. On the finished body, {{ui:prop.sketchSilhouette}} fills them when you want a solid shape, for a backing plate say.

What the holes need next depends on the part:

- **A sign or a raised logo:** nothing; the hole simply goes through the letter. A plate under the logo and an engraved version work as for an SVG, as [SVG to STL](/tutorials/svg-to-stl-online-free.html#add-a-plate-or-make-a-stencil-or-a-cookie-cutter) describes.
- **A stencil:** the letters are cut out of a plate, so the middle of an O would fall out. {{ui:stencilBridges.title}} in the {{ui:editor.section.splitShape}} group adds bridges that hold it.
- **A cookie cutter:** select the traced body, click {{ui:editor.tool.cookieCutter}}, then {{ui:cookieCutter.apply}}. The middle of an O gets {{ui:cookieCutter.part.innerWalls}}. [How to make a custom cookie cutter](/tutorials/custom-cookie-cutter-3d-print.html) has the settings.
- **A badge from {{ui:nameTag.makeLayers}}:** the bottom plate has no holes, so the middles of the letters are closed underneath.

## How do you export the model as STL or 3MF?

1. Click {{ui:editor.export}} or press [[Ctrl]]+[[E]].
2. Choose **STL** for one colour, or **3MF** to keep each layer of a badge in its own colour.
3. Click **Export STL** (or **Export 3MF**), or press **Send to 3DnaKlik** to open the 3DnaKlik instant quote with your model. Nothing is ordered until checkout.

A sign or a badge prints flat on the plate, face up, and needs no supports. Which format suits which print: [STL vs 3MF vs STEP](/tutorials/stl-vs-3mf-vs-step.html).

## What if the trace goes wrong?

| Problem | Fix |
| --- | --- |
| The import finds nothing to trace | The shape is as light as its background, like yellow on white. Trace it in sketch mode with {{ui:sketch.traceObject}}, or darken it first |
| You get a plate with your picture cut out of it | The shape covers more of the picture's edge than the background does. Leave a margin round it, or pick the other {{ui:sketch.tracePart}} in sketch mode |
| Dust and dots came along | Raise {{ui:sketch.traceSpeck}} |
| The middles of letters are filled | Switch on {{ui:sketch.traceHoles}}, or switch off {{ui:prop.sketchSilhouette}} |
| Sharp corners come out round | Lower {{ui:sketch.traceCorners}} |
| Smooth curves get kinks | Raise {{ui:sketch.traceCorners}}, or lower {{ui:sketch.tracePoints}} |
| The edge is stepped and rough | Use a larger, sharper picture, up to 1,000 pixels on the longer side |
| A shadow is part of the shape | Click {{ui:sketch.traceTrim}} and click corners round it |
| A coloured logo came in as one body | A traced picture is always one body. Use {{ui:nameTag.makeLayers}}, or import the logo as an SVG with flat colours: up to 12 colours become a body each |
| Thin lines break or vanish | Make them at least 0.8 mm wide at the final size |

## FAQ

### Can I take a picture and 3D print it?

Yes, and the picture decides how. A logo, drawing or silhouette becomes an outline with height in this editor, ready to export as STL. A photo you want to see as a picture becomes a lithophane in the 3DnaKlik lithophane generator. An object you photographed becomes a 3D model in the 3DnaKlik AI 3D generator, which 3DnaKlik then prints for you. And a photo of tools laid on a sheet of paper becomes a tray with a pocket for each tool through {{ui:shape.toolInsert}}, described in [Tool insert](/guide/threads-and-mechanics.html#tool-insert).

### Is this image to STL converter free, and is my picture uploaded?

It is free and needs no account. The picture is traced in your browser, and the design is kept there, on your own computer. A file only leaves it when you press **Send to 3DnaKlik**.

### Can I turn text into an STL without a picture?

Yes, and you skip the tracing: the letters come straight from the font. Click {{ui:editor.addShape}}, pick {{ui:shape.text}} under {{ui:library.section.lettering}}, type the word into {{ui:prop.text}}, choose a {{ui:prop.font}} and set the {{ui:nameTag.letterSize}}, then export it as above. For a name on a key ring, follow the [custom name keychain](/tutorials/custom-name-keychain-3d-print.html) tutorial.

### Which picture formats work?

The import traces PNG and JPG files, and an SVG that holds nothing but one such picture. An SVG drawing with real outlines comes in as it is: see [SVG to STL online for free](/tutorials/svg-to-stl-online-free.html). In sketch mode, {{ui:sketch.addImage}} also takes WebP, GIF and BMP, so you can trace those there. Save anything else as PNG first.
