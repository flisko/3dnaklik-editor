---
slug: svg-v-stl-logotip-v-3d-model
title: SVG v STL brezplačno: logotip v 3D model za tisk
description: Pretvori SVG v STL brezplačno: iz logotipa ali slike naredi 3D model ali 3D napis, nastavi velikost in višino ter izvozi STL ali 3MF za tisk.
summary: Uvozi logotip SVG ali obriši sliko PNG, mu daj višino, dodaj ploščo ali naredi šablono in izvozi STL ali 3MF, pripravljen za tisk.
updated: 2026-12-11
time: 10 min
level: beginner
---

SVG v STL pretvoriš tako, da datoteko uvoziš v brezplačni 3DnaKlik 3D urejevalnik, ki teče v brskalniku, brez računa. Logotip ali napis postane 4 mm visok 3D model, sredina črke O pa ostane odprta. Nastavi širino in višino, po želji dodaj osnovno ploščo in izvozi STL ali 3MF. Na enak način dobiš 3D model iz slike PNG ali JPG.

## Kaj se zgodi s SVG ob uvozu?

- **Obrisi postanejo skicirano telo.** Vsak zapolnjen ali sklenjen obris postane črte in krivulje skice, visoke 4 mm in od zgoraj berljive tako kot na risbi. Gumb {{ui:inspector.editSketch}} odpre njene točke.
- **Luknje ostanejo luknje.** Obris znotraj drugega obrisa je izrezan, zato sredine črk O, A in B ostanejo odprte. {{ui:prop.sketchSilhouette}} jih zapolni.
- **Barve postanejo deli.** Risba v več enotnih barvah pride kot eno telo za vsako barvo, vsako na svojem mestu, pripravljeno za večbarvni 3MF. Pri več kot 12 barvah, kot jih ima obrisana fotografija, ostane eno telo.
- **Velikost.** Vsaka enota risbe šteje za en milimeter. Risba v milimetrih, kakršna je v Inkscapu privzeta, zato obdrži pravo velikost, logotip, merjen v slikovnih pikah, pa pogosto pride precej prevelik.
- **Omejitve.** Do 2 MB in 2000 oblik na datoteko. Risba z več kot 10.000 črtami in krivuljami pride kot trdna mreža, brez nastavitev polnila.

Besedila, ki je še vedno besedilo, odprtih črt in izrezovalnih mask uvoz ne bere: kar maska skriva, pride v celoti. Poteza tudi izgubi svojo širino, zato sklenjena poteza pride kot zapolnjena ploskev znotraj nje.

## Pripravi SVG pred uvozom

- **Besedilo pretvori v poti:** v Inkscapu Path > Object to Path, v Illustratorju Type > Create Outlines.
- **Poteze spremeni v ploskve:** Path > Stroke to Path (v Illustratorju Object > Path > Outline Stroke).
- **Zapri odprte poti** in prekrivajoče se dele združi s Path > Union.
- **Sprosti izrezovalne maske** (Object > Clip > Release Clip) in izbriši, kar so skrivale.
- **Uporabi enotna polnila,** eno barvo na del, in izbriši pravokotnik ozadja, razen če naj postane plošča.

## Kako pretvoriš SVG v STL?

1. Odpri [urejevalnik](/sl/) in klikni {{ui:dashboard.createDesign}}.
2. Na traku klikni {{ui:editor.import}} ali pritisni [[Ctrl]]+[[I]].
3. V polje {{ui:import.svgWidth}} vpiši, kako širok naj bo logotip, na primer 80. Če raje podaš višino, odkljukaj {{ui:import.svgSizeAsHeight}}.
4. SVG spusti v okno ali klikni tja in ga izberi. Če se katera oblika ni dala zgraditi, sporočilo pove, koliko jih je izpuščenih.
5. V lastnostih nastavi polje {{ui:prop.height}}; primerne vrednosti so v preglednici spodaj.

