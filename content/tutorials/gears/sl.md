---
slug: zobniki-za-3d-tisk
title: Zobniki za 3D tisk: generator zobnikov v brskalniku
description: Generator zobnikov v brskalniku: čelni, poševni in puščični zobniki, notranji zobniki in zobate letve po modulu, z medosnim razmikom in zračnostjo.
summary: Nastavi število zob in modul, postavi zobnika na pravi medosni razmik, preveri, ali se ujemata, in ju natisni.
updated: 2026-12-11
time: 15 min
level: intermediate
---

Zobnike za 3D tisk narediš z obliko {{ui:shape.gear}} v brezplačnem 3DnaKlik 3D urejevalniku, ki deluje kot generator zobnikov: vpišeš število zob in modul, pa dobiš čelni, poševni, puščični ali stožčasti zobnik, notranji zobnik ali zobato letev z evolventnimi zobmi in zračnostjo za tisk. Urejevalnik ti pove tudi, kako daleč narazen morata stati zobnika, da se ujemata. Teče v brskalniku, brez računa.

## Kako narediš dva zobnika, ki se ujemata?

Ta par ima prestavno razmerje 2 : 1: zobnik z 12 zobmi poganja zobnik s 24 zobmi, oba s privzetim modulom 2.

1. Odpri [urejevalnik](/sl/) in klikni {{ui:dashboard.createDesign}}.
2. Klikni {{ui:editor.addShape}}, pod {{ui:library.section.mechanics}} izberi {{ui:shape.gear}} in klikni na delovno ravnino, da ga postaviš. Dobiš {{ui:gear.spur}} z evolventnimi zobmi ({{ui:prop.gearProfile}}: {{ui:gear.profileInvolute}}): 12 zob, modul 2, premer 28 mm, višina 6 mm in središčna luknja 6 mm.
3. Na enak način dodaj še en zobnik in mu pod {{ui:inspector.properties}} nastavi {{ui:prop.teeth}} na 24. Zraste na premer 52 mm: modul ostane, velikost pa sledi številu zob.
4. Izberi manjši zobnik in odpri njegovo kartico {{ui:inspector.position}}, kjer naj bo {{ui:inspector.positionFrom}} nastavljeno na {{ui:inspector.positionCentre}}. Za {{ui:prop.positionX}} in {{ui:prop.positionY}} vpiši 0.
5. Izberi večji zobnik ter za {{ui:prop.positionX}} vpiši 36, za {{ui:prop.positionY}} pa 0. Položaj je os zobnika, zato sta središči zdaj 36 mm narazen.
6. Klikni manjši zobnik, drži [[Shift]] in klikni še večjega. Polje z lastnostmi potrdi, da se par ujema pri medosnem razmiku 36 mm in da sta središči 36 mm narazen.
7. Poglej, kje se zobje srečajo. Če stoji zob na zobu namesto v vrzeli, izberi manjši zobnik in v kartici {{ui:inspector.rotation}} nastavi {{ui:prop.rotateZ}} na 15°: to je pol zoba, 180°, deljeno z njegovimi 12 zobmi.

Druga razmerja narediš z enakimi koraki; številke zanje so v tabeli nižje.

## Kdaj se dva zobnika ujemata?

Ujemati se morajo tri stvari:

- **Enak modul.** Modul je velikost zoba v milimetrih: delilni krog meri modul × število zob, zunanji premer pa modul × (število zob + 2). Zobniki z istim modulom imajo enako velike zobe, ne glede na to, koliko jih je. Pri diametralnem koraku (DP) je modul 25,4, deljeno z DP.
- **Enak pritisni kot in enaka oblika zoba.** {{ui:prop.gearPressureAngle}} je naklon boka zoba: privzeto 20°, kot pri večini kupljenih zobnikov. {{ui:gear.profileInvolute}} se ujema le z evolventnim zobnikom, {{ui:gear.profileRound}} le z okroglim; {{ui:gear.profileSimple}} so ravni zobje, le za videz.
- **Pravi medosni razmik.** Pri dveh čelnih zobnikih je modul × (zobje + zobje) / 2. Urejevalnik vsak zobnik nariše po njegovem modulu, zato je razmik edino, kar ostane tebi.

Prestavno razmerje je večje število zob, deljeno z manjšim. Zobnik z 12 zobmi, ki poganja zobnik s 36 zobmi, ga vrti trikrat počasneje in s približno trikratnim navorom, manj trenja.

Poševni in puščični zobniki imajo še četrto pravilo: enak {{ui:prop.helixAngle}}, pri enem zobniku pozitiven, pri drugem negativen. Urejevalnik pri dveh izbranih zobnikih primerja le modula, ne pa pritisnega kota ali kota vijačnice, zato ta dva uskladi sam.

