---
slug: custom-gridfinity-bins
title: "Gridfinity generator: custom bins and baseplates in your browser"
description: Use the free 3DnaKlik 3D Editor as a Gridfinity bin generator in your browser: custom bins and baseplates with dividers, labels and magnet holes.
summary: Bins, baseplates and trays from the built-in Gridfinity shape, with dividers, labels, magnet holes and a plate sized to your drawer.
updated: 2026-12-11
time: 8 min
level: beginner
---
The free 3DnaKlik 3D Editor works as a Gridfinity generator in your browser: open it, with no account needed, and add its built-in Gridfinity shape. Choose bin, baseplate or tray, type the size in 42 mm grid units, and add dividers, label shelves or magnet holes in the properties. Then export STL or 3MF and print without supports.

Gridfinity is the open storage system by Zack Freedman: bins on a 42 mm grid that stand in a baseplate and stack on one another. The editor follows the published Gridfinity specification, so its bins fit baseplates from other generators, and the other way round. It is based on the open-source editor layerling and is not part of the Gridfinity project.

## Bin, baseplate or tray

The shape offers three types under {{ui:prop.gridfinityType}}:

- **{{ui:gridfinity.bin}}:** a bin with a foot under every grid unit, up to 20 height units of 7 mm.
- **{{ui:gridfinity.baseplate}}:** the plate the bins stand in, 5 mm tall, with a socket for every grid unit.
- **{{ui:gridfinity.tray}}:** a flat-bottomed tray of any size in millimetres, without feet or stacking lip, for board game inserts.

## Making a bin

1. Click {{ui:editor.addShape}} in the ribbon.
2. Pick {{ui:shape.gridfinity}} under {{ui:library.section.systems}}, or type "Gridfinity" into the search field.
3. Click the workplane to set it down.
4. In the properties on the right, set {{ui:prop.gridfinityType}} to {{ui:gridfinity.bin}}.
5. Set {{ui:prop.gridfinityUnitsX}} and {{ui:prop.gridfinityUnitsZ}} in 42 mm grid units.
6. Set {{ui:prop.gridfinityUnitsY}} in 7 mm height units.

Sizes go up to 6 × 6 units (252 mm), and these settings shape the rest:

| Setting | What it does |
|---|---|
| {{ui:prop.gridfinityLip}} | Lets the next bin stack on top and adds 4.4 mm of height |
| {{ui:prop.gridfinityMagnets}} | A hole for a 6 × 2 mm magnet in each corner of every foot |
| {{ui:prop.gridfinityHalfGrid}} | Sizes in 21 mm cells, for bins of 1½ or 2½ units |
| {{ui:prop.gridfinityWallThickness}} | 0.95 mm to begin with, from 0.8 mm up; the outside stays the same |

## Dividers, labels and finger scoops

You divide a bin without drawing any walls:

- **Compartments:** under {{ui:inspector.gridfinityCompartments}}, set {{ui:prop.gridfinityCompartmentsX}} and {{ui:prop.gridfinityCompartmentsZ}}, up to 4 per grid unit each way and 40 in all, in a bin of at least 2 height units; {{ui:prop.gridfinityDividerHeight}} makes them lower. Drag the grip on top of a divider to move it.
- **Label shelves:** in a bin of 3 height units or more, switch on {{ui:prop.gridfinityLabelFront}} or a shelf on another wall; a bin with compartments takes one per compartment under {{ui:prop.gridfinityCompartmentLabel}}. Type up to 24 characters under {{ui:prop.text}}, and the letters stand 0.4 mm proud of the shelf. {{ui:prop.gridfinityLabelColor}} gives them their own colour in a 3MF export.
- **Finger scoops:** {{ui:prop.gridfinityScoopFront}} and its siblings curve the floor up into the wall, so small parts slide out of the corner.

## A baseplate that fits your drawer

1. Add another {{ui:shape.gridfinity}} shape.
2. Set {{ui:prop.gridfinityType}} to {{ui:gridfinity.baseplate}}.
3. Type the inside width of your drawer into {{ui:prop.gridfinityDrawerWidth}}.
4. Type its inside depth into {{ui:prop.gridfinityDrawerDepth}}.
5. Switch on {{ui:prop.gridfinityMagnets}} if your bins carry magnets.

The plate takes as many 42 mm units as fit and fills the rest with a solid border on both sides, 0.5 mm smaller so it drops in: a drawer 230 mm wide gives 5 units and 19.5 mm of padding. For an odd-shaped drawer, select a sketch of its inside with the baseplate and click {{ui:inspector.gridfinityOutlineFit}}.

A baseplate of up to 6 × 6 units (252 mm) fits the editor's default 325 × 320 mm build plate. For a bigger drawer, switch on {{ui:prop.gridfinityLargePlate}} before typing its size, choose your printer under {{ui:workspace.printer}} in {{ui:editor.workspaceSettings}}, and click {{ui:inspector.gridfinitySplit}}. The plate is cut into the fewest pieces that fit the bed, with keys to join them.

## Printing your bins

Print bins and baseplates without supports, standing on the bed as they are. Press the baseplate's magnets in all the same way up, so each attracts the magnet of the bin above.

1. Click {{ui:editor.tool.printCheck}} and fix anything it marks in orange.
2. Click {{ui:editor.export}} and choose STL or 3MF; take 3MF if the labels have a letter colour.
3. Download the file for your slicer, or press **Send to 3DnaKlik**. The 3DnaKlik instant quote opens with your model, and nothing is ordered until checkout.

Every setting is described in the [Gridfinity section](/guide/threads-and-mechanics.html#gridfinity) of the user guide.

## FAQ

### Do these bins fit baseplates from other Gridfinity generators?

Yes. The measures follow the published Gridfinity specification, so bins and baseplates from the editor mix with those from other generators. Dividers, label shelves and finger scoops are extras outside the specification, but they all sit inside the bin.

### How large can a Gridfinity bin be?

Up to 6 × 6 grid units (252 mm) and 20 height units of 7 mm. With your printer chosen in {{ui:editor.workspaceSettings}}, a bin can grow as far as its bed reaches. A baseplate goes up to 12 × 12 units with {{ui:prop.gridfinityLargePlate}}.

### Can a bin hold my tools in fitted pockets?

Yes. {{ui:shape.toolInsert}}, next to {{ui:shape.gridfinity}} in the shape library, cuts a pocket to each tool's outline from a photo of the tools on a sheet of paper or from an SVG. Set {{ui:toolInsert.base}} to {{ui:toolInsert.base.gridfinity}} and it becomes a bin without a stacking lip that stands in any baseplate.
