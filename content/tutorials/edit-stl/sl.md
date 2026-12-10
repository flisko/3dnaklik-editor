---
slug: urejanje-stl-datoteke
title: Urejanje STL datoteke na spletu: kako jo urediti brezplačno
description: Kako urediti STL datoteko brezplačno v brskalniku: odpri STL, OBJ ali 3MF, spremeni velikost, odreži dele, dodaj luknje in oblike ter izvozi za tisk.
summary: Odpri preneseni STL, spremeni mu velikost, razreži ga, dodaj luknje in nove oblike, preveri ga in izvozi STL ali 3MF za tisk.
updated: 2026-12-10
time: 10 min
level: beginner
---

STL datoteko urediš kar na spletu: brezplačni 3DnaKlik 3D urejevalnik teče v brskalniku, brez računa in brez namestitve. Vanj uvoziš STL, OBJ ali 3MF, modelu spremeniš velikost, odrežeš, česar ne potrebuješ, dodaš luknje ali nove oblike, ga preveriš za tisk in izvoziš nov STL ali 3MF. Datoteka med delom ostane na tvojem računalniku.

## Odpri STL v urejevalniku

STL vsebuje samo površino iz drobnih trikotnikov, brez oblik in mer iz datoteke CAD, iz katere je nastal. Urejevalnik ga kljub temu obravnava kot telo, ki ga lahko povečaš, razrežeš in združiš z drugimi.

1. Odpri [urejevalnik](/sl/) in klikni {{ui:dashboard.createDesign}}.
2. V orodni vrstici klikni {{ui:editor.import}} ali pritisni [[Ctrl]]+[[I]].
3. Datoteko STL, OBJ ali 3MF spusti v okno ali klikni vanj in jo izberi.

Datoteko lahko spustiš tudi naravnost na 3D-pogled. Barvni OBJ ali 3MF pride kot eno telo za vsako barvo. Zelo fina mreža, na primer sken, urejevalnik upočasni: klikni nanjo z desno tipko in izberi {{ui:simplify.title}}, da ostane manj trikotnikov.

## Spremeni velikost

- Povleci vogalno ročico. Če med vlečenjem držiš [[Shift]], se razmerja ohranijo.
- Klikni številko ob modelu, vpiši želeno mero in pritisni [[Enter]]. S [[Shift]]+[[Enter]] se drugi dve meri spremenita za isti faktor.
- Klikni model z desno tipko in izberi {{ui:scalePercent.title}}: 120 % je petino večje, 50 % pol manjše.

STL ne shrani enote. Če model pride drobcen, je bil verjetno narisan v palcih: vpiši njegovo pravo širino in pritisni [[Shift]]+[[Enter]].

## Odreži del modela ali dodaj luknje

Vsaka oblika v urejevalniku je bodisi telo bodisi luknja. Luknja odvzame material, ko jo s telesom združiš v skupino.

1. Klikni {{ui:editor.addShape}} in izberi {{ui:shape.cylinder}} za okroglo luknjo ali {{ui:shape.box}}, če želiš odstraniti cel vogal ali stranico.
2. Pritisni [[H]] ali v nastavitvah oblike klikni {{ui:inspector.hole}}.
3. Premakni jo in ji nastavi velikost, da sega približno 1 mm čez ploskve, ki jih mora prerezati.
4. Označi luknjo in model ter klikni {{ui:editor.tool.group}} ([[Ctrl]]+[[G]]).

Za raven rez označi model in v skupini {{ui:editor.section.splitShape}} klikni {{ui:editor.tool.split}}. Postavi ravnino, pritisni {{ui:split.apply}}, nato označi polovico, ki je ne potrebuješ, in pritisni [[Delete]].

