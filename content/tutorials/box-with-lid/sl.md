---
slug: skatla-s-pokrovom-3d-tisk
title: Kako narediti škatlo s pokrovom za 3D tisk
description: Nariši škatlo s pokrovom za 3D tisk: zaobli vogale, izdolbi jo z enakomernimi stenami, dodaj pokrov na zaskok s pravo zračnostjo in jo izvozi.
summary: Zaobljena škatla s stenami 2 mm in vstavljenim pokrovom, ki se zaskoči, narejena v brskalniku v približno 15 minutah.
updated: 2026-12-10
time: 15 min
level: beginner
---

Škatlo s pokrovom za 3D tisk narediš tako, da postaviš kvader, mu zaobliš vogale in ga izdolbeš z odprtim vrhom, orodje {{ui:editor.tool.lid}} pa nato zgradi pokrov, ki se prilega, po želji tudi pokrov na zaskok. Vse to narediš v brezplačnem 3DnaKlik 3D urejevalniku, ki teče kar v brskalniku, brez računa in brez namestitve.

## 1. korak: kvader z zaobljenimi vogali

V primeru narediš škatlo 80 × 60 × 40 mm s stenami debeline 2 mm, mere pa lahko poljubno spremeniš. Delovna ravnina meri na začetku 325 × 320 mm, kolikor meri plošča tiskalnika Bambu Lab H2C, zato je prostora tudi za precej večje škatle.

1. [Odpri urejevalnik](/sl/) in klikni {{ui:dashboard.createDesign}}.
2. Klikni {{ui:editor.addShape}}, izberi {{ui:shape.box}} in ga s klikom odloži na delovno ravnino.
3. V nastavitvah na desni vpiši dolžino 80 mm, širino 60 mm in višino 40 mm.
4. Pri izbranem kvadru klikni {{ui:editor.tool.fillet}} ali pritisni [[B]].
5. Klikni {{ui:edge.verticalEdges}}, da izbereš štiri pokončne vogale.
6. {{ui:edge.radius}} nastavi na 6 mm in potrdi z {{ui:edge.apply}}.
7. Okno orodja zapri s {{ui:edge.done}}.

Vogale zaobli, preden škatlo izdolbeš: notranjost potem sledi zunanjosti s polmerom, zmanjšanim za debelino stene, tukaj 4 mm, zato je stena povsod enako debela. Zgornje in spodnje robove za zdaj pusti ostre.

## 2. korak: izdolbi jo z enakomernimi stenami

1. Pusti škatlo izbrano in klikni {{ui:editor.tool.hollow}}.
2. {{ui:shell.wall}} nastavi na 2 mm.
3. Pod {{ui:shell.openings}} pusti vklopljeno samo {{ui:shell.side.top}}.
4. V oknu klikni gumb {{ui:shell.apply}}.

Stene rastejo navznoter, zato zunanje mere ostanejo 80 × 60 × 40 mm. Pri šobi 0,4 mm da stena od 1,2 do 2 mm trdno škatlo. Odpri samo vrh, saj pokrov potrebuje rob, ki teče naokrog.

## 3. korak: pokrov na zaskok

1. Izberi izdolbeno škatlo in klikni {{ui:editor.tool.lid}}.
2. Pod {{ui:lid.type}} izberi {{ui:lid.type.plug}}: ploščo z ustnico, ki seže v odprtino.
3. Nastavi {{ui:lid.thickness}} in {{ui:lid.depth}}.
4. Pri {{ui:lid.fit}} obdrži običajno {{ui:lid.gap}} 0,2 mm.
5. Obkljukaj {{ui:lid.clickBumps}}.
6. Klikni {{ui:lid.apply}}.

Med nastavljanjem ti siv predogled kaže pokrov. Narejen pokrov leži ob škatli, obrnjen s ploščo navzdol, zato se natisne brez podpor. Zaskočne izbokline so na zunanji strani ustnice in zaskočijo v jamice, izrezane v steno škatle; {{ui:lid.clickBumpHeight}} je na začetku 0,4 mm, za majhno škatlo vzemi manj, za trdnejši zaskok več. Če škatli pozneje spremeniš velikost, se pokrov naredi znova in se spet prilega.

