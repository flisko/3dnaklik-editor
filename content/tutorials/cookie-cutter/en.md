---
slug: custom-cookie-cutter-3d-print
title: How to make a custom cookie cutter for 3D printing
description: Make a custom cookie cutter for 3D printing from a shape, a name or a picture, with a sharp cutting edge and a rim. Free, in your browser, export STL.
summary: Turn a shape, a name or a picture into a cookie cutter with a sharp wall and a rim, then print it without supports.
updated: 2026-12-11
time: 15 min
level: beginner
---

To make a custom cookie cutter for 3D printing, place or draw the outline in the free 3DnaKlik 3D Editor, select it and click {{ui:editor.tool.cookieCutter}}. The tool builds a 1.2 mm wall that tapers to a sharp cutting edge, a flat rim to press on and walls round any holes in the shape, ready to print without supports. It runs in your browser, with no install and no account.

## How do you make a cookie cutter in the editor?

A star needs no drawing, so start with one:

1. Open [the editor](/) and click {{ui:dashboard.createDesign}}.
2. Click {{ui:editor.addShape}} and pick {{ui:shape.star}} under {{ui:library.section.decorative}}. Click on the workplane to place it.
3. Set {{ui:prop.starOuterSize}} to 70 mm, {{ui:prop.starInnerSize}} to 35 mm and {{ui:prop.starOuterFillet}} to about 2 mm, so the points are broad and round enough to let go of the dough.
4. Keep the star selected and standing on the workplane, then click {{ui:editor.tool.cookieCutter}} in the {{ui:editor.section.splitShape}} group of the ribbon. Or press [[Ctrl]]+[[K]] and type “cookie”.
5. Keep the defaults in the small window and click {{ui:cookieCutter.apply}}.

The star is replaced by a bundle called {{ui:cookieCutter.name}}. Its {{ui:cookieCutter.part.wall}} stands 15 mm high with a 0.4 mm cutting edge on top, its {{ui:cookieCutter.part.rim}} is 2 mm high and 4 mm wider than the wall, and small {{ui:cookieCutter.part.fillets}} join the two. It already stands on its rim, the way it prints. If the editor is new to you, [3D modeling for beginners](/tutorials/3d-modeling-for-beginners.html) covers the basics.