## Kolikšen je medosni razmik pri pogostih parih zobnikov?

Posebnega kalkulatorja za zobnike ne potrebuješ. Pri privzetem modulu 2 je medosni razmik v milimetrih kar vsota obeh števil zob, pri drugem modulu pa to vsoto pomnožiš s polovico modula. Pri modulu 1,5 stojita zobnika z 12 in 24 zobmi 27 mm narazen.

| Zobje | Razmerje | Medosni razmik | Zunanja premera |
| --- | --- | --- | --- |
| 12 in 12 | 1 : 1 | 24 mm | 28 in 28 mm |
| 12 in 24 | 2 : 1 | 36 mm | 28 in 52 mm |
| 17 in 34 | 2 : 1 | 51 mm | 38 in 72 mm |
| 20 in 30 | 1,5 : 1 | 50 mm | 44 in 64 mm |
| 12 in 36 | 3 : 1 | 48 mm | 28 in 76 mm |
| 15 in 45 | 3 : 1 | 60 mm | 34 in 94 mm |
| 12 in 60 | 5 : 1 | 72 mm | 28 in 124 mm |

Tabela velja za evolventne zobe pri modulu 2. Z obliko zoba {{ui:gear.profileRound}} se zobniki ujemajo pri enakih razmikih, a so zobje nižji, zato je zunanji premer modul × (število zob + 1,2).

Pogonski zobnik z manj kot približno 17 zobmi deluje, vendar urejevalnik bokov pri vznožju ne podreže, kot bi to naredilo orodje za rezkanje zobnikov, zato se lahko zelo majhen zobnik tam rahlo drgne. Za veliko razmerje uporabi dve stopnji: dvakrat 12 na 36 da 9 : 1, noben zobnik pa ni širši od 76 mm, medtem ko bi en sam par 12 na 108 potreboval zobnik s premerom 220 mm.

## Kako pred tiskom preveriš, ali se zobnika ujemata?

Ko sta izbrana oba zobnika, polje z lastnostmi pokaže medosni razmik, pri katerem se ujemata, in kako daleč narazen sta zdaj. Če se številki razlikujeta, ponudi dve rešitvi:

- **{{ui:inspector.gearPairFitApply}}** pusti oba zobnika, kjer sta, in obema nastavi modul, pri katerem se tam ujemata; zobje, višina in središčna luknja ostanejo. To uporabi, kadar sta gredi že določeni: zobnika z 12 in 36 zobmi na gredeh 50 mm narazen dobita modul 2,08. To ni standardna velikost, a za dva natisnjena zobnika je povsem v redu.
- **Gumb za vsak zobnik, ki se začne z „Obdrži“,** ta zobnik pusti takega, kot je, drugemu da njegov modul in ga premakne po premici med središčema na razdaljo, pri kateri se ujemata. Tako prilagodiš tudi verigo zobnikov, par za parom, vsakič z zobnikom, ki je že na mestu.

Noben od gumbov zobnika ne zavrti. Zato pusti oba izbrana in v skupini {{ui:editor.group.combine}} klikni {{ui:editor.tool.clearance}}:

- Rdeče {{ui:clearance.kind.overlap}} pomeni, da stoji zob na zobu. Enega od zobnikov zavrti okoli Z za 180°, deljeno z njegovim številom zob, in preverjanje ponovi.
- Par, ki se ujema, prekrivanja nima. Njegova najožja reža, med boki zob, izhaja iz zračnosti in je precej ožja od 0,3 mm, s katerimi se začne {{ui:clearance.threshold}}, zato je par na seznamu označen kot {{ui:clearance.kind.tight}}. Ta meja je mišljena za dele, natisnjene v enem kosu; za zobnike, ki jih natisneš posebej, je ozka reža prava.

