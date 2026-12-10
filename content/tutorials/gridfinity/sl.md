---
slug: gridfinity-organizator-za-predale
title: Gridfinity po meri: organizator za predale s 3D tiskom
description: V brezplačnem 3DnaKlik 3D urejevalniku narediš posode in podstavke Gridfinity po meri, s pregradami, nalepkami in magneti, kar v brskalniku.
summary: Posode, podstavki in pladnji iz vgrajene oblike Gridfinity, s pregradami, nalepkami, magneti in podstavkom po meri predala.
updated: 2026-12-10
time: 8 min
level: beginner
---
Posode in podstavke Gridfinity po meri narediš v brezplačnem 3DnaKlik 3D urejevalniku, ki teče v brskalniku brez računa. V knjižnici oblik izberi vgrajeno obliko Gridfinity, nastavi posodo, podstavek ali pladenj, vpiši velikost v enotah mreže po 42 mm in dodaj pregrade, poličke za nalepke ali luknje za magnete. Nato izvozi STL ali 3MF in natisni brez podpor.

Gridfinity je odprt sistem za shranjevanje Zacka Freedmana: posode na mreži po 42 mm, ki stojijo v podstavku in se zlagajo druga na drugo. Z njim urediš predal z orodjem, vijaki ali pisarniškim drobižem. Urejevalnik sledi objavljeni specifikaciji Gridfinity, zato njegove posode ustrezajo podstavkom iz drugih generatorjev in obratno. Temelji na odprtokodnem urejevalniku layerling in ni del projekta Gridfinity.

## Posoda, podstavek ali pladenj

Oblika ponuja pod {{ui:prop.gridfinityType}} tri možnosti:

- **{{ui:gridfinity.bin}}:** posoda z nogo pod vsako enoto mreže, visoka do 20 višinskih enot po 7 mm.
- **{{ui:gridfinity.baseplate}}:** podstavek, v katerem stojijo posode, visok 5 mm, z ležiščem za vsako enoto mreže.
- **{{ui:gridfinity.tray}}:** pladenj poljubne velikosti v milimetrih z ravnim dnom, brez nog in obrobe za zlaganje, na primer za vložek družabne igre.

## Kako narediš posodo

1. V orodni vrstici klikni {{ui:editor.addShape}}.
2. Pod {{ui:library.section.systems}} izberi {{ui:shape.gridfinity}} ali v iskalno polje vpiši »Gridfinity«.
3. Klikni na delovno ravnino, da obliko odložiš.
4. V lastnostih na desni nastavi {{ui:prop.gridfinityType}} na {{ui:gridfinity.bin}}.
5. V {{ui:prop.gridfinityUnitsX}} in {{ui:prop.gridfinityUnitsZ}} vpiši velikost v enotah mreže po 42 mm.
6. V {{ui:prop.gridfinityUnitsY}} vpiši višino v enotah po 7 mm.

Posoda ima lahko do 6 × 6 enot (252 mm), ostalo pa določijo te nastavitve:

| Nastavitev | Kaj naredi |
|---|---|
| {{ui:prop.gridfinityLip}} | Nanjo lahko zložiš naslednjo posodo; doda 4,4 mm višine |
| {{ui:prop.gridfinityMagnets}} | Luknja za magnet 6 × 2 mm v vsakem kotu vsake noge |
| {{ui:prop.gridfinityHalfGrid}} | Velikost v celicah po 21 mm, za posode z 1½ ali 2½ enote |
| {{ui:prop.gridfinityWallThickness}} | Na začetku 0,95 mm, od 0,8 mm navzgor; zunanjost ostane enaka |

## Pregrade, nalepke in žlebovi za prste

Posodo razdeliš, ne da bi risal stene:

