---
slug: custom-name-keychain-3d-print
title: How to make a custom name keychain for 3D printing
description: Make a custom name keychain for 3D printing: type a name, add a key ring hole, round the edges and export STL or 3MF, free in your browser.
summary: Type a name, add a key ring hole and round edges, then export a keychain ready to print in one colour or several.
updated: 2026-12-10
time: 10 min
level: beginner
---

To make a custom name keychain for 3D printing, place a {{ui:shape.nameTag}} in the free 3DnaKlik 3D Editor, type the name, switch on the key ring hole and round the letter edges. The tag builds the letters, a rim and a base plate as layers, ready for a print in one colour or several. The editor runs in your browser, with no install and no account.

## Good sizes for a name keychain

These starting values print reliably on an ordinary FDM printer with a 0.4 mm nozzle:

| Part | Starting value | Why |
| --- | --- | --- |
| Capital letters | 9 to 12 mm tall | Large enough for clear, sturdy strokes |
| Letter layer | 1.2 mm | Letters at least 1 mm high stand out clearly |
| Base plate | 3 mm thick | A thinner key ring tab can tear off |
| Key ring hole | 3 to 5 mm | 3 mm takes an ordinary split ring |
| Finished width | 40 to 60 mm | Comfortable on a bunch of keys |

A new name tag starts with 9 mm letters, two upper layers of 1.2 mm each and a 3 mm plate, so the defaults are already a good start.

## Make the name tag

1. Open [the editor](/) and click {{ui:dashboard.createDesign}}.
2. Click {{ui:editor.addShape}} and pick {{ui:shape.nameTag}} under {{ui:library.section.lettering}}.
3. Click on the workplane to place it. It says "Name" in white letters on a red rim and a dark plate.
4. In the {{ui:nameTag.title}} card at the top of the properties, type the name into {{ui:prop.text}}.
5. Pick a {{ui:prop.font}}: Sans and Rounded have sturdy strokes, while thin script letters are harder to print small.
6. Set {{ui:nameTag.letterSize}} to 10 mm, or type the {{ui:iconTag.iconWidth}} you want and let the letters follow.

The tag grows with the name, and every change shows at once. The line {{ui:iconTag.finishedSize}} further down the card gives the full size, key ring tab included.

Making keychains for a whole class or team? Type the names into {{ui:textLayers.names}}, one per line, and the editor makes one tag per name with the same layers, letter size and key ring hole.

## Add the key ring hole

1. Switch on {{ui:nameTag.keyring}}.
2. Set the {{ui:nameTag.keyringDiameter}}: keep 3 mm for an ordinary split ring, or use 4 to 5 mm for a thicker ring or a clip.
3. Choose the {{ui:nameTag.keyringSide}}, usually {{ui:nameTag.side.left}}.

The hole sits in a tab with a round end on the base plate, and the tab grows with the hole, so material always stays around it. It moves along when you change the name, the letter size or the font.

## Round the edges

1. Under {{ui:nameTag.letterEdge}}, choose {{ui:nameTag.edge.round}}.
2. Leave the {{ui:nameTag.letterEdgeSize}} at 0.4 mm, or make it smaller for a thin font.

The rim and the plate already follow the letters with round corners: in the {{ui:nameTag.layers}} rows, {{ui:nameTag.corners}} starts at {{ui:nameTag.corner.round}}. Rounded letter tops feel softer in the hand and do not catch in a pocket. Set the letter edge here rather than with the fillet tool, which would have to treat such fine text as a heavy mesh. More in [Layers and name tags](/guide/text.html#layers-and-name-tags).

### Optional: a phone number on the back

Switch the card from {{ui:tagBack.front}} to {{ui:tagBack.back}} and type a phone number or an e-mail address, so lost keys can find their way home. The letters are sunk into the underside and mirrored, so they read the right way round when you turn the tag over.

## Export and print

1. Click {{ui:editor.export}} or press [[Ctrl]]+[[E]].
2. Choose **3MF** for a print in several colours, or **STL** for one colour.
3. Click **Export 3MF** (or **Export STL**) to download the file, or press **Send to 3DnaKlik** to open the 3DnaKlik instant quote with your keychain. Nothing is ordered until you check out.

In a 3MF every layer stays a part of its own with its colour, so the slicer can give each one its own filament. In an STL the layers are joined into one solid. The tag prints flat, plate down, and needs no supports.

## FAQ

### What size should the key ring hole be?

The default of 3 mm takes an ordinary split key ring. Use 4 to 5 mm for a thicker ring, a small carabiner or a lanyard clip. The tab around the hole grows with it, and a 3 mm base plate keeps the tab from tearing off.

### Can I 3D print a name keychain in one colour?

Yes. Export it as STL and the layers become one solid, while the letters and the rim still stand out as raised steps, so the name stays easy to read. Many slicers can also pause at a chosen layer so you can swap the filament and print the letters in a second colour.

### Can I make a plain rectangular keychain instead?

Yes, from basic shapes: a {{ui:shape.roundedBox}} of about 50 × 20 × 3 mm, a {{ui:shape.text}} placed on its top face with a {{ui:prop.height}} of 1.2 mm, and a 4 mm {{ui:shape.cylinder}} set to {{ui:inspector.hole}} near one end. Give the hole a {{ui:prop.positionZ}} of 0 so it reaches through the plate, then select all three and click {{ui:editor.tool.group}}. {{ui:prop.cornerFillet}} on the rounded box rounds its corners.