Seznam podrobno razloži poglavje navodil [Preverjanje zračnosti](/navodila/merjenje-in-opombe.html#preverjanje-zracnosti).

## Kaj naredijo nastavitve zobnika?

| Nastavitev | Začetna vrednost | Razpon |
| --- | --- | --- |
| {{ui:prop.teeth}} | 12 | 6 do 500 |
| {{ui:prop.gearModule}} | 2 | 0,3 do 10 |
| {{ui:prop.gearPressureAngle}} | 20° | 14,5° do 30° |
| {{ui:prop.gearBacklash}} | 0,2 mm | 0 do polovice modula, največ 2 mm |
| {{ui:prop.helixAngle}} | 22,5° pri poševnem in puščičnem zobniku | −45° do 45° |
| {{ui:prop.centerHole}} | 6 mm | do treh četrtin vznožnega kroga |
| {{ui:prop.height}} | 6 mm | širina zobnika, poljubna |

Velikost določata število zob in modul. {{ui:prop.width}} in {{ui:prop.length}} sta oba zunanji premer: če vpišeš katerega koli, se modul prilagodi, zobnik pa ostane okrogel in obdrži svoje zobe. Prosta je le višina.

{{ui:prop.gearBacklash}} velja za par: odvzame se zobem na delilnem krogu, vsakemu zobniku polovica. Obema zobnikoma daj enako vrednost, pa imata skupaj točno toliko zračnosti, kot si jo vpisal. 0,2 mm je dobro izhodišče za natisnjen par, 0 pa da natančen zobnik; če se natisnjen par zatika, zračnost pri obeh povečuj po 0,05 mm. Vsaka vrzel seže tudi četrtino modula globlje od vrhov zob drugega zobnika, pri modulu 2 torej 0,5 mm, zato vrhovi nikoli ne zadenejo dna.

## Katero vrsto zobnika potrebuješ?

{{ui:inspector.gearType}} na vrhu kartice {{ui:inspector.properties}} preklaplja med šestimi vrstami, modul pa ostane.

- **{{ui:gear.helical}}:** poševni zobje; njihov naklon, merjen na delilnem krogu, vpišeš pod {{ui:prop.helixAngle}}. Par potrebuje isti modul in isti kot, pri enem zobniku pozitiven, pri drugem negativen. Poševni zobnik potiska vstran vzdolž svoje osi, zato ga na gredi zadrži prislon ali obroček.
- **{{ui:gear.herringbone}}:** dve poševni polovici, nagnjeni v nasprotni smeri, kot puščica. Sili se izničita, zato zobnik nima osnega potiska in se sam centrira na gredi, kar sta za 3D tisk dve prednosti. Pravilo je enako: isti kot, nasprotna predznaka.
- **{{ui:gear.bevel}}:** evolventni zobje, ki se proti vrhu manjšajo. Gre za približek, ne za natančno izračunan par stožčastih zobnikov.
- **{{ui:gear.internal}}:** obroč z zobmi navznoter in 3 mm širokim vencem okoli njih (nastavitev {{ui:prop.gearRim}}). Zobnik z istim modulom teče v njem, če je njegovo središče modul × (zobje obroča − njegovi zobje) / 2 od središča obroča; tudi to razdaljo pove polje z lastnostmi. Za planetno gonilo velja: zobje obroča = zobje sončnega zobnika + 2 × zobje planeta. Sončni zobnik z 12 zobmi, planeti z 9 in obroč s 30 zobmi pri modulu 2 postavijo vsak planet 21 mm od središča, obroč pa meri 71 mm.
- **{{ui:gear.rack}}:** ravna letev, na kateri je vsak zob dolg π × modul, pri modulu 2 torej 6,28 mm. Razmika polje z lastnostmi tu ne pove: središče zobnika stoji število zob × modul / 2 pred delilno črto, ta pa leži en modul za vrhovi zob. Pri 12 zobeh in modulu 2 je to 10 mm pred vrhovi zob letve.

Notranji zobnik ali zobata letev, ki teče s poševnim zobnikom, dobi enak {{ui:prop.helixAngle}} kot ta zobnik, z istim predznakom.

## Kako zobnik nasadiš na gred motorja?

Pod {{ui:prop.centerHole}} je izbira {{ui:prop.boreShaft}}, ki izpolni izvrtino po podatkovnem listu treh pogostih motorjev: koračnih motorjev NEMA 17, 14 in 11 (gred 5 mm z eno ploskvijo, čez ploskev 4,5 mm), NEMA 23 (6,35 mm, čez ploskev 5,85 mm) in motorja 28BYJ-48 (5 mm z dvema ploskvama, 3 mm narazen).

Za drugo gred nastavi {{ui:prop.boreForm}} na {{ui:prop.boreFormD}} ali {{ui:prop.boreFormDoubleD}} in z risbe gredi vpiši mero {{ui:prop.boreFlatD}} ali {{ui:prop.boreFlatDoubleD}}. Ploskev leži v smeri +X, na desni strani zobnika, kakor je bil ustvarjen. Izvrtina v obliki črke D zobnik poganja prek ploskve, zato na gredi ne more zdrsniti, kot lahko zdrsne okrogla.

{{ui:prop.boreClearance}} doda prostor na vsaki strani, tudi ob ploskvah. Pri 0 je luknja natanko tako velika kot gred, kar se navadno natisne pretesno; z 0,1 do 0,2 mm zobnik zdrsne na gred. Za vmesni zobnik, ki se prosto vrti na zatiču, pusti okroglo izvrtino in vzemi zračnost za vrtljivi nased iz vodiča [Tolerance pri 3D tisku](/vodici/tolerance-3d-tisk-zracnost.html). Notranji zobnik in zobata letev središčne luknje nimata.

## Kaj pa Hirthovo ozobje in jermenica GT2?

Pod {{ui:library.section.mechanics}} sta še dva ozobljena dela, z enakimi izvrtinami za gredi motorjev.

{{ui:shape.hirth}} je disk z zobmi v obliki črke V na čelni strani. Obrnjena kopija se vanj zaskoči pri vsakem večkratniku enega zoba in se sama centrira: za tečaj, ki ga nastaviš pod kotom, glavo stativa ali gumb, ki se zaskoči na mestu. Začne s 24 zobmi (mogoče jih je od 6 do 90), zato se zaskoči na vsakih 15°, ima premer 40 mm, višino 10 mm in izvrtino 10 mm. {{ui:prop.hirthProfile}} preklopi iz {{ui:hirth.profileSymmetric}} na {{ui:hirth.profileSaw}}, ki v eno smer zdrsnejo, v drugo pa držijo kot zaskočka; {{ui:prop.hirthSteepFlank}} je od 45° do 90°. Za par ozobje podvoji, kopijo zavrti za 180° okoli X in jo postavi na prvo, dvignjeno za njeno višino manj {{ui:prop.hirthToothHeight}}.

{{ui:shape.pulley}} je za 2 mm zobati jermen GT2, kakršnega ima večina 3D tiskalnikov. Velikost določa število zob (10 do 200): privzetih 20 zob da zunanji premer 12,22 mm. Privzeta {{ui:prop.pulleyBeltWidth}} je 7 mm, za 6 mm širok jermen; prirobnici sta debeli 1 mm in segata 1,5 mm čez zobe, pesto je visoko 6 mm s premerom 12 mm, izvrtina pa meri 5 mm. Dve jermenici na istem jermenu imata razmerje svojih števil zob, tako kot zobnika.

## Kako natisneš zobnike?

Splošni nasveti za tisk FDM, ki jih prilagodi svojemu tiskalniku in materialu:

- **Tiskaj jih leže,** kot jih postavi urejevalnik. Vsak zob je tako narisan s polnimi linijami okoli obrisa, obremenitev pa teče vzdolž plasti in ne čeznje.
- **Modul naj bo pri šobi 0,4 mm vsaj 1.** Pri modulu 2 je zob na delilnem krogu debel približno 3 mm, pri modulu 1 približno 1,5 mm.
- **Nastavi vsaj 3 stene** (perimetre) v rezalniku, da so zobje iz polne plastike in ne iz polnila.
- **Izberi PLA ali PETG.** PLA je tog in natančen, primeren za modele in lahke pogone; PETG je žilavejši in manj krhek, boljši za zobnike pod obremenitvijo.
- **Pazi na prvo plast.** Razlezena prva plast („slonja noga“) na dnu zob povzroči, da se par zatika; odpravi jo kompenzacija slonje noge v rezalniku.
- **Najprej natisni tanek preizkus** in ga preizkusi na dveh zatičih v medosnem razmiku, šele nato veliko gonilo.

Nato klikni {{ui:editor.export}} ali pritisni [[Ctrl]]+[[E]] in izberi STL ali 3MF. Vse nastavitve opisuje poglavje navodil [Zobniki](/navodila/navoji-in-mehanika.html#zobniki), kako ohišju gonila dodaš luknje za vijake, pa pokaže vodič [Navoji za 3D tisk](/vodici/navoji-3d-tisk.html).

## Pogosta vprašanja

### Kateri modul je najboljši za 3D natisnjene zobnike?

Modul 2, ki ga urejevalnik nastavi sam, je s šobo 0,4 mm varna izbira: zobje so trdni in odpustijo manjše napake tiska. Za majhne mehanizme vzemi 1 ali 1,5, manj pa le s tanjšo šobo. Oba zobnika v paru potrebujeta enak modul.

### Kako izračunam medosni razmik dveh zobnikov?

Seštej števili zob, vsoto pomnoži z modulom in deli z 2: 2 × (12 + 24) / 2 = 36 mm. Za zobnik v notranjem zobniku števili odštej: modul × (zobje obroča − zobje zobnika) / 2. V urejevalniku izberi oba zobnika in polje z lastnostmi ti razmik pove samo.

### Koliko zračnosti potrebujejo natisnjeni zobniki?

Začni s privzetimi 0,2 mm pri obeh zobnikih; vsak odvzame polovico s svojih zob. Če se natisnjen par zatika, zračnost povečuj po 0,05 mm, največ do polovice modula. Pri 0 dobiš natančen zobnik brez zračnosti.

### Lahko zobnike izvozim v STEP za drug CAD program?

Da. Pod {{ui:editor.export}} izberi STEP: vsak zobnik se zapiše kot natančno telo z gladkimi evolventnimi boki. Le stožčasti zobnik s kotom vijačnice ali poševni zobnik, raztegnjen v oval, ostane mreža trikotnikov.