- **Predelki:** v razdelku {{ui:inspector.gridfinityCompartments}} nastavi {{ui:prop.gridfinityCompartmentsX}} in {{ui:prop.gridfinityCompartmentsZ}}, do 4 na enoto mreže v vsaki smeri in skupaj največ 40, v posodi, visoki vsaj 2 višinski enoti; z {{ui:prop.gridfinityDividerHeight}} pregrade znižaš. Pregrado premakneš tako, da povlečeš ročico na njenem vrhu.
- **Poličke za nalepke:** v posodi, visoki 3 višinske enote ali več, vklopi {{ui:prop.gridfinityLabelFront}} ali poličko ob drugi steni; posoda s predelki dobi poličko v vsakem predelku pod {{ui:prop.gridfinityCompartmentLabel}}. Pod {{ui:prop.text}} vpiši do 24 znakov in črke se dvignejo 0,4 mm nad poličko. {{ui:prop.gridfinityLabelColor}} jim da lastno barvo v izvozu 3MF.
- **Žlebovi za prste:** {{ui:prop.gridfinityScoopFront}} in sorodna stikala dno ob steni zaokrožijo navzgor, da drobne dele zlahka spraviš iz kota.

## Podstavek po meri tvojega predala

1. Dodaj še eno obliko {{ui:shape.gridfinity}}.
2. {{ui:prop.gridfinityType}} nastavi na {{ui:gridfinity.baseplate}}.
3. Notranjo širino predala vpiši v {{ui:prop.gridfinityDrawerWidth}}.
4. Notranjo globino vpiši v {{ui:prop.gridfinityDrawerDepth}}.
5. Če imajo posode magnete, vklopi {{ui:prop.gridfinityMagnets}}.

Podstavek vzame toliko enot po 42 mm, kolikor jih gre v predal, preostanek pa enakomerno zapolni s polnim pasom na obeh straneh, za 0,5 mm manj, da gre noter: predal, širok 230 mm, da 5 enot in 19,5 mm pasu. Za predal nepravilne oblike izberi skico njegove notranjosti skupaj s podstavkom in klikni {{ui:inspector.gridfinityOutlineFit}}.

Podstavek z do 6 × 6 enotami (252 mm) gre na privzeto tiskalno ploščo urejevalnika, 325 × 320 mm. Za večji predal pred vpisom mer vklopi {{ui:prop.gridfinityLargePlate}}, v {{ui:editor.workspaceSettings}} pod {{ui:workspace.printer}} izberi svoj tiskalnik in klikni {{ui:inspector.gridfinitySplit}}. Podstavek se razreže na najmanj kosov, ki gredo na ploščo, s spojniki, ki jih povežejo.

## Tiskanje posod

Posode in podstavke tiskaj brez podpor, tako kot stojijo na plošči. Magnete v podstavek vstavi vse enako obrnjene, da vsak privlači magnet posode nad sabo.

1. Klikni {{ui:editor.tool.printCheck}} in popravi, kar označi oranžno.
2. Klikni {{ui:editor.export}} in izberi STL ali 3MF; če imajo nalepke barvo črk, vzemi 3MF.
3. Datoteko prenesi za svoj rezalnik ali pritisni **Pošlji v 3DnaKlik**. Odpre se takojšnja ponudba 3DnaKlik s tvojim modelom, naročeno pa ni nič, dokler ne zaključiš nakupa.

Vse nastavitve so opisane v razdelku [Gridfinity](/navodila/navoji-in-mehanika.html#gridfinity) v navodilih.

## Pogosta vprašanja

### Ali posode ustrezajo podstavkom iz drugih generatorjev Gridfinity?

Da. Mere sledijo objavljeni specifikaciji Gridfinity, zato lahko posode in podstavke iz urejevalnika mešaš s tistimi iz drugih generatorjev. Pregrade, poličke za nalepke in žlebovi za prste niso del specifikacije, a so vsi v notranjosti posode.

### Kako velika je lahko posoda Gridfinity?

Do 6 × 6 enot mreže (252 mm) in 20 višinskih enot po 7 mm. Če v {{ui:editor.workspaceSettings}} izbereš svoj tiskalnik, je posoda lahko večja, kolikor seže njegova plošča. Podstavek ima lahko z {{ui:prop.gridfinityLargePlate}} do 12 × 12 enot.

### Ali lahko posoda drži orodje v vdolbinah po meri?

Da. {{ui:shape.toolInsert}} v knjižnici oblik, ob {{ui:shape.gridfinity}}, izreže vdolbino po obrisu vsakega orodja, iz fotografije orodja na listu papirja ali iz risbe SVG. Pri {{ui:toolInsert.base}} izberi {{ui:toolInsert.base.gridfinity}} in vložek postane posoda brez obrobe za zlaganje, ki stoji v vsakem podstavku.