### Druge vrste pokrovov

| Vrsta | Kako zapira |
| --- | --- |
| {{ui:lid.type.plug}} | Ustnica seže v odprtino |
| {{ui:lid.type.cap}} | Rob objame zunanjost |
| {{ui:lid.type.both}} | Ustnica in rob, kot pri posodi za živila |
| {{ui:lid.type.slide}} | Potisneš ga skozi eno steno, kot pri peresniku |
| {{ui:lid.type.screw}} | Privije se kot pokrov kozarca, samo za okrogle škatle |

Če imaš raje zaponke kot izbokline, vklopi {{ui:lid.latches}} in izberi {{ui:lid.latchStyle.snap}}: kavlji se natisnejo skupaj s pokrovom in pod robom potrebujejo vsaj 8 mm stene. V istem oknu so še {{ui:lid.magnets}}, {{ui:lid.hinge}} in {{ui:lid.cornerScrews}}.

## 4. korak: preveri ujem in stene

1. Odpri {{ui:editor.workspaceSettings}}, pojdi na {{ui:workspace.workplane}} in klikni {{ui:workspace.fitTestMake}}.
2. Natisni preizkus ujemanja in pod {{ui:workspace.printerPlay}} vpiši najožjo luknjo, v kateri se zatič še vrti. Novi pokrovi potem začnejo z režo tvojega tiskalnika.
3. Izberi škatlo in klikni {{ui:editor.tool.printCheck}}. Označi stene, tanjše od dveh tiskalnih poti, pri šobi 0,4 mm torej od 0,8 mm.

Preden natisneš veliko škatlo, poskusi z majhno in njenim pokrovom. Če je pokrov pretesen, izberi naslednji ohlapnejši ujem.

## 5. korak: izvozi in natisni

1. Klikni {{ui:editor.export}} ali pritisni [[Ctrl]]+[[E]]. Če ni izbrano nič, se izvozita škatla in pokrov.
2. Izberi STL ali 3MF. 3MF ohrani škatlo in pokrov kot ločena dela z imeni.
3. Datoteko prenesi za svoj rezalnik ali pritisni **Pošlji v 3DnaKlik**: odpre se takojšnja ponudba 3DnaKlik s tvojim modelom. Nič ni naročeno, dokler ne zaključiš nakupa.

Škatlo natisni stoječo na dnu, pokrov pa tako, kot leži. Vse možnosti opisuje [poglavje o pokrovih](/navodila/robovi-in-izdolbljenje.html#pokrov-za-odprto-telo) v navodilih.

## Pogosta vprašanja

### Kolikšno zračnost potrebuje natisnjen pokrov?

Orodje {{ui:editor.tool.lid}} kot običajni ujem uporabi 0,2 mm na stran, za tesnega 0,1 mm in za ohlapnega 0,3 mm. Prava mera je odvisna od tiskalnika in materiala. Enkrat natisni preizkus ujemanja in vsak nov pokrov bo začel z izmerjeno zračnostjo tvojega tiskalnika.

### Se pokrov na zaskok natisne v enem kosu?

Da. Zaskočne izbokline so del ustnice pokrova, jamice pa so izrezane v steno škatle, zato se nič ne tiska ločeno. Tudi zaskočni kavlji pod {{ui:lid.latches}} se natisnejo skupaj s pokrovom, z rokami, ki so dovolj dolge, da se v PLA upognejo brez loma.

### Kako debele naj bodo stene natisnjene škatle?

Vsaj dve tiskalni poti, kar je pri šobi 0,4 mm 0,8 mm, za trdno škatlo pa od 1,2 do 2 mm. {{ui:editor.tool.hollow}} naredi vse stene enako debele in jih gradi navznoter, zato zunanja mera, ki si jo vpisal, ostane enaka.