> **A quicker way for simple cutters:** for a cutter from a name, a simple shape or a picture in about a minute, the [3DnaKlik cookie cutter generator](https://3dnaklik.si/en/tools/cookie-cutter-generator) does it without any modelling. The editor is for shapes you design yourself, combine from several parts or want to adjust to the tenth of a millimetre.

## Good dimensions for a 3D printed cookie cutter

These values print reliably with a 0.4 mm nozzle and cut rolled dough 3 to 8 mm thick:

| Part | Editor default | Good range | Why |
| --- | --- | --- | --- |
| Wall | 1.2 mm | 1.2 to 1.6 mm | About three nozzle lines: stiff, yet thin enough to cut |
| Cutting edge | 0.4 mm | 0.4 to 1 mm | One nozzle line cuts cleanly; 1 mm is sturdier |
| Height | 15 mm | 12 to 20 mm | Clears the dough and keeps fingers out of it |
| Rim | 4 mm wide, 2 mm high | 3 to 6 mm wide | Holds the wall flat on the bed and spreads the press of your hand |
| Cookie size | – | 50 to 120 mm | Fits a hand and a baking tray |
| Smallest detail | – | 3 mm or more | Narrower points and gaps tear or keep dough stuck in them |

The defaults already sit in these ranges, so a first cutter needs no changes. Round sharp inside corners too, as dough sticks in them.

## Which outline can you turn into a cookie cutter?

Any closed shape standing on the workplane. A sketch, an imported SVG or picture and a flat text give their own exact curves; other shapes give the outline the workplane cuts through them, and overlapping parts become one outline.

### Christmas shapes and other shapes from the library

- **Star:** set {{ui:prop.starPoints}} to 6 and round the tips for a simple snowflake. The library has no snowflake with fine arms, which would not cut cleanly anyway.
- **Heart and moon:** {{ui:shape.heart}} and {{ui:shape.crescent}} work as they come.
- **Christmas tree:** add three {{ui:shape.polygon}} shapes, set {{ui:prop.sides}} to 3 and switch on {{ui:prop.polygonFlat}}, so each point faces away from you. Make them about 60, 45 and 30 mm wide, overlap them in a row with the largest at the front, and add a small {{ui:shape.box}} in front of it as the trunk. Select all four and click {{ui:editor.tool.cookieCutter}}.

### A name or letters

1. Add {{ui:shape.text}} from {{ui:library.section.lettering}} and type the word into {{ui:prop.text}}.
2. Pick a bold {{ui:prop.font}} such as Sans or Rounded and set {{ui:nameTag.letterSize}} to 30 mm or more, so each letter is a cookie you can lift.
3. Select the text and click {{ui:editor.tool.cookieCutter}}, then {{ui:cookieCutter.apply}}.

Each letter gets its own wall, the inside of an a or an e gets {{ui:cookieCutter.part.innerWalls}}, and {{ui:cookieCutter.part.bridges}} at the rim join them into one cutter. The outline is mirrored, so the word reads the right way round on the dough. The same text settings make a [custom name keychain](/tutorials/custom-name-keychain-3d-print.html).

### A name pressed into the cookie

To press letters into a heart instead of cutting them out, set the text to {{ui:inspector.hole}}, place it inside the heart, standing on the workplane, select both and click {{ui:editor.tool.group}}. Open the cookie cutter and set {{ui:cookieCutter.imprint}} to 3 mm. With the 15 mm wall and dough 5 mm thick, the letter walls press 2 mm deep. Use bold letters at least 15 mm tall.

### A drawing or a picture

To draw your own outline, switch to {{ui:editor.modeSketch}}, choose {{ui:sketch.extrude}}, draw a closed outline and click {{ui:sketch.finishSketch}}. For a picture, click {{ui:editor.import}}, type the cookie's width under {{ui:import.svgWidth}} and choose a PNG or JPG: it is traced into an outline as it comes in. A dark, filled-in shape on a light background works best, such as a child's drawing coloured in with a thick marker. For more control, trace it in sketch mode, as [A picture as template](/guide/sketches.html#a-picture-as-template) explains.

## What do the cookie cutter settings do?

The tool's window keeps your choices for the next cutter.

- **{{ui:cookieCutter.support}}:** {{ui:cookieCutter.support.bridges}}, the default, are bars 4 mm wide and 3 mm high, two for each inner wall. {{ui:cookieCutter.support.plate}} instead fills the whole outline on the side you press: steadier on the print bed, but the dough cannot be pushed out from behind. {{ui:cookieCutter.plate}}: 1 mm to start, 0.4 to 5 mm.
- **{{ui:cookieCutter.fillet}}:** 45° slopes at the foot of the walls, so thin parts do not break off: 1 mm by default, 0 to 3 mm.
- **{{ui:cookieCutter.imprint}}:** 0 cuts the inside out; up to 12 mm lower only presses it in. Lower inner walls get a flat top.
- **{{ui:cookieCutter.mirror}}:** on by default.

Wall thickness, height, rim and cutting edge are set afterwards, part by part. Double-click the cutter or click {{ui:group.edit}}, select the {{ui:cookieCutter.part.wall}} and change {{ui:prop.sketchLineWidth}} (the wall thickness), {{ui:prop.sketchCuttingEdge}} (0 for a flat top) or {{ui:prop.height}}. The rim's {{ui:prop.sketchLineWidth}} counts from the outline, so its 5.2 mm are the 1.2 mm wall plus 4 mm of rim. Click {{ui:group.done}} when you are finished. The [user guide](/guide/solids-and-holes.html#intersection) describes the tool in full.

## How to print a cookie cutter

1. Click {{ui:editor.export}} or press [[Ctrl]]+[[E]].
2. Choose **STL** and click **Export STL**, or press **Send to 3DnaKlik** to open the 3DnaKlik instant quote with your cutter. Nothing is ordered until you check out.
3. In the slicer, keep the cutter rim down, as the editor built it. It needs no supports, and the rim is usually wide enough to skip a brim.

PLA is the usual choice: stiff, easy to print and with a clean edge at 0.2 mm layers. If you would rather not design one at all, 3DnaKlik also sells [ready-made cookie cutters](https://3dnaklik.si/en/modelcki-za-piskote).

## Are 3D printed cookie cutters food safe?

Not without care. A printed part is built from layers, and dough settles in the fine grooves between them, which a brush cannot fully clean. Treat a printed cutter as one for occasional use:

- Wash it by hand in lukewarm soapy water right after baking and let it dry.
- Do not put it in the dishwasher: PLA softens from about 55 to 60 °C and the cutter warps.
- Use filament sold as certified for food contact. 3DnaKlik prints its cutters in PLA Pure, whose raw material is certified for food contact under EU regulation 10/2011; the certificate applies to the material, not to a printed part.

## FAQ

### Why is the outline of my cutter mirrored?

You print the cutter on its rim and turn it over to cut, so the dough shows the mirror image of the print. The editor mirrors the outline first, so a word or a logo comes out the right way round.

### Why does the cutter have a flat top instead of a cutting edge?

The message says so when an outline has steps too short for the edge's 45° chamfer. Smooth the outline and build again, or try another {{ui:prop.sketchCuttingEdge}} or {{ui:prop.sketchLineWidth}} on the wall under {{ui:inspector.properties}}.

### The editor says the outline has too many points. What now?

An outline of more than 6000 points is refused, as from a detailed mesh or a noisy picture. Trace the picture in sketch mode and lower {{ui:sketch.tracePoints}}, or start from a simpler shape.