Isto okno zna del tudi podaljšati: zgoraj izberi {{ui:split.modeStretch}} in vpiši, za koliko naj bo daljši. Stene in dna se podaljšajo, luknje in predelki pa obdržijo svojo velikost. Več v poglavju [Rezanje](/navodila/telesa-in-luknje.html#rezanje).

## Združi ga z novimi oblikami

Dodaj obliko, jo postavi tja, kjer naj se stika z modelom, označi oba in klikni {{ui:editor.tool.group}}. Telesi, ki se dotikata, postaneta en del. Če želiš skupino pozneje spremeniti, jo označi in pritisni [[E]]; {{ui:group.done}} jo spet sestavi.

Če naj deli ostanejo ločeni, na primer logotip v drugi barvi, raje uporabi {{ui:editor.tool.bundle}} ([[Ctrl]]+[[B]]). Nič se ne zlije, vsak del pa pri izvozu 3MF obdrži svojo barvo.

## Po želji: mrežo naredi natančno

Del, narisan v CAD, z ravnimi ploskvami in okroglimi izvrtinami, lahko spet postane pravo telo CAD. Označi ga in klikni {{ui:editor.tool.makeExact}} v skupini {{ui:editor.section.surface}} ali v meniju desnega klika. Urejevalnik v trikotnikih poišče ravnine, valje, stožce, krogle in toruse, zato izvrtina postane en pravi valj.

Potem {{ui:editor.tool.fillet}} in {{ui:editor.tool.chamfer}} sledita čistim robovom, izvoz STEP pa nosi prave ploskve. Figure in skeni ostanejo mreža, en korak razveljavitve pa vrne prvotno mrežo. Podrobnosti v razdelku [Uvoženo mrežo naredi natančno](/navodila/datoteke-in-shranjevanje.html#uvozeno-mrezo-naredi-natancno).

## Pripravi ga za tisk

- {{ui:editor.tool.layFlat}}: klikni ploskev, na kateri naj del leži na tiskalni plošči.
- {{ui:editor.tool.dropToWorkplane}} ([[D]]) postavi del, ki visi v zraku, na delovno ravnino.
- {{ui:editor.tool.printCheck}} v skupini {{ui:editor.group.combine}} poišče tanke stene, lebdeče dele, previse in odprte mreže ter ti pokaže vsako mesto.
- Model, shranjen kot votla lupina, postane poln, ko klikneš {{ui:inspector.separateParts}} in izbrišeš notranjo lupino.

Več v razdelku [Preverjanje tiska](/navodila/tiskanje.html#preverjanje-tiska).

## Izvozi STL ali 3MF

1. Klikni {{ui:editor.export}} ali pritisni [[Ctrl]]+[[E]].
2. Izberi **STL** za del v eni barvi ali **3MF**, če naj ločeni deli obdržijo imena in barve.
3. Klikni **Izvozi STL** (ali **Izvozi 3MF**) in shrani datoteko, ali pa pritisni **Pošlji v 3DnaKlik**: odpre se takojšnja ponudba 3DnaKlik s tvojim modelom in ceno tiska. Dokler ne zaključiš naročila, ni nič naročeno.

## Pogosta vprašanja

### Se moj STL med urejanjem kam naloži?

Ne. Urejevalnik hrani tvoje projekte v brskalniku, na tvojem računalniku, brez računa. Datoteka zapusti računalnik šele, ko pritisneš **Pošlji v 3DnaKlik**. Če počistiš podatke brskalnika, projekti izginejo, zato pomembne shrani tudi kot datoteke.

### Zakaj rez mojega STL ne uspe?

Mrežo je mogoče rezati samo, če je njena površina zaprta. Majhne odprtine urejevalnik zapre sam in pove, koliko jih je zaprl. Večjo odprtino je treba popraviti v programu, iz katerega model prihaja, ali v orodju za popravljanje mrež; {{ui:editor.tool.printCheck}} pokaže, katero telo je odprto.

### Ali lahko STL pretvorim v STEP?

Da, pri tehničnih delih. Uvozi STL, klikni {{ui:editor.tool.makeExact}} in izvozi **STEP**. Večinoma prostooblikovane mreže, na primer figure, ni mogoče zapisati kot natančne geometrije, zato ostane zunaj datoteke STEP, sporočilo po izvozu pa jo imenuje.