Če želiš velikost spremeniti pozneje, klikni številko širine ob delu, vpiši novo širino in pritisni [[Shift]]+[[Enter]]: globina in višina se spremenita sorazmerno, zato višino nato nastavi znova. Vse možnosti uvoza so v poglavju [Uvoz](/navodila/datoteke-in-shranjevanje.html#uvoz).

## Kako debel naj bo logotip, 3D napis ali šablona?

Za tiskalnik FDM s šobo 0,4 mm in plastmi po 0,2 mm:

| Del | Dobra vrednost | Zakaj |
| --- | --- | --- |
| Širina črte ali poteze | vsaj 0,8 mm, bolje 1,2 mm | Dva ali trije prehodi šobe; tanjše se lomijo ali izginejo |
| Razmik med črtami | vsaj 0,6 mm | Ožja reža se zalije |
| Velike črke | visoke vsaj 6 mm, pri tanki pisavi 10 mm | Manjše črke izgubijo obliko |
| Samostoječ logotip ali tabla | debela 3 do 5 mm | Dovolj toga, da visi ali stoji |
| Dvignjen logotip na plošči | plošča 2 do 3 mm, logotip 1 do 1,5 mm | Jasno izstopa, prostor za menjavo barve |
| Vgraviran logotip | globok 0,6 do 1 mm | Berljiv, plošča ostane trdna |
| Šablona | debela 0,8 do 1,2 mm, mostički 1,5 mm | Leži ravno pod čopičem |
| Modelček za piškote | stena 1,2 mm, visoka 15 mm | Čisto reže in ostane toga |

Višine naj bodo celi večkratniki višine plasti, da jih rezalnik ne zaokroži.

## Dodaj ploščo ali naredi šablono in modelček za piškote

- **Oznaka v obliki logotipa:** izberi logotip in na vrhu njegovih nastavitev klikni {{ui:nameTag.makeLayers}}. Logotip je na vrhu, pod njim isti obris malo širši v drugi barvi, spodaj pa plošča brez lukenj, kot pri [obesku z imenom](/vodici/obesek-za-kljuce-z-imenom.html), po želji z luknjo za obroček.
- **Dvignjen logotip na plošči:** klikni {{ui:editor.addShape}} in postavi {{ui:shape.roundedBox}} velikosti približno 100 × 60 × 3 mm. Izberi logotip, polje {{ui:prop.height}} nastavi na 1,2 mm, pritisni [[C]] in klikni na vrh plošče. Za eno barvo izberi oba dela in klikni {{ui:editor.tool.group}}, za dve pa uporabi {{ui:editor.tool.bundle}}, da vsak del v 3MF obdrži svojo barvo.
- **Vgraviran logotip:** nastavi ga kot {{ui:inspector.hole}}, visoko 0,8 mm, in med odlaganjem s [[C]] drži [[Shift]]: pogrezne se v ploščo, z vrhom poravnano z njo.
- **Samo obris:** {{ui:prop.sketchFill}} nastavi na {{ui:prop.sketchFill.outside}}, {{ui:prop.sketchLineWidth}} pa na 1 do 2 mm. Namesto zapolnjene ploskve ob obrisu nastane stena.
- **Šablona:** postavi {{ui:shape.box}}, visok 1 mm, premakni logotip nadenj, ga nastavi kot {{ui:inspector.hole}} in polje {{ui:prop.positionZ}} nastavi na 0, da seže skozi ploščo. Izberi oba, v skupini {{ui:editor.section.splitShape}} klikni {{ui:stencilBridges.title}}, nastavi {{ui:stencilBridges.width}} in {{ui:stencilBridges.count}} ter klikni {{ui:stencilBridges.apply}}: mostički držijo sredine črk, da ne izpadejo.
- **Modelček za piškote:** izberi logotip, v isti skupini klikni {{ui:editor.tool.cookieCutter}} in nato {{ui:cookieCutter.apply}}. Dobiš 1,2 mm debelo in 15 mm visoko steno z rezilom ter ravnim robom za pritiskanje. Obris je prezrcaljen, zato se logotip v testu odtisne pravilno. Nastavitve in tisk opisuje vodič [Kako narediti modelček za piškote s 3D tiskalnikom](/vodici/modelcki-za-piskote-3d-tisk.html).

## Kako narediš 3D model iz slike?

Urejevalnik iz slike PNG ali JPG naredi ploščat obris z višino: tablo, značko ali modelček za piškote.

**Hitro:** sliko uvozi kot SVG. Obriše se v skicirano telo, široko 50 mm, če ne vpišeš druge širine. Oblika postane vse, kar ni ozadje: ozadje je tisti del, temni ali svetli, ki zavzame več roba slike, prozorne slikovne pike pa nikoli ne štejejo. Slika z nekaj sto slikovnimi pikami ali več da gladek rob.

**Z nadzorom,** v skicirnem načinu:

1. Zgoraj preklopi s {{ui:editor.modeGeometry}} na {{ui:editor.modeSketch}} in klikni {{ui:sketch.extrude}}.
2. Klikni {{ui:sketch.addImage}}, izberi sliko in jo za vogale povleci na velikost, ki naj jo ima del, ali pa uporabi {{ui:sketch.calibrateImage}} z razdaljo, ki jo poznaš.
3. V nastavitvah slike klikni {{ui:sketch.traceImage}}. Obris se pokaže v rdečem.
4. Pod {{ui:sketch.tracePart}} izberi {{ui:sketch.traceDark}}, {{ui:sketch.traceLight}} ali, za fotografijo predmeta na enotnem ozadju, {{ui:sketch.traceObject}}.
5. Nastavitve spodaj spreminjaj, dokler se rdeči obris ne ujema s sliko.
6. Klikni {{ui:sketch.traceApply}} in nato {{ui:sketch.finishSketch}}. Telo je visoko 10 mm; to spremeniš v polju {{ui:prop.height}}.

Nastavitve:

- **{{ui:sketch.traceThreshold}}** (2 do 98 %) določa, kje temno preide v svetlo; začne tam, kjer se slika razdeli na temni in svetli del.
- **{{ui:sketch.tracePoints}}:** manj točk da bolj gladke krivulje, več jih natančneje sledi sliki.
- **{{ui:sketch.traceCorners}}** (10° do 180°, na začetku 45°): ostrejši prelom postane oglišče.
- **{{ui:sketch.traceSpeck}}** določa, do katere velikosti v milimetrih madeži odpadejo, **{{ui:sketch.traceHoles}}** pa ohrani sredino črke A.
- **{{ui:sketch.tracePickAreas}}** izreže okno ali oko, na katero klikneš; {{ui:sketch.traceAreaTolerance}} (1 do 50 %, na začetku 12 %) določa, kako podobne morajo biti barve.
- **{{ui:sketch.traceLasso}}** ujame obliko pred razgibanim ozadjem: klikaj približno ob njenem robu.

Najbolje se obriše slika z jasnim kontrastom. Več v poglavju [Slika kot predloga](/navodila/skice.html#slika-kot-predloga). Za pravi 3D model iz fotografije, na primer figurico ali hišnega ljubljenčka, uporabi [AI studio 3DnaKlik](https://3dnaklik.si/sl/blog/iz-fotografije-do-3d-tiska-ai-studio).

## Pogoste težave in rešitve

| Težava | Vzrok | Rešitev |
| --- | --- | --- |
| Črke manjkajo | Besedilo je še vedno besedilo | Pretvori ga v poti |
| Obroč pride kot poln disk | Širina poteze se ne ohrani | Stroke to Path ali {{ui:prop.sketchFill}}: {{ui:prop.sketchFill.center}} s širino poteze |
| Oblike so izpuščene | Obris seka ali se dotika sam sebe | Združi dele z Union, zapri obrise, znova shrani |
| Velikost je čisto napačna | Enote se berejo kot milimetri | Pred uvozom vpiši širino |
| Ni nastavitev {{ui:prop.sketchFill}} | SVG je prišel kot mreža | Path > Simplify in znova uvozi |

## Izvozi STL ali 3MF

1. Klikni {{ui:editor.export}} ali pritisni [[Ctrl]]+[[E]].
2. Za tisk v eni barvi izberi **STL**, za vsako barvo logotipa kot samostojen del pa **3MF**.
3. Klikni **Izvozi STL** (ali **Izvozi 3MF**) ali pa pritisni **Pošlji v 3DnaKlik**, da se model odpre v takojšnji ponudbi 3DnaKlik. Nič ni naročeno, dokler ne zaključiš nakupa.

Kateri format izbrati za kateri tisk, piše v vodiču [STL ali 3MF ali STEP](/vodici/stl-ali-3mf-ali-step.html).

## Pogosta vprašanja

### Je ta pretvornik SVG v STL res brezplačen?

Da. Urejevalnik je brezplačen, ne potrebuje računa in tvoje projekte hrani v brskalniku. Datoteka zapusti tvoj računalnik šele, ko pritisneš **Pošlji v 3DnaKlik**.

### Lahko v STL pretvorim tudi DXF?

Da, prav tako z gumbom {{ui:editor.import}}. Vsak sklenjen obris postane 4 mm visoko telo, vsaka luknja v njem pa samostojna luknja ob njem, okrogla kot valj. Luknje ob izvozu prerežejo telo; če del odebeliš, zvišaj tudi luknje. Palci se pretvorijo, datoteka brez enote se prebere v milimetrih, besedilo, kote in šrafure pa so izpuščene.
