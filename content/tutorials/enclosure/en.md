---
slug: raspberry-pi-case-3d-print
title: Raspberry Pi case for 3D printing: design an enclosure that fits
description: Design a 3D printable Raspberry Pi case or electronics enclosure around a true-to-size board: standoffs, port cut-outs, vents and a snap-on lid.
summary: A Raspberry Pi 5 case with insert standoffs, openings cut by the board itself, a honeycomb vent and a lid that clicks shut.
updated: 2026-12-11
time: 30 min
level: intermediate
---

To 3D print a Raspberry Pi case that fits, design it around a true-to-size model of the board. The free 3DnaKlik 3D Editor has 27 boards built in, from the Raspberry Pi 5 to Pico, ESP32 and Arduino boards, each with its mounting holes and sockets. Put a box around the board, add screw posts, let the board cut its port openings and close the box with a lid.

## When does a ready-made case not fit?

A downloaded case fits the board its designer had, set up the way they used it. Add a HAT on the GPIO header, a camera ribbon or a fan, or mount the board on a different wall, and the case stops fitting. An opening ends up in the wrong place, the lid will not close, or the posts miss the holes. Measuring a board with calipers and drawing every socket by hand is slow, and it is easy to get wrong.

The editor works the other way round. Its {{ui:shape.sbcBoard}} is a board true to size, with its mounting holes and every socket in its real place. You build the box around it, and a copy of the board cuts the openings, so they line up with the sockets by construction. Choose another board or change a setting, and the openings follow.

This tutorial builds one complete case for a Raspberry Pi 5. Every measurement is given, so you can follow along exactly:

1. the board, and a box with about 1.2 mm of room around it
2. four posts with heat-set inserts under the mounting holes
3. the port openings, cut by a copy of the board
4. a lid that clicks shut, with a honeycomb vent
5. a clearance check and the export

The same steps work for the other boards. Only the numbers change.

## Which boards does the editor know?

