---
slug: modelcki-za-piskote-3d-tisk
title: Kako narediti modelček za piškote s 3D tiskalnikom
description: Kako narediti modelček za piškote s 3D tiskalnikom: obris iz oblike, imena ali slike, stena z rezilom in rob. Brezplačno v brskalniku, izvoz STL.
summary: Iz oblike, imena ali slike naredi modelček s tanko steno z rezilom in robom ter ga natisni brez podpor.
updated: 2026-12-11
time: 15 min
level: beginner
---

Modelček za piškote za 3D tisk narediš tako, da v brezplačnem 3DnaKlik 3D urejevalniku postaviš ali narišeš obris, ga izbereš in klikneš {{ui:editor.tool.cookieCutter}}. Orodje zgradi 1,2 mm debelo steno, ki se zgoraj zoži v ostro rezilo, raven rob za pritisk in stene okoli lukenj v obliki, vse pripravljeno za tisk brez podpor. Urejevalnik teče v brskalniku, brez namestitve in brez računa.

## Kako narediti modelček za piškote, korak za korakom

Zvezda je dober prvi modelček, saj ti ni treba ničesar risati:

1. Odpri [urejevalnik](/sl/) in klikni {{ui:dashboard.createDesign}}.
2. Klikni {{ui:editor.addShape}} in pod {{ui:library.section.decorative}} izberi {{ui:shape.star}}. Klikni na delovno ravnino, da jo postaviš.
3. {{ui:prop.starOuterSize}} nastavi na 70 mm, {{ui:prop.starInnerSize}} na 35 mm in {{ui:prop.starOuterFillet}} na približno 2 mm, da so kraki dovolj široki in zaobljeni in testo lepo spustijo.
4. Zvezda naj ostane izbrana in naj stoji na delovni ravnini. V skupini {{ui:editor.section.splitShape}} v orodni vrstici klikni {{ui:editor.tool.cookieCutter}}. Če je skupina zložena, pritisni [[Ctrl]]+[[K]] in vpiši „modelček“.
5. Nastavitve v majhnem oknu pusti, kot so, in klikni {{ui:cookieCutter.apply}}.

Zvezdo nadomesti sveženj z imenom {{ui:cookieCutter.name}}. Del {{ui:cookieCutter.part.wall}} je visok 15 mm in ima na vrhu 0,4 mm široko rezilo, del {{ui:cookieCutter.part.rim}} je visok 2 mm in 4 mm širši od stene, majhne {{ui:cookieCutter.part.fillets}} pa ju povezujejo. Modelček že stoji na robu, tako kot se bo tiskal. Če je urejevalnik zate nov, osnove razloži vodič [3D modeliranje za začetnike](/vodici/3d-modeliranje-za-zacetnike.html).

