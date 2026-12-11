---
slug: slika-v-stl-3d-model-iz-slike
title: Slika v STL: 3D model iz slike PNG ali JPG za tisk
description: Pretvori sliko v STL brezplačno: logotip, risbo ali silhueto iz PNG ali JPG obriši v 3D obris, nastavi velikost in višino ter izvozi STL ali 3MF.
summary: Logotip, risbo ali silhueto iz slike PNG ali JPG obriši v obris z višino, ga počisti v skici in izvozi STL ali 3MF ali pa najdi pravo orodje za litofanijo ali 3D figuro.
updated: 2026-12-11
time: 15 min
level: beginner
---

Sliko v STL pretvoriš tako, da PNG ali JPG uvoziš v brezplačni 3DnaKlik 3D urejevalnik, ki teče v brskalniku, brez računa. Urejevalnik obliko, ki se loči od ozadja, obriše v 4 mm visok obris v širini, ki jo vpišeš, ohrani luknje v črkah in model izvozi kot STL ali 3MF. Za litofanijo ali 3D figuro iz fotografije poglej preglednico spodaj.

## Kaj pomeni „slika v STL“?

Iste besede pomenijo tri različne izdelke in vsak potrebuje svoje orodje. Izberi vrstico, ki ustreza temu, kar želiš na koncu držati v roki:

| Želiš | Značilne slike | Orodje |
| --- | --- | --- |
| Obris z višino: ploščat del, ki stoji, visi, ga nosiš ali pritisneš v testo | Logotip, risba, silhueta, tabla, značka, šablona, modelček za piškote | 3DnaKlik 3D urejevalnik, kot v tem vodiču |
| Relief, ki pokaže fotografijo, ko skozenj posveti luč (litofanija) | Portret, hišni ljubljenček, fotografija s počitnic | [Generator litofanij 3DnaKlik](https://3dnaklik.si/sl/tools/lithophane-generator) |
| Celoten 3D predmet iz fotografije tega predmeta | Figurica, igrača, vaza, okrasek | [AI 3D generator 3DnaKlik](https://3dnaklik.si/sl/tools/ai-3d-generator) |

Generator litofanij iz naložene fotografije naredi relief za tisk, ki sliko razkrije, ko ga osvetliš od zadaj. Nastaviš obrez, svetlost, kontrast, inverzijo, debelino in rob, po želji pa dodaš še natisnjeno stojalo.

AI 3D generator iz fotografije predmeta, shranjene kot JPG, PNG ali WebP do 10 MB, v 1 do 3 minutah naredi 3D model za tisk. Brezplačno lahko ustvariš 5 modelov na dan. Model natisne 3DnaKlik, same datoteke pa ne moreš prenesti.

Preostanek vodiča govori o prvi vrstici: o slikah, ki postanejo ploščat obris z višino.

## Kako pretvoriš PNG ali JPG v STL?

Najhitreje gre z uvozom, ki sliko obriše že med uvažanjem:

1. Odpri [urejevalnik](/sl/) in klikni {{ui:dashboard.createDesign}}.
2. Na traku klikni {{ui:editor.import}} ali pritisni [[Ctrl]]+[[I]].
3. V polje {{ui:import.svgWidth}} vpiši, kako široka naj bo oblika, na primer 80. Če raje podaš višino, odkljukaj {{ui:import.svgSizeAsHeight}}.
4. PNG ali JPG spusti v okno ali klikni tja in ga izberi.
5. V lastnostih nastavi polje {{ui:prop.height}}; vrednosti za table in značke so v preglednici nižje.

Urejevalnik sliko najprej pomanjša na največ 1000 slikovnih pik po daljši stranici in jo nato obriše kar v brskalniku. Ozadje je tisti del, temni ali svetli, ki zavzame več roba slike, vse drugo postane oblika; temno in svetlo loči meja pri 50 % svetlosti. Pri PNG s prozornim ozadjem je oblika vsaka slikovna pika, ki ni prozorna, ne glede na barvo. Madeži, veliki le nekaj slikovnih pik, odpadejo. Vpisana širina je širina obrisane oblike, ne slike z robom vred. Če polje pustiš prazno, pride oblika široka 50 mm ali pa v svoji velikosti na papirju, če datoteka nosi ločljivost skeniranja, na primer 300 dpi.

Rezultat je 4 mm visoko skicirano telo, ki se od zgoraj bere tako kot slika. Obris znotraj drugega obrisa je izrezan, zato sredina črke O ostane odprta. Gumb {{ui:inspector.editSketch}} odpre njegove točke, {{ui:prop.sketchSilhouette}} pa luknje zapolni. Na enak način se obriše SVG, v katerem je samo ena slika PNG ali JPG. Vse možnosti uvoza so v poglavju [Uvoz](/navodila/datoteke-in-shranjevanje.html#uvoz).

## Katere slike se lepo obrišejo?

Obrisovanje sledi kontrastu, ne vsebini: vidi temno in svetlo ali prozorno in neprozorno. Temna, zapolnjena oblika na enotnem svetlem ozadju se obriše čisto, fotografija obraza pa na ta način ne postane relief.

| Slika | Kaj naredi uvoz | Bolje |
| --- | --- | --- |
| Črn logotip ali risba na belem | Čist obris | Uvozi brez sprememb |
| Bela oblika na črnem | Oblika postane svetli del | Uvozi brez sprememb |
| Barvni logotip v PNG s prozornim ozadjem | Vsaka vidna slikovna pika, ne glede na barvo | Uvozi brez sprememb |
| Rumeno ali svetlo sivo na belem | Nič za obrisati: oboje je svetlejše od 50 % | Skica, {{ui:sketch.traceObject}} |
| Fotografija predmeta na enotnem ozadju | Samo njegovi temni deli | Skica, {{ui:sketch.traceObject}} |
| Oblika pred razgibanim ozadjem | Zmešnjava obrisov | Skica, {{ui:sketch.traceLasso}} |
| Majhna ali zamegljena slika | Hrapav, valovit rob | Večja, ostrejša slika |

Nekaj sto slikovnih pik v širino da gladek rob, več kot 1000 po daljši stranici pa ne doda ničesar, saj urejevalnik sliko najprej pomanjša na to mero. Če oblika zapolni 1000 slikovnih pik široko sliko in pride 50 mm široka, meri ena slikovna pika 0,05 mm, zato mora biti črta široka približno 16 slikovnih pik, da se natisne 0,8 mm široka, kar sta dva prehoda šobe 0,4 mm.

Oblike raje zapolni, kot da jih rišeš s tanko črto: krog, narisan s tankim pisalom, se obriše kot dva obrisa tik drug ob drugem, torej kot tanka stena. Otroško risbo pobarvaj z debelim flomastrom ter jo fotografiraj ali skeniraj pri enakomerni svetlobi, saj je tudi senca čez papir temna. Sken s 300 dpi pride v svoji velikosti na papirju.

## Kako sliko obrišeš v skici?

Skica obriše s krivuljami in oglišči namesto s kratkimi ravnimi koščki, kakršne naredi uvoz, obris pokaže, preden ga sprejmeš, in ti pusti izbrati, kaj šteje za obliko.

1. Zgoraj preklopi s {{ui:editor.modeGeometry}} na {{ui:editor.modeSketch}} in klikni {{ui:sketch.extrude}}.
2. Klikni {{ui:sketch.addImage}} ali pritisni [[Ctrl]]+[[I]] in izberi sliko. Poleg PNG in JPG sprejme tudi WebP, GIF in BMP.
3. Sliki daj velikost, ki naj jo ima del: povleci jo za vogale, vpiši širino v polje {{ui:sketch.imageWidth}} ali klikni {{ui:sketch.calibrateImage}}, klikni dve točki z znano razdaljo in vpiši pravo razdaljo.
4. V nastavitvah slike klikni {{ui:sketch.traceImage}}. Obris se pokaže v rdečem čez sliko, oglate točke so oglišča, okrogle gladke točke.
5. Pod {{ui:sketch.tracePart}} preveri izbiro: {{ui:sketch.traceDark}}, {{ui:sketch.traceLight}}, {{ui:sketch.traceObject}} ali {{ui:sketch.traceLassoOnly}}.
6. Nastavitve iz naslednje preglednice spreminjaj, dokler se rdeča črta ne ujema s sliko.
7. Klikni {{ui:sketch.traceApply}} in nato {{ui:sketch.finishSketch}}. Telo je visoko 10 mm; to spremeniš v polju {{ui:prop.height}}.

Obrisovanje se začne z delom, ki ni ozadje; barvita slika na enakomernem ozadju se začne kot {{ui:sketch.traceObject}}, brez lukenj. {{ui:sketch.traceApply}} postavi obrise natanko tja, kjer leži slika, v njeni velikosti, zasuku in obrezu, zato sliki velikost določi prej. Obrisi postanejo navadne točke skice, že izbrane, [[Ctrl]]+[[Z]] pa jih v enem koraku vzame nazaj. Tudi skica bere največ 1000 slikovnih pik po daljši stranici slike, obrez pa se izreže iz njih: če je oblika le majhen del velike fotografije, datoteko obreži, preden jo dodaš.

## Kaj naredijo nastavitve obrisovanja?

| Nastavitev | Razpon in začetek | Kaj naredi |
| --- | --- | --- |
| {{ui:sketch.traceThreshold}} | 2 do 98 %, začne tam, kjer se slika razdeli na temno in svetlo | Kje temno preide v svetlo; pri možnosti {{ui:sketch.traceObject}}, kako jasno se mora barva ločiti od barve na robu slike |
| {{ui:sketch.tracePoints}} | Od najmanj do največ, kolikor jih slika dopušča; začne blizu slike | Manj točk da bolj gladke krivulje, več jih sledi vsaki izboklini |
| {{ui:sketch.traceCorners}} | 10° do 180°, na začetku 45° | Ostrejši prelom postane oglišče; pri 180° oglišč ni |
| {{ui:sketch.traceSpeck}} | Od 0 do desetine krajše stranice slike, v mm; na začetku nekaj slikovnih pik | Odstrani prah, šum in zablodele pike |
| {{ui:sketch.traceHoles}} | Vklopljeno; izklopljeno, če se obrisovanje začne kot {{ui:sketch.traceObject}} | Ohrani sredino črke A ali O |
| {{ui:sketch.traceAreaTolerance}} | 1 do 50 %, na začetku 12 % | Kako podobne morajo biti barve izbrane ploskve |

Pod drsnikom {{ui:sketch.tracePoints}} piše, koliko točk in oglišč ima obris ta hip. Obrisi, ki ležijo tako blizu, da bi se grobe krivulje prekrižale, sami dobijo več točk, kartica pa te na to opozori. Vse kontrole opisuje poglavje [Slika kot predloga](/navodila/skice.html#slika-kot-predloga).

## Kako počistiš obrisano sliko?

Večino čiščenja opraviš pred klikom na {{ui:sketch.traceApply}}, ko je obris še predogled:

- **Prah in šum JPG:** dvigni {{ui:sketch.traceSpeck}}, dokler pike ne izginejo.
- **Okno, oko ali reža, ki naj ostane odprta:** klikni {{ui:sketch.tracePickAreas}} in nato ploskev na sliki. Ploskev podobne barve okoli mesta se obriše kot luknja. Ploskev, ki sega do roba slike, je ozadje, zato je urejevalnik ne vzame.
- **Luknja, ki je ne želiš:** luknje in izbrane ploskve so naštete pod {{ui:sketch.traceList}}. Pokaži na eno, da jo vidiš na sliki, ✕ jo odstrani, z izključenim {{ui:sketch.traceCut}} pa postane pomožna črta namesto luknje.
- **Senca, zraščena z obliko:** klikni {{ui:sketch.traceTrim}} in klikaj oglišča okoli sence. Klik na prvo oglišče ali [[Enter]] jo zapre, [[Esc]] jo zavrže.
- **Oblika pred razgibanim ozadjem:** klikni {{ui:sketch.traceLasso}} in klikaj približno ob robu oblike; med dvema klikoma črta sama najde rob. Vsak laso nastaviš na {{ui:sketch.traceRegionAdd}} ali {{ui:sketch.traceTrim}}, {{ui:sketch.traceLassoOnly}} pod {{ui:sketch.tracePart}} pa naredi obliko samo iz lasa.

Po kliku na {{ui:sketch.traceApply}} je obris iz navadnih točk skice. Izberi tri ali več točk ob nazobčanem delu in klikni {{ui:sketch.curveThroughPoints}}, da skoznje položiš eno gladko krivuljo, posamezne točke pa odstrani z orodjem {{ui:sketch.refine}}.

## Kako nastaviš pravo velikost?

- **Pred uvozom:** vpiši širino v polje {{ui:import.svgWidth}}. Če poznaš višino, odkljukaj {{ui:import.svgSizeAsHeight}}, za več slik v isti velikosti pa {{ui:import.svgSizeKeep}}; brez te kljukice število velja samo za en uvoz.
- **Iz skena:** PNG ali JPG, ki nosi pravo ločljivost skeniranja, ob praznem polju pride v svoji velikosti na papirju. Ločljivosti zaslona, kot sta 72 in 96 dpi, o velikosti ne povedo ničesar, zato taka slika pride široka 50 mm.
- **Po uvozu:** klikni številko širine ob delu, vpiši novo širino in pritisni [[Shift]]+[[Enter]] ali pa prej odkljukaj {{ui:inspector.keepProportions}}. Globina in višina se spremenita sorazmerno, zato višino nato nastavi znova.
- **V skici:** sliki določi velikost pred klikom na {{ui:sketch.traceApply}}, z gumbom {{ui:sketch.calibrateImage}}, če na njej poznaš kakšno razdaljo, na primer ravnilo, ki si ga pred fotografiranjem položil ob tablo.

## Kako debela naj bo tabla ali značka?

Za tiskalnik FDM s šobo 0,4 mm in plastmi po 0,2 mm:

| Del | Višina | Zakaj |
| --- | --- | --- |
| Samostoječa tabla ali logotip | 3 do 5 mm | Dovolj toga, da stoji ali visi |
| Dvignjen logotip na plošči | Plošča 2 do 3 mm, logotip 1 do 1,5 mm | Jasno izstopa, prostor za menjavo barve |
| Značka ali obesek z gumbom {{ui:nameTag.makeLayers}} | 1,2 + 1,2 + 3 mm, skupaj 5,4 mm | Slika na vrhu, rob povsod 1,5 mm širši, plošča 3 mm širša |
| Šablona | 0,8 do 1,2 mm | Leži ravno pod čopičem |
| Modelček za piškote | Stena 1,2 mm, visok 15 mm | Čisto reže in ostane tog |
| Najtanjša črta na sliki | Široka vsaj 0,8 mm | Dva prehoda šobe |

Za značko ali obesek izberi obrisano telo in na vrhu njegovih nastavitev klikni {{ui:nameTag.makeLayers}}: slika ostane na vrhu, pod njo leži isti obris, povsod 1,5 mm širši, v drugi barvi, spodaj pa 3 mm debela plošča brez lukenj. {{ui:nameTag.keyring}} doda luknjo za obroček. Lahko pa začneš z obliko {{ui:shape.iconTag}} pod {{ui:library.section.lettering}}: klikni {{ui:iconTag.browse}}, izberi PNG ali JPG, pod {{ui:iconTag.part}} izberi del slike in v polje {{ui:iconTag.width}} vpiši širino, na začetku 36 mm. Luknjo za obroček in barve opisuje vodič [Kako narediš obesek za ključe z imenom](/vodici/obesek-za-kljuce-z-imenom.html), vse nastavitve pa poglavje [Simbolne oznake](/navodila/besedilo.html#simbolne-oznake).

## Kako ohraniš luknje v črkah?

Uvoz jih ohrani sam: obris, ki leži znotraj drugega, je izrezan, zato sredine črk A, B, O in R ostanejo odprte. V skici pusti {{ui:sketch.traceHoles}} vklopljeno. Na končanem telesu jih {{ui:prop.sketchSilhouette}} zapolni, kadar želiš polno obliko, na primer za podlago.

Kaj luknje potrebujejo naprej, je odvisno od dela:

- **Tabla ali dvignjen logotip:** nič; luknja gre preprosto skozi črko. Plošča pod logotipom in vgravirana različica delujeta enako kot pri SVG, kot opisuje vodič [SVG v STL](/vodici/svg-v-stl-logotip-v-3d-model.html#dodaj-plosco-ali-naredi-sablono-in-modelcek-za-piskote).
- **Šablona:** črke so izrezane iz plošče, zato bi sredina črke O izpadla. {{ui:stencilBridges.title}} v skupini {{ui:editor.section.splitShape}} doda mostičke, ki jo držijo.
- **Modelček za piškote:** izberi obrisano telo, klikni {{ui:editor.tool.cookieCutter}} in nato {{ui:cookieCutter.apply}}. Sredina črke O dobi notranjo steno ({{ui:cookieCutter.part.innerWalls}}). Nastavitve so v vodiču [Kako narediti modelček za piškote s 3D tiskalnikom](/vodici/modelcki-za-piskote-3d-tisk.html).
- **Značka z gumbom {{ui:nameTag.makeLayers}}:** spodnja plošča nima lukenj, zato so sredine črk spodaj zaprte.

## Kako izvoziš model kot STL ali 3MF?

1. Klikni {{ui:editor.export}} ali pritisni [[Ctrl]]+[[E]].
2. Za tisk v eni barvi izberi **STL**, za vsako plast značke v svoji barvi pa **3MF**.
3. Klikni **Izvozi STL** (ali **Izvozi 3MF**) ali pa pritisni **Pošlji v 3DnaKlik**, da se model odpre v takojšnji ponudbi 3DnaKlik. Nič ni naročeno, dokler ne zaključiš nakupa.

Tabla ali značka se tiska ravno na podlagi, s sprednjo stranjo navzgor, in ne potrebuje podpor. Kateri format izbrati za kateri tisk, piše v vodiču [STL ali 3MF ali STEP](/vodici/stl-ali-3mf-ali-step.html).

## Kaj, če obris ne uspe?

| Težava | Rešitev |
| --- | --- |
| Uvoz ne najde ničesar za obrisati | Oblika je svetla kot ozadje, na primer rumeno na belem. Obriši jo v skici z možnostjo {{ui:sketch.traceObject}} ali jo prej potemni |
| Dobiš ploščo, iz katere je izrezana tvoja slika | Oblika zavzame več roba slike kot ozadje. Okoli nje pusti rob ali v skici izberi drugo možnost pod {{ui:sketch.tracePart}} |
| Prišli so prah in pike | Dvigni {{ui:sketch.traceSpeck}} |
| Sredine črk so zapolnjene | Vklopi {{ui:sketch.traceHoles}} ali izklopi {{ui:prop.sketchSilhouette}} |
| Ostri vogali so zaobljeni | Znižaj {{ui:sketch.traceCorners}} |
| Gladke krivulje imajo pregibe | Zvišaj {{ui:sketch.traceCorners}} ali zmanjšaj {{ui:sketch.tracePoints}} |
| Rob je stopničast in hrapav | Uporabi večjo, ostrejšo sliko, do 1000 slikovnih pik po daljši stranici |
| Senca je del oblike | Klikni {{ui:sketch.traceTrim}} in klikaj oglišča okoli nje |
| Barvni logotip je prišel kot eno telo | Obrisana slika je vedno eno telo. Uporabi {{ui:nameTag.makeLayers}} ali logotip uvozi kot SVG z enotnimi barvami: do 12 barv postane vsaka svoje telo |
| Tanke črte se lomijo ali izginejo | V končni velikosti naj bodo široke vsaj 0,8 mm |

## Pogosta vprašanja

### Lahko sliko ali fotografijo natisnem s 3D tiskalnikom?

Da, pot pa je odvisna od slike. Logotip, risba ali silhueta v tem urejevalniku postane obris z višino, pripravljen za izvoz v STL. Fotografija, ki jo želiš videti kot sliko, v generatorju litofanij 3DnaKlik postane litofanija. Predmet, ki si ga fotografiral, v AI 3D generatorju 3DnaKlik postane 3D model, ki ga nato natisne 3DnaKlik. Fotografija orodja na listu papirja pa z obliko {{ui:shape.toolInsert}} postane pladenj z ležiščem za vsako orodje, kot opisuje poglavje [Vložek za orodje](/navodila/navoji-in-mehanika.html#vlozek-za-orodje).

### Je ta pretvornik slike v STL brezplačen in ali se slika naloži na splet?

Je brezplačen in ne potrebuje računa. Slika se obriše v tvojem brskalniku in projekt ostane tam, na tvojem računalniku. Datoteka ga zapusti šele, ko pritisneš **Pošlji v 3DnaKlik**.

### Lahko v STL pretvorim besedilo brez slike?

Da, in obrisovanje sploh ni potrebno, saj črke pridejo naravnost iz pisave. Klikni {{ui:editor.addShape}}, pod {{ui:library.section.lettering}} izberi {{ui:shape.text}}, besedo vpiši v polje {{ui:prop.text}}, pod {{ui:prop.font}} izberi pisavo in nastavi {{ui:nameTag.letterSize}}, nato ga izvozi kot zgoraj. Za ime na obesku sledi vodiču [Kako narediš obesek za ključe z imenom](/vodici/obesek-za-kljuce-z-imenom.html).

### Katere vrste slikovnih datotek delujejo?

Uvoz obriše datoteke PNG in JPG ter SVG, v katerem je samo ena taka slika. Risba SVG s pravimi obrisi pride takšna, kot je: glej vodič [SVG v STL](/vodici/svg-v-stl-logotip-v-3d-model.html). V skici {{ui:sketch.addImage}} sprejme tudi WebP, GIF in BMP, zato jih lahko obrišeš tam. Vse drugo najprej shrani kot PNG.
