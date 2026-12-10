---
slug: alternativa-za-tinkercad
title: Brezplačna alternativa za Tinkercad v brskalniku
description: Brezplačni 3DnaKlik 3D urejevalnik teče v brskalniku brez računa, upravljaš ga kot Tinkercad, doda pa zaokrožitve, skice, navoje in izvoz STEP.
summary: Znano upravljanje ter zaokrožitve, skice, navoji in izvoz STEP: kaj ostane enako kot v Tinkercadu in kaj urejevalnik doda.
updated: 2026-12-10
time: 6 min
level: beginner
---
Brezplačni 3DnaKlik 3D urejevalnik je alternativa za Tinkercad, ki teče v brskalniku, brez računa in brez nameščanja. Upravljanje je namenoma podobno Tinkercadovemu: oblike vlečeš na delovno ravnino, nekatere spremeniš v luknje in jih združiš v skupino. Poleg tega ponuja natančne zaokrožitve in posnetja, skice, navoje, izdolbljenje, izvoz STEP in preverjanje tiska.

Urejevalnik ponuja 3DnaKlik, slovenska storitev 3D tiska, temelji pa na odprtokodnem urejevalniku layerling. Projekti se samodejno shranjujejo v brskalnik. Kar narišeš, ostane na tvojem računalniku, dokler modela sam ne pošlješ v tisk.

## Kaj deluje tako, kot si vajen

Če poznaš Tinkercad, lahko začneš takoj. Te osnove delujejo skoraj enako:

- **Oblike:** {{ui:editor.addShape}} odpre knjižnico oblik. Izbrana oblika visi na kazalcu in pristane tam, kamor klikneš: na delovni ravnini ali na ploskvi drugega telesa, tudi poševni.
- **Telesa in luknje:** {{ui:inspector.hole}} ([[H]]) spremeni obliko v luknjo, {{ui:inspector.solid}} ([[S]]) pa jo spet naredi trdno.
- **Skupine:** {{ui:editor.tool.group}} ([[Ctrl]]+[[G]]) združi izbor v eno telo, luknje pa izrežejo telesa, ki se jih dotikajo. Z dvoklikom skupino odpreš in spremeniš posamezen del.
- **Poravnava in zrcaljenje:** {{ui:editor.tool.align}} ([[L]]) pokaže pike okoli izbora; s klikom na piko oblike poravnaš. {{ui:editor.tool.mirror}} ([[M]]) izbor prezrcali čez ravnino.
- **Kopija z vlečenjem:** če držiš [[Alt]], še preden začneš vleči, vlečeš kopijo, izvirnik pa ostane na mestu.
- **Sveženj:** {{ui:editor.tool.bundle}} ([[Ctrl]]+[[B]]) drži dele skupaj, ne da bi jih zlil v eno, kar pride prav pri večbarvnem tisku.

Tudi delovni prostor je lahko videti domače. En gumb nastavi belo podlago v slogu Tinkercada, bledomodro milimetrsko mrežo s temnejšo črto na vsak centimeter, črne robne črte in svetlobo od zgoraj:

1. Z zobnikom odpri {{ui:editor.workspaceSettings}}.
2. Pojdi na {{ui:workspace.appearance}}.
3. Klikni {{ui:workspace.classicLook}}.

Vsako vrednost lahko pozneje še posebej spremeniš.

## Kaj urejevalnik doda

- **Natančne zaokrožitve in posnetja:** {{ui:editor.tool.fillet}} ([[B]]) zaobli robove, ki jih klikneš, {{ui:editor.tool.chamfer}} ([[Shift+B]]) pa jih poševno posname. Pozneje jih lahko spremeniš ali odstraniš.
- **Skice:** na vrhu preklopi z {{ui:editor.modeGeometry}} na {{ui:editor.modeSketch}}, izberi {{ui:sketch.extrude}}, {{ui:sketch.revolve}} ali {{ui:sketch.sweep}} in nariši obris s črtami, krivuljami in pripravljenimi oblikami.
- **Navoji:** oblika {{ui:shape.thread}} naredi navojne palice, vijake, matice in navojne luknje, od M2 do M12 in v palčnih merah.
- **Izdolbljenje:** {{ui:editor.tool.hollow}} spremeni telo v stene enake debeline, odprte na straneh, ki jih izbereš, za škatle, lončke in ohišja.
- **Preverjanje tiska:** {{ui:editor.tool.printCheck}} najde stene, pretanke za šobo, lebdeče dele, dele, ki stojijo na premajhni ploskvi, previse in odprte mreže.
- **Izvoz STEP:** urejevalnik hrani natančno geometrijo CAD, ne le mreže trikotnikov, zato datoteka STEP prenese prave zaokrožitve in ukrivljene ploskve naprej v polni CAD-program.
- **Pripravljeni deli:** v knjižnici oblik so tudi zobniki, vzmeti, tečaji, natisnjeni v enem kosu, ter posode in podstavki Gridfinity.