> **Hitrejša pot za preproste modelčke:** če želiš modelček iz imena, preproste oblike ali slike v približno minuti, ga [generator modelčkov za piškote 3DnaKlik](https://3dnaklik.si/sl/tools/cookie-cutter-generator) naredi brez modeliranja. Urejevalnik je za oblike, ki jih oblikuješ sam, sestaviš iz več delov ali jih želiš prilagoditi na desetinko milimetra.

## Kakšne mere naj ima modelček za piškote?

Te vrednosti se zanesljivo natisnejo s šobo 0,4 mm in režejo razvaljano testo, debelo 3 do 8 mm:

| Del | Privzeto v urejevalniku | Dober razpon | Zakaj |
| --- | --- | --- | --- |
| Stena | 1,2 mm | 1,2 do 1,6 mm | Približno tri linije šobe: toga, a dovolj tanka za rezanje |
| Rezilo | 0,4 mm | 0,4 do 1 mm | Ena linija šobe reže čisto, 1 mm je trpežnejši |
| Višina | 15 mm | 12 do 20 mm | Seže čez testo, prsti pa ostanejo zunaj |
| Rob | 4 mm širok, 2 mm visok | 3 do 6 mm širok | Drži steno ravno na podlagi in porazdeli pritisk dlani |
| Velikost piškota | – | 50 do 120 mm | Prilega se dlani in pekaču |
| Najmanjša podrobnost | – | vsaj 3 mm | V ožjih konicah in režah se testo trga ali obtiči |

Privzete vrednosti so že v teh razponih, zato prvi modelček ne potrebuje sprememb. Ostre notranje vogale zaobli, tanki kraki pa naj bodo široki vsaj 3 mm: drobnejše podrobnosti ostanejo v modelčku, ne na pekaču.

## Božični modelčki za piškote: zvezda, snežinka, smrečica

Knjižnica oblik ima dovolj osnov, da božični modelček sestaviš v nekaj minutah:

- **Snežinka:** zvezdi iz prvega primera nastavi {{ui:prop.starPoints}} na 6 in zaobli konice. Snežinke s tankimi kraki v knjižnici ni, tako tanki kraki pa tudi ne bi lepo rezali.
- **Srček in luna:** {{ui:shape.heart}} in {{ui:shape.crescent}} sta uporabna takoj.
- **Smrečica:** dodaj tri oblike {{ui:shape.polygon}}, nastavi {{ui:prop.sides}} na 3 in vklopi {{ui:prop.polygonFlat}}, da konica kaže stran od tebe. Naj bodo široke približno 60, 45 in 30 mm. Razporedi jih od največje spredaj do najmanjše zadaj, tako da se prekrivajo, in spredaj dodaj majhen {{ui:shape.box}} za deblo. Izberi vse štiri in klikni {{ui:editor.tool.cookieCutter}}.

## Iz česa še lahko narediš modelček?

Iz vsake zaprte oblike, ki stoji na delovni ravnini. Skica, uvožen SVG ali slika in ležeče besedilo dajo svoje natančne krivulje; druge oblike dajo obris, ki ga skoznje prereže delovna ravnina, deli, ki se prekrivajo, pa en skupni obris.

### Ime ali črke

1. Pod {{ui:library.section.lettering}} dodaj {{ui:shape.text}} in v polje {{ui:prop.text}} vpiši besedo.
2. Pod {{ui:prop.font}} izberi debelejšo pisavo, na primer Sans ali Rounded, in {{ui:nameTag.letterSize}} nastavi na 30 mm ali več, da je vsaka črka piškot, ki ga lahko dvigneš.
3. Izberi besedilo in klikni {{ui:editor.tool.cookieCutter}}, nato {{ui:cookieCutter.apply}}.

Vsaka črka dobi svojo steno, notranjost črke a ali e dobi {{ui:cookieCutter.part.innerWalls}}, {{ui:cookieCutter.part.bridges}} ob robu pa vse povežejo v en modelček. Obris je zrcaljen, zato se beseda na testu bere pravilno. Z enakimi nastavitvami besedila narediš tudi [obesek za ključe z imenom](/vodici/obesek-za-kljuce-z-imenom.html).

### Ime, vtisnjeno v piškot

Če želiš črke v srček le vtisniti, ne pa izrezati, besedilo nastavi kot {{ui:inspector.hole}}, ga postavi v srček, tako da stoji na delovni ravnini, izberi oboje in klikni {{ui:editor.tool.group}}. Odpri modelček in {{ui:cookieCutter.imprint}} nastavi na 3 mm. Pri 15 mm visoki steni in 5 mm debelem testu stene črk vtisnejo 2 mm globoko. Uporabi debele črke, visoke vsaj 15 mm.

### Risba ali slika

Lasten obris narišeš v skici: preklopi na {{ui:editor.modeSketch}}, izberi {{ui:sketch.extrude}}, nariši zaprt obris in klikni {{ui:sketch.finishSketch}}. Za sliko klikni {{ui:editor.import}}, pod {{ui:import.svgWidth}} vpiši širino piškota in izberi PNG ali JPG: urejevalnik sliko ob uvozu pretvori v obris. Najbolje deluje temna, zapolnjena oblika na svetlem ozadju, na primer otroška risba, pobarvana z debelim flomastrom. Za več nadzora jo obriši v skici, kot opisuje poglavje [Slika kot predloga](/navodila/skice.html#slika-kot-predloga).

## Kaj naredijo nastavitve modelčka?

Okno, ki se odpre z orodjem, določa, kako se modelček zgradi, in si tvoje izbire zapomni za naslednjič.

- **{{ui:cookieCutter.support}}:** privzeto so to {{ui:cookieCutter.support.bridges}}, prečke, široke 4 mm in visoke 3 mm, po dve za vsako notranjo steno. {{ui:cookieCutter.support.plate}} namesto njih zapolni ves obris na strani, na katero pritiskaš: modelček je trdnejši na podlagi, a testa ne moreš iztisniti od zadaj. {{ui:cookieCutter.plate}}: na začetku 1 mm, od 0,4 do 5 mm.
- **{{ui:cookieCutter.fillet}}:** 45° poševnine ob vznožju sten, da se tanki deli ne odlomijo: privzeto 1 mm, od 0 do 3 mm.
- **{{ui:cookieCutter.imprint}}:** 0 notranjost izreže, do 12 mm nižje stene jo le vtisnejo. Nižje notranje stene so zgoraj ravne.
- **{{ui:cookieCutter.mirror}}:** privzeto vklopljeno.

Debelino stene, višino, rob in rezilo nastaviš pozneje, za vsak del posebej. Dvakrat klikni modelček ali klikni {{ui:group.edit}}, izberi del {{ui:cookieCutter.part.wall}} in spremeni {{ui:prop.sketchLineWidth}} (debelina stene), {{ui:prop.sketchCuttingEdge}} (0 za raven vrh) ali {{ui:prop.height}}. Pri robu se {{ui:prop.sketchLineWidth}} meri od obrisa, zato privzetih 5,2 mm pomeni 1,2 mm stene in 4 mm roba. Ko končaš, klikni {{ui:group.done}}. Orodje je v celoti opisano v [navodilih](/navodila/telesa-in-luknje.html#presek).

## Kako natisniti modelček za piškote

1. Klikni {{ui:editor.export}} ali pritisni [[Ctrl]]+[[E]].
2. Izberi **STL** in klikni **Izvozi STL** ali pa pritisni **Pošlji v 3DnaKlik**, da se modelček odpre v takojšnji ponudbi 3DnaKlik. Nič ni naročeno, dokler ne zaključiš nakupa.
3. V rezalniku pusti modelček z robom navzdol, kot ga je postavil urejevalnik. Podpor ne potrebuje, navadno tudi ne obroča za boljši oprijem (brim), saj ima dovolj široko vznožje.

Najpogostejša izbira je PLA: je tog, preprost za tisk in pri plasteh 0,2 mm da čisto rezilo. Če modelčka ne želiš oblikovati sam, ima 3DnaKlik tudi [že natisnjene modelčke za piškote](https://3dnaklik.si/sl/modelcki-za-piskote).

## So 3D natisnjeni modelčki za piškote varni za hrano?

Ne brez previdnosti. Natisnjen del je zgrajen iz plasti, testo pa se ujame v drobne žlebove med njimi, ki jih niti krtačka ne očisti povsem. Natisnjen modelček imej zato za občasno uporabo:

- Takoj po peki ga ročno umij v mlačni vodi z detergentom in ga pusti, da se posuši.
- Ne daj ga v pomivalni stroj: PLA se zmehča že pri približno 55 do 60 °C in modelček se zvije.
- Uporabi filament, ki se prodaja kot certificiran za stik z živili. 3DnaKlik svoje modelčke tiska iz PLA Pure, katerega surovina ima certifikat za stik z živili po uredbi EU 10/2011; certifikat velja za material, ne za natisnjen izdelek.

## Pogosta vprašanja

### Zakaj je obris modelčka zrcaljen?

Modelček natisneš na robu in ga za rezanje obrneš, zato je oblika na testu zrcalna slika natisa. Urejevalnik obris zato že vnaprej zrcali, da beseda ali logotip prideta iz testa pravilno obrnjena.

### Zakaj ima modelček raven vrh namesto rezila?

To ti pove sporočilo, ko ima obris stopnice, prekratke za 45° posnetje rezila, kar se zgodi pri zelo majhnih ali nazobčanih obrisih. Obris zgladi in modelček zgradi znova ali pa pri steni pod {{ui:inspector.properties}} poskusi drugo vrednost za {{ui:prop.sketchCuttingEdge}} ali {{ui:prop.sketchLineWidth}}.

### Urejevalnik pravi, da ima obris preveč točk. Kaj zdaj?

Obris z več kot 6000 točkami urejevalnik zavrne, kar se zgodi pri podrobni mreži ali sliki z veliko šuma. Sliko obriši v skici in zmanjšaj število pod {{ui:sketch.tracePoints}} ali pa začni s preprostejšo obliko.