Click {{ui:editor.addShape}} and pick {{ui:shape.sbcBoard}} under {{ui:library.section.systems}}. It starts as a Raspberry Pi 5; choose another board under {{ui:sbcBoard.board}}. The outlines and holes come from the makers' drawings and 3D models. Where no drawing gives a height, it is estimated, and the [guide's section on boards](/guide/threads-and-mechanics.html#sbc-boards) says which ones.

| Board | Size | Mounting holes |
| --- | --- | --- |
| Raspberry Pi 5, 4 Model B, 3 Model B+ | 85 × 56 mm | 4 × Ø2.7 mm (3 B+: 2.75), 58 × 49 mm apart |
| Raspberry Pi Zero 2 W | 65 × 30 mm | 4 × Ø2.7 mm, 58 × 23 mm apart |
| BIGTREETECH Pi V1.2 | 85 × 56 mm | 4 × Ø2.5 mm |
| NanoPi NEO3 Plus | 49.6 × 48.0 mm | 4 × Ø3.0 mm, 42 × 42 mm apart |
| Waveshare ESP32-P4-NANO | 50 × 50 mm | 4 × Ø2.7 mm, 45.1 × 45.1 mm apart |
| Raspberry Pi Pico, Pico W, Pico 2, Pico 2 W | 51 × 21 mm | 4 × Ø2.1 mm, 47 × 11.4 mm apart |
| Arduino UNO R3 | 68.58 × 53.34 mm | 4 × Ø3.2 mm, not in a rectangle |
| Arduino MEGA 2560 Rev3 | 101.6 × 53.34 mm | 6 × Ø3.2 mm |
| Arduino Nano | 43.18 × 17.78 mm | 4 × Ø1.65 mm, 40.64 × 15.24 mm apart |
| Adafruit ESP32-S3 Feather | 50.8 × 22.86 mm | 2 × Ø2.5 mm and 2 × Ø2.2 mm |
| ESP32 DevKit V1 (30 pins) | 51.8 × 28.2 mm | 4 × Ø2.8 mm, 47.4 × 23.8 mm apart |
| nulllab ESP32-S3-CAM | 38.4 × 30.4 mm | 4 × Ø3.2 mm, 32 × 24 mm apart |
| ESP32-2432S028R (CYD), two versions | 86 × 50 mm | 4 × Ø3.2 mm, 78 × 42 mm apart |
| XIAO ESP32-C6, ESP32-C3 and ESP32-C6 Super Mini, Waveshare ESP32-S3-Zero, Arduino Pro Mini, LOLIN D1 mini, ESP32-DevKitC V4, ESP32-CAM on ESP32-CAM-MB | 21 to 48 mm long | none |

Each board shows its sockets, pin headers and larger chips as coloured blocks. On the Raspberry Pi 5 the front edge, with USB-C and the two micro-HDMI sockets, faces you. The network jack and the USB-A sockets are on the right, and the microSD slot is under the left edge.

## How big should the box be?

The sockets stick out past the board's edges. On the Pi 5 the micro-HDMI sockets stick out 1.4 mm at the front, the network jack 3.1 mm on the right and the power button 0.5 mm on the left. With these parts the board takes up about 88.7 × 57.4 mm. The tallest parts are the USB-A sockets, 16.2 mm above the board, and the microSD slot hangs 1.42 mm below it.

A box 95 mm wide, 64 mm long and 34 mm high, with 2 mm walls, leaves about 1.2 mm free on the left and right and 1.3 mm at the front and back. That is enough room to lower the board in from the top, but not enough for it to slide about. For another board, make the inside about 2.5 mm larger than the board and its sockets in each direction, then add two walls.

1. Open [the editor](/) and click {{ui:dashboard.createDesign}}.
2. Click {{ui:editor.addShape}}, pick {{ui:shape.sbcBoard}} under {{ui:library.section.systems}} and set it down. In the {{ui:inspector.position}} card of the properties, type {{ui:prop.positionX}} 0 and {{ui:prop.positionY}} 0.
3. Add a {{ui:shape.box}} and type {{ui:prop.width}} 95, {{ui:prop.length}} 64 and {{ui:prop.height}} 34, then X 0 and Y 0. The box now stands around the board.
4. With the box selected, click {{ui:editor.tool.hollow}} in the {{ui:editor.section.edgesWalls}} group. Set {{ui:shell.wall}} to 2, leave only {{ui:shell.side.top}} open under {{ui:shell.openings}} and click {{ui:shell.apply}}.

X and Y are the middle of a body, so typing 0 for both puts the board in the middle of the box. More in [Typing a position](/guide/select-and-arrange.html#typing-a-position) and [Hollowing bodies](/guide/edges-and-hollowing.html#hollowing-bodies).

## How do you add standoffs at the board's mounting holes?

The Pi 5's mounting holes are 2.7 mm across, for M2.5 screws. Each sits 3.5 mm in from the left and front edges. They are 58 mm apart from left to right and 49 mm apart from front to back. A {{ui:shape.screwBoss}} with a heat-set insert gives each screw a metal thread that lasts through many openings. You press the insert in with a soldering iron after printing.

1. Click {{ui:editor.addShape}} and pick {{ui:shape.screwBoss}} under {{ui:library.section.enclosure}}. It arrives as an 8 × 8 × 10 mm post for an M3 insert.
2. Under {{ui:prop.screwBossFastener}} keep {{ui:screwBoss.insert}} and set {{ui:prop.screwBossSize}} to M2.5. The hole becomes 3.6 mm across and 6.7 mm deep, and the post 7 mm across.
3. In the {{ui:inspector.position}} card type X -40.3 and Y -23.8. With the board at X 0, Y 0, that is where its front left hole is. The post is 10 mm high, so 8 mm of it stands above the 2 mm floor.
4. Click {{ui:editor.tool.array}} and choose {{ui:array.mode.grid}}. Set {{ui:array.columns}} to 2 and {{ui:array.spacingX}} to 58, then {{ui:array.rows}} to 2 and {{ui:array.spacingY}} to 49. Click {{ui:array.apply}}.
5. Select the hollowed box and the four posts with [[Shift]]+click and click {{ui:editor.tool.group}}.
6. Select the board and type {{ui:prop.positionZ}} 8.58. Its lowest part is the microSD slot, 1.42 mm under the board, so the board itself now rests on the posts at 10 mm.

| Insert | Hole | Hole depth | Post |
| --- | --- | --- | --- |
| M2 | 3.2 mm | 5 mm | 6 mm |
| M2.5 | 3.6 mm | 6.7 mm | 7 mm |
| M3 | 4.0 mm | 6.7 mm | 8 mm |
| M4 | 5.6 mm | 9.1 mm | 10 mm |
| M5 | 6.4 mm | 10.5 mm | 12 mm |

Each hole is 1 mm deeper than its insert, so the plastic the insert pushes aside has somewhere to go. Printed holes come out a little smaller than drawn, so print one post first and adjust {{ui:prop.screwBossHole}} by a tenth or two. For screws driven straight into plastic, pick {{ui:screwBoss.selfTapping}} (ST2.2 to ST4.2). For a tall post, {{ui:prop.screwBossGussets}} adds two to six ribs down to the floor. More in [Screw boss](/guide/threads-and-mechanics.html#screw-boss).

## How do the port openings line up with the sockets?

You don't need to draw the openings one by one: let a copy of the board cut them. Each socket at the board's edge then cuts its own outline through the wall, exactly where it sits. USB-C gets its round ends, and the micro-HDMI sockets get their cut lower corners.

1. Select the board and press [[Ctrl]]+[[D]]. The copy lies on top of the original; if it has moved, type the board's X, Y and Z into it.
2. On the copy, set {{ui:sbcBoard.clearance}} to 0.3. Each socket at the edge grows by that much on every side except the bottom. For a printed case, use 0.2 to 0.5 mm.
3. Set {{ui:sbcBoard.reach}} to 5. The sockets stick out only 1 to 3 mm from the board, which is less than the gap plus the wall. With a reach of 5, each one extends 5 mm further out on its side and cuts right through. The field goes up to 10 mm.
4. Set {{ui:sbcBoard.buttonReach}} to 5 too. The Pi 5's power button is pressed from the side, so it gets a small opening in the left wall.
5. Switch the copy to {{ui:inspector.hole}} in the properties, [[Shift]]+click the case and click {{ui:editor.tool.group}}.

The case now has openings for the USB-C power socket, both micro-HDMI sockets, the two USB-A stacks and the network jack, plus a slot for the microSD card. The original board stays a solid, true-size part for the check at the end.

Add-ons and cables have their own settings. {{ui:sbcBoard.ribbonSide}} cuts a way out for the camera, display and PCIe ribbon cables through the nearer wall. {{ui:sbcBoard.ribbonUp}} and {{ui:sbcBoard.gpioUp}} instead make those connectors and the GPIO header reach up, to cut a way through a lid above them for jumper wires or a HAT; {{ui:sbcBoard.upReach}} sets how far, at least 20 mm. A HAT sits on the GPIO header, so make the box taller by the HAT's height. More in [SBC boards](/guide/threads-and-mechanics.html#sbc-boards).

## Which port opening fits which socket?

Some sockets are not on a board model: a panel-mount USB-C socket, a power plug, or a board that is not in the list. For these, use the {{ui:shape.port}} from {{ui:library.section.holes}}. It comes as a hole lying on its side, facing front. Each preset is the socket's size plus about 0.25 mm of room on every side. The HDMI, DisplayPort and RJ45 sizes follow the makers' recommended panel cut-outs and the VESA drawings.

| {{ui:prop.portPreset}} | Opening (W × H) | Based on |
| --- | --- | --- |
| {{ui:port.usbC}} | 9.4 × 3.7 mm, round ends | USB-C shell 8.94 × 3.26 mm |
| {{ui:port.usbCPlug}} | 12.8 × 7 mm | Plug body up to 12.35 × 6.5 mm, for a socket behind the wall |
| {{ui:port.microUsb}} | 8 × 3.1 mm | Socket about 7.5 × 2.6 mm |
| {{ui:port.usbA}} | 13 × 5.6 mm | Shell 12.5 × 5.12 mm |
| {{ui:port.hdmi}} | 15.7 × 6.2 mm, lower corners cut | Maker's panel cut-out |
| {{ui:port.miniHdmi}} | 11.2 × 3.1 mm | Shell 10.5 × 2.5 mm |
| {{ui:port.microHdmi}} | 6.8 × 3.6 mm | Shell 6.2 × 3.0 mm, as on the Pi 4 and 5 |
| {{ui:port.displayPort}} | 17.1 × 5.76 mm, one corner cut | VESA panel cut-out |
| {{ui:port.miniDisplayPort}} | 8.8 × 5.9 mm | Shell 8.3 × 5.4 mm |
| {{ui:port.rj45}} | 16.7 × 14.4 mm | Cut-outs for shielded and unshielded jacks |
| {{ui:port.xt30}}, {{ui:port.xt60}} | 10.7 × 5.7 mm, 16.5 × 8.6 mm | Amass plugs |
| {{ui:port.mt60}} | 12.5 × 13 mm | Amass MT60 |
| {{ui:port.mpx}} | 16.5 × 6.9 mm | Multiplex MPX |
| {{ui:port.dsub9}} | 19.74 × 11.18 mm, plus two Ø3.18 mm screw holes 24.99 mm apart | Panel cut-out |
| {{ui:port.powerpole1}} to {{ui:port.powerpole4}} | 8.9 × 8.9 mm to 32.6 × 8.9 mm | Anderson PP15/30/45 housings |

1. Click {{ui:editor.addShape}} and pick {{ui:shape.port}} under {{ui:library.section.holes}}.
2. Choose the socket under {{ui:prop.portPreset}}.
3. Set {{ui:prop.portDepth}} a little more than the wall's thickness, say 3 mm for a 2 mm wall. It starts at 10 mm.
4. For a printed box, set {{ui:prop.portClearance}} to 0.2 to 0.5 mm. It is added on every side, and the list still shows the socket.
5. Move it to where the socket sits. For a side wall, turn it by 90° around the vertical axis. Then group it with the box.

More in [Port openings](/guide/threads-and-mechanics.html#port-openings).

## Screws or latches: how should the lid close?

The {{ui:editor.tool.lid}} tool builds a lid from the box's own rim and offers several ways to keep it shut:

| Closure | Settings | Good for |
| --- | --- | --- |
| {{ui:lid.type.plug}} only | {{ui:lid.gap}} 0.1, 0.2 or 0.3 mm, up to 1 mm | A case you rarely open; the lip holds by friction |
| {{ui:lid.latchStyle.snap}} | 1 to 4 per side; 13 mm arm at a 1 mm {{ui:lid.snapUndercut}} | Opening without tools; the hooks print with the lid |
| {{ui:lid.latchStyle.clip}} | Selected at first under {{ui:lid.latchStyle}} | Clips like a camera's battery door, printed loose |
| {{ui:lid.cornerScrews}} | M3 into heat-set inserts, countersunk in the lid | A case that must stay shut; needs free corners |
| {{ui:lid.magnets}} | Round magnets of 6 × 2, 8 × 3 or 10 × 3 mm | Quick access; the magnets are bought separately |

For the Pi case, snap hooks suit best. Corner screws need a post in each corner, about 8 mm across for M3, and in a box this snug those posts would hit the board.

1. Select the case and click {{ui:editor.tool.lid}} in the {{ui:editor.section.edgesWalls}} group.
2. Keep {{ui:lid.type.plug}}: a plate as large as the box, 2 mm thick, with a lip that goes 4 mm into the opening. Keep the {{ui:lid.gap}} at 0.2 mm.
3. Set {{ui:lid.latches}} to 1, pick {{ui:lid.latchStyle.snap}} under {{ui:lid.latchStyle}} and tick {{ui:lid.latchBack}}. That puts one hook in the middle of the front and one at the back, and leaves the right side, which is full of sockets, free.
4. Untick {{ui:lid.centreOnPlate}}, so the case stays where the board is.
5. Check the grey preview and click {{ui:lid.apply}}.

The lid lies beside the case, turned over with its plate down, so it prints without support. Each hook hangs from the edge of the lid and clicks under a catch on the wall, below the rim. To open the lid, pull the tab at the foot of each hook outward. The lip ends 4 mm below the rim, about 2 mm above the USB sockets. More in [A lid for an open body](/guide/edges-and-hollowing.html#a-lid-for-an-open-body) and in the tutorial on a [box with a lid](/tutorials/3d-print-box-with-lid.html).

## Where should the vents go?

A Raspberry Pi 5 gets warm under load, and warm air rises. Vents in the lid let it out, while the openings low in the walls let cooler air in. The {{ui:holePattern.title}} tool cuts a whole field of vents in one step, and its starting settings already make a honeycomb: {{ui:holePattern.form.hexagon}} holes 6 mm across the corners, 9 mm apart, staggered, 4 mm in from the edge of the face.

1. Select the lid and click {{ui:holePattern.title}} in the {{ui:editor.section.mirrorPattern}} group.
2. Click the flat face inside the lip. The window says how many holes fit.
3. Keep {{ui:holePattern.depth.through}}: behind that face there is only the 2 mm plate.
4. Click {{ui:holePattern.apply}}.

For vents in a side wall, pick {{ui:holePattern.depth.custom}} and type a little more than the wall's thickness, 3 mm for a 2 mm wall. {{ui:holePattern.depth.through}} goes through the whole body behind the face, so on a box it would cut the opposite wall too. {{ui:holePattern.form.teardrop}} holes print in a standing wall without support. The {{ui:holePattern.margin}} also keeps the holes away from openings already in the face. The tool makes up to 400 holes at a time.

For a fan, add a {{ui:shape.fan}} from {{ui:library.section.systems}} and choose {{ui:fan.type.axial3010}} or {{ui:fan.type.axial4010}} under {{ui:fan.fan}}. Their screw holes are 3.2 mm across, 24 or 32 mm apart. As with the board, set its {{ui:fan.clearance}} to 0.2 to 0.5 mm. Set the {{ui:fan.inletReach}}, {{ui:fan.outletReach}} and {{ui:fan.screwReach}} a little more than the wall's thickness. Put the fan where it will sit, make it a hole and group it with the lid or the wall: that cuts the air opening and the screw holes. More in [Hole pattern on a face](/guide/select-and-arrange.html#hole-pattern-on-a-face).

## How do you check the fit before printing?

1. Select the solid board and the case with [[Shift]]+click, then click {{ui:editor.tool.clearance}} in the {{ui:editor.group.combine}} group.
2. Read the list. The board and the case show as {{ui:clearance.kind.touching}}, because the board rests on the posts, as it should. {{ui:clearance.kind.overlap}} would mean that part of the board runs into the case, because a post is too high or the box too small. Click the row and the camera shows you where.
3. Click {{ui:editor.tool.printCheck}} to look for thin walls, floating parts and overhangs. A wall thinner than two nozzle widths counts as thin: 0.8 mm with a 0.4 mm nozzle.
4. Select the board and hide it with {{ui:editor.tool.hideSelected}} ([[Ctrl]]+[[H]]). Hidden shapes stay out of the export.
5. Click {{ui:editor.export}} or press [[Ctrl]]+[[E]]. Choose STL or 3MF. Download the file for your slicer, or press **Send to 3DnaKlik**: the 3DnaKlik instant quote opens with your model. Nothing is ordered until checkout.

Print the case standing on its floor, open side up, and the lid the way the tool laid it out, plate down. Neither needs support. Press the inserts in with a soldering iron once the case is printed. PLA is fine for a case on a desk; close to heat, PETG or ASA keep their shape better. More in [Checking clearance](/guide/measuring-and-notes.html#checking-clearance).

## FAQ

### How much room does a Raspberry Pi need inside a case?

In this case, there is about 1.2 mm between the board with its sockets and each wall, and 0.3 mm around each socket in its opening. The editor's guide suggests 0.2 to 0.5 mm of {{ui:sbcBoard.clearance}} for a printed case. If your printer prints tight, measure its play with the fit test from [3D printing tolerances](/tutorials/3d-printing-tolerances-press-fit-clearance.html) and use the upper end.

### What screws hold a Raspberry Pi in a case?

M2.5 screws. The mounting holes are 2.7 mm across on the Pi 5 and Pi 4 and 2.75 mm on the 3 B+, and on all three they are 58 × 49 mm apart. The Zero 2 W has the same holes, 58 × 23 mm apart. For M2.5 heat-set inserts the editor makes the hole 3.6 mm wide and 6.7 mm deep. For larger screws you can also print the thread itself; [3D printing threads](/tutorials/3d-print-threads.html) explains when that works.

### How do I mount an ESP32 or Arduino board without mounting holes?

Eight boards in the list have none, among them the XIAO ESP32-C6, the ESP32-C3 Super Mini, the LOLIN D1 mini and the ESP32-DevKitC V4. Give them a pocket instead of posts. Set a {{ui:shape.box}} as a hole, 0.2 to 0.3 mm larger than the board on each side, in a raised block on the floor. Then hold the board down with a {{ui:shape.rib}} or a {{ui:shape.snapFit}}. A copy of the board model still cuts the USB opening, just as on the Pi.

### Which filament should I use for a Raspberry Pi case?

PLA is fine for a case on a desk, and the snap hooks are sized to bend in PLA without breaking. Near heat, such as in a car, next to a radiator or close to a hot printer, PETG or ASA keep their shape better. Whichever you choose, print one post with its insert first, because the hole may need to be a tenth or two larger.