Celoten seznam je v poglavju [Vse na prvi pogled](/navodila/vse-na-prvi-pogled.html).

## Kako preneseš svoje načrte

Datoteke STL, OBJ in 3MF pridejo z {{ui:editor.import}} ([[Ctrl]]+[[I]]) kot mreže. Lahko jih premikaš, vanje režeš luknje in nanje gradiš naprej, barvni OBJ ali 3MF pa pride kot eno telo za vsako barvo.

Če želiš prenesti same oblike namesto mreže, obstaja brezplačno orodje skupnosti [Export to layerling](https://taylormadearmy.github.io/tinkercad-layerling-importer/) avtorja taylormadearmy. To je zaznamek v brskalniku, ki načrt iz Tinkercada pretvori v datoteko layerling (`.lyl`), ta urejevalnik pa takšne datoteke odpre. Gre za orodje tretje osebe, ki ga 3DnaKlik ni naredil in ga ni preizkusil.

1. Po navodilih orodja shrani svoj načrt kot datoteko `.lyl`.
2. V urejevalniku klikni {{ui:editor.import}} ali pritisni [[Ctrl]]+[[I]].
3. Klikni {{ui:import.openProject}} in izberi datoteko. Odpre se kot nov projekt.

Vse oblike datotek, ki jih urejevalnik prebere, so naštete v razdelku [Uvoz](/navodila/datoteke-in-shranjevanje.html#uvoz) v navodilih.

## Kako do natisnjenega modela

Tiskalna plošča urejevalnika na začetku meri 325 × 320 mm, toliko kot plošča tiskalnika Bambu Lab H2C. Ko je model pripravljen:

1. Klikni {{ui:editor.tool.printCheck}} in popravi, kar označi oranžno.
2. Klikni {{ui:editor.export}} in izberi STL ali 3MF. 3MF obdrži imena in barve teles.
3. Datoteko prenesi za svoj rezalnik ali pritisni **Pošlji v 3DnaKlik**. Odpre se takojšnja ponudba 3DnaKlik s tvojim modelom, naročeno pa ni nič, dokler ne zaključiš nakupa.

Več nasvetov o debelini sten, previsih in zračnosti najdeš v poglavju [Tiskanje](/navodila/tiskanje.html).

## Pogosta vprašanja

### Je urejevalnik res brezplačen?

Da. Teče v brskalniku brez računa in brez nameščanja, vsaka sprememba pa se samodejno shrani v brskalnik. Projekte od časa do časa varnostno kopiraj z {{ui:dashboard.backupAll}} na začetni strani ali jih shrani kot datoteke. Naročilo tiska pri 3DnaKlik je povsem neobvezno.

### Ali lahko odprem svoje načrte iz Tinkercada?

Datoteke STL, OBJ in 3MF uvoziš z {{ui:editor.import}} kot mreže. Za same oblike je na voljo orodje skupnosti Export to layerling, ki načrt iz Tinkercada pretvori v datoteko `.lyl`; odpreš jo z {{ui:import.openProject}}. Orodje je delo tretje osebe, 3DnaKlik ga ni naredil in ga ni preizkusil.

### Se moram vsega naučiti znova?

Ne. Oblike, telesa in luknje, združevanje v skupine, poravnava in zrcaljenje delujejo skoraj enako, zato začneš s tem, kar že znaš. Zaokrožitve, skice in navoji so na voljo, ko jih del potrebuje, [navodila](/navodila/prvi-koraki.html) pa vsako orodje razložijo korak za korakom.

Tinkercad je blagovna znamka podjetja Autodesk, Inc. 3DnaKlik 3D urejevalnik je neodvisen projekt in ni povezan s podjetjem Autodesk.
