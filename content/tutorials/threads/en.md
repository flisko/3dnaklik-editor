---
slug: 3d-print-threads
title: Threads for 3D printing: screws, nuts and threaded holes
description: Model 3D printable threads: add tapped holes, screws and nuts or holes for heat-set inserts, set the clearance for your printer and check the fit.
summary: Add a tapped hole, a matching screw and nut or a heat-set insert hole, then check the fit before you print.
updated: 2026-12-10
time: 20 min
level: intermediate
---

To 3D print threads, use the {{ui:shape.thread}} shape in the free 3DnaKlik 3D Editor: it builds threaded rods, screws, nuts and tapped holes in metric, UNC, UNF and pipe sizes, and nuts and tapped holes come with printing clearance already set. The editor runs in your browser without an account. This guide adds a threaded hole, a screw and nut and a heat-set insert hole, then checks the fit.

## Which thread part do you need?

All four thread parts are one shape: pick {{ui:shape.thread}} and set its {{ui:inspector.threadRole}}. The heat-set insert hole is a tool of its own.

| Part | Use it for |
| --- | --- |
| {{ui:thread.bore}} | An internal thread in a part |
| {{ui:thread.screw}} | A bolt with a head |
| {{ui:thread.rod}} | A stud or threaded neck, no head |
| {{ui:thread.nut}} | The matching nut |
| {{ui:threadInsert.title}} | A hole for a brass heat-set insert |

{{ui:prop.threadSize}} covers metric M2 to M24, UNC, UNF and G pipe threads.

## Add a threaded hole to a part

1. Click {{ui:editor.addShape}} and pick {{ui:shape.thread}} under {{ui:library.section.connections}}.
2. In its settings, set {{ui:inspector.threadRole}} to {{ui:thread.bore}}.
3. Choose the {{ui:prop.threadSize}}, for example M6.
4. Move the tapped hole into the part where the screw goes in.
5. Select the part and the tapped hole together.
6. Click {{ui:editor.tool.group}} or press [[Ctrl]]+[[G]].

Always use {{ui:thread.bore}} for a hole a bolt screws into: a {{ui:thread.rod}} or {{ui:thread.screw}} set as a hole has no play and comes out too tight. If you try, the editor offers {{ui:inspector.threadMakeTappedHole}}.

## Model a screw and a matching nut

1. Add a {{ui:shape.thread}} and set {{ui:inspector.threadRole}} to {{ui:thread.screw}}.
2. Pick the {{ui:inspector.threadHead}}, for example {{ui:thread.headHex}}, and the {{ui:prop.threadSize}}.
3. Leave the screw's {{ui:prop.clearance}} at 0.
4. Add another {{ui:shape.thread}} and set it to {{ui:thread.nut}} in the same size.
5. Keep the nut's {{ui:prop.clearance}} at the 0.4 mm it starts with.

{{ui:prop.clearance}} is extra room across the whole diameter, and the pair decides who gets it:

- **Printed screw and printed nut:** the screw stays at 0, the nut gets the room.
- **Real screw in a printed nut or tapped hole:** the printed side keeps 0.4 mm; try 0.3 mm if the screw wobbles.
- **Printed screw in a real nut:** the screw needs 0.3 to 0.4 mm itself.

{{ui:prop.axialClearance}} thins the nut's teeth instead, giving the flanks air without sideways wobble; keep it at least one layer height.

Below a pitch of about 1 mm the turns often fuse, so choose a coarser thread or the {{ui:thread.profileTrapezoidal}} profile. Print screws and nuts upright for clean flanks.

## Heat-set inserts instead of printed threads

A brass heat-set insert, pressed in with a soldering iron, gives a thread that does not wear out.

1. Select the part. It must be exactly one body.
2. Click {{ui:editor.addShape}} and, under {{ui:library.section.holes}}, click {{ui:threadInsert.title}}.
3. Choose the {{ui:threadInsert.size}}, from M2 to M8 or 1/4-20.
4. Click the spot on a flat face, or on the outside wall of a cylinder or tube.
5. Click {{ui:threadInsert.apply}}.

A green ring means enough wall and depth for the insert; red says what is missing. For posts in an enclosure, the {{ui:shape.screwBoss}} with {{ui:screwBoss.insert}} makes post and hole in one. Printed holes come out slightly small, so test one first.

## Check the clearance before printing

1. Open {{ui:editor.workspaceSettings}}, go to {{ui:workspace.workplane}} and click {{ui:workspace.fitTestMake}}.
2. Print the fit test and type the snuggest hole the pin still turns in under {{ui:workspace.printerPlay}}. New nuts and tapped holes then start from your printer's play.
3. Move the screw into the nut where it will sit, select both and click {{ui:editor.tool.clearance}}.
4. Fix any pair marked {{ui:clearance.kind.overlap}} or {{ui:clearance.kind.touching}}: those parts would print as one piece.
5. Move the screw back out beside the nut.

The other rows give the narrowest gap. On a V thread, expect only about half the {{ui:prop.clearance}} value, as the flanks open by less than the diameter. Before a large part, print a test pair 4 to 6 mm tall and keep the clearance that turns without wobble.

## Export and print

1. Click {{ui:editor.export}} or press [[Ctrl]]+[[E]].
2. Choose STL or 3MF.
3. Download the file for your slicer, or press **Send to 3DnaKlik**: the 3DnaKlik instant quote opens with your model. Nothing is ordered until checkout.

More in the guide: [Threads for 3D printing](/guide/threads-and-mechanics.html#threads-for-3d-printing).

## FAQ

### What clearance do 3D printed threads need?

Nuts and tapped holes start at 0.4 mm across the diameter; 0.3 mm is tight and 0.5 mm loose. Another good start is 0.2 to 0.3 mm in the diameter plus 0.2 mm along the axis. Printers differ, so print a short test pair first.

### Should I print the thread or use a heat-set insert?

Printed threads suit lids, knobs and parts you assemble now and then, best in coarser sizes. A heat-set insert gives a metal thread that does not wear out, so use it for small screws and parts you open often.

### Why did my printed screw snap?

A screw printed upright breaks along its layers under the first real load. Split it with {{ui:inspector.boltSplit}}, print the halves lying down and glue them, and it is many times stronger.
