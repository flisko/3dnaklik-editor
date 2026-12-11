---
slug: tecaj-sarnir-zaskocni-spoj-3d-tisk
title: Tečaj (šarnir) in zaskočni spoj za 3D tisk, ki delujeta takoj po tisku
description: Tečaj, natisnjen v enem kosu, in zaskočni spoj, ki se ne zlomi: zračnost za vsak gibljivi del, dolžina in upogib ročice ter preverjanje pred tiskom.
summary: Tečaj, ki se premika takoj, ko ga vzameš s plošče, zaskočna kljukica, ki se upogne brez loma, zračnost vsakega gibljivega dela in preverjanje pred tiskom.
updated: 2026-12-11
time: 20 min
level: intermediate
---

Tečaj (šarnir), ki se pri 3D tisku natisne v enem kosu, potrebuje okoli zatiča in med členki režo približno 0,4 mm, sicer se plasti zlepijo. Zaskočni spoj potrebuje ročico, ki je dovolj dolga in tanka, da se upogne čez zaskočko in ob korenu ne poči. Brezplačni 3DnaKlik 3D urejevalnik oboje naredi kot pripravljeni obliki z vgrajenimi režami in ju pred tiskom tudi preveri.

## Katere gibljive in zaskočne dele lahko narediš?

Vsi so že pripravljeni. Klikni {{ui:editor.addShape}}: {{ui:shape.hinge}} in {{ui:shape.dovetail}} sta pod {{ui:library.section.connections}}, {{ui:shape.snapFit}} in {{ui:shape.latch}} pa pod {{ui:library.section.enclosure}}. {{ui:editor.tool.flexi}} in {{ui:editor.tool.lid}} sta orodji za telo, ki ga že imaš. Vsak del začne z režo na stran:

| Del | Nastavitev | Začetna vrednost | Iz preizkusa ujemanja? |
| --- | --- | --- | --- |
| {{ui:shape.hinge}}, natisnjen v enem kosu | {{ui:prop.hingeClearance}} | 0,4 mm | Ne |
| {{ui:editor.tool.flexi}} | {{ui:flexi.clearance}} | 0,4 mm | Ne |
| {{ui:shape.snapFit}} | {{ui:prop.snapFitClearance}} | 0,2 mm | Da |
| {{ui:shape.dovetail}} | {{ui:prop.dovetailClearance}} | 0,2 mm | Da |
| {{ui:editor.tool.lid}} z možnostjo {{ui:lid.hinge}} | {{ui:lid.hingePinPlay}} | 0,2 mm | Da |
| {{ui:editor.tool.lid}} z možnostjo {{ui:lid.hinge}} | {{ui:lid.hingeGap}} | 0,3 mm | Ne |
| {{ui:editor.tool.lid}} z možnostjo {{ui:lid.latchStyle.snap}} | Nobena, stalna | 0,2 mm | Ne |
| {{ui:shape.latch}} ter {{ui:shape.hinge}} vrste {{ui:hinge.styleSnap}} | {{ui:lid.latchGrip}}, {{ui:prop.hingeSnapGrip}} | 0,3 mm ožje od zatiča | Ne |

Zadnja vrstica ni reža, ampak oprijem: sponka se odpre ožje od zatiča, zato se mora razpreti, ko jo natikaš, potem pa drži.

Deli, natisnjeni v enem kosu, obdržijo širše reže, ker je reža natisnjena. Deli, ki jih natisneš ločeno in sestaviš pozneje, potrebujejo manj in vzamejo zračnost tvojega tiskalnika, ko jo izmeriš. Za tesne, drsne in navojne nasede glej vodič [Tolerance pri 3D tisku](/vodici/tolerance-3d-tisk-zracnost.html).

## Kako deluje tečaj, natisnjen v enem kosu?

{{ui:shape.hinge}} se natisne kot dve krili, ki odprti ležita ravno na plošči, med njima pa se na isti osi izmenjujejo členki. Zatič zraste iz členkov zadnjega krila in teče skozi izvrtine v členkih sprednjega. Členkov je liho število, na začetku 5, zato je zadnje krilo na obeh koncih in zatič tam drži. Nič se ne sestavlja: tiskalnik zgradi zatič kar v njegovi izvrtini, plast za plastjo, z režo naokrog.

Ta reža je {{ui:prop.hingeClearance}} in je povsod, kjer se dela srečata: okoli zatiča, med sosednjima členkoma in tam, kjer se krilo konča pod členki drugega krila. Biti mora širša kot pri delih, natisnjenih ločeno. Pod zatičem leži reža med plastmi, okrogla spodnja stran zatiča pa se natisne nad njo, ne da bi na čem slonela, zato se malo povesi; ob plošči se v reže razleze še stisnjena prva plast. Preozka reža se zapre in tečaj pride iz tiskalnika kot en sam trden kos. Pri privzetih 0,4 mm, torej dveh plasteh po 0,2 mm, ga dobro nastavljen tiskalnik običajno sprosti že z majhnim zasukom.

Druga šibka točka je vrh vsake izvrtine: pri ležečem tisku je to previs, ki se povesi na zatič. {{ui:prop.hingeTeardrop}} da vsaki izvrtini na vrhu konico pod 45°, ki se natisne brez povešanja, nad njo pa ostane vsaj 0,8 mm členka.

## Kako narediš tečaj, ki se natisne v enem kosu?

1. [Odpri urejevalnik](/sl/), klikni {{ui:editor.addShape}} in pod {{ui:library.section.connections}} izberi {{ui:shape.hinge}}. Na začetku je dolg 40 mm, odprt širok 40 mm, členki pa imajo premer 8 mm.
2. Za svoj del nastavi {{ui:prop.hingeLength}}, {{ui:prop.hingeOpenWidth}} in {{ui:prop.hingeKnuckleDiameter}}.
3. Število členkov nastavi pod {{ui:prop.hingeKnuckles}}: liho, od 3 do 15.
4. {{ui:prop.hingePinDiameter}} pusti pri 3 mm in {{ui:prop.hingeLeafThickness}} pri 2 mm ali ju spremeni.
5. {{ui:prop.hingeClearance}} za prvi tisk pusti pri 0,4 mm. Nastaviš jo lahko od 0,1 do 1 mm v korakih po 0,05.
6. Obkljukaj {{ui:prop.hingeTeardrop}}.
7. {{ui:prop.hingeAngle}} pusti pri 0°: ravno, tako kot se tiska. 180° pomeni zaprto.

Izvrtina je zatič in dvakratna zračnost, pri zatiču 3 mm torej 3,8 mm. Tečaj natisni ležeč, tako kot se pokaže na plošči, brez podpor. Če se prvi zlepi, zračnost povečaj za 0,05 mm, če se maje, jo zmanjšaj. Za pritrditev nastavi {{ui:prop.hingeScrewHoles}} ali krili združi s svojimi deli, na primer s škatlo in njenim pokrovom.

## Katero vrsto tečaja izbrati?

{{ui:prop.hingeStyle}} ponuja pet možnosti:

| Vrsta | Kako deluje | Primerna za |
| --- | --- | --- |
| {{ui:hinge.stylePin}} | Natisnjen zatič na zadnjem krilu se vrti v izvrtinah sprednjega | Večino tečajev, natisnjenih v enem kosu |
| {{ui:prop.hingePinless}} | Izvrtina teče skozi vse členke, zatič vtakneš sam | Kos filamenta ali žice, ki je pri majhnem tečaju bolj gladek od natisnjenega zatiča |
| {{ui:hinge.styleCone}} | Stožci na vsakem drugem členku sedejo v vdolbine sosednjega | Ležeč tisk brez zatiča in brez mostu, ki bi se povesil |
| {{ui:hinge.styleLiftOff}} | Dva členka; zgornji je tulec, ki ga dvigneš z zatiča | Vrata in pokrove, ki jih snameš in spet natakneš |
| {{ui:hinge.styleSnap}} | Členki sprednjega krila so sponke, odprte zgoraj | Polovici, natisnjeni ločeno, ki se zaskočita skupaj |

Za kos filamenta kot zatič izberi {{ui:prop.hingePinless}}, {{ui:prop.hingePinDiameter}} nastavi na 1,75 mm in vklopi {{ui:prop.hingePinTight}}. Izvrtine zadnjega krila so potem na stran večje od zatiča le za polovico zračnosti, vsaj za 0,05 mm, zato filament ostane na mestu, sprednje krilo pa se na njem vrti s polno zračnostjo: pri privzeti vrednosti 0,2 in 0,4 mm.

Pri vrsti {{ui:hinge.styleSnap}} se sponke odprejo ožje od zatiča; za koliko, pove {{ui:prop.hingeSnapGrip}}, na začetku 0,3 mm, ob vhodu pa jih vodi posnetje pod 45°. Tečaj razdeli s klikom na {{ui:inspector.separateParts}}, obe polovici natisni ležeči brez podpor, polovico s sponkami položi na zatič, kot da bi bil tečaj zaprt, in pritisni, da zaskoči. Če sponka poči, oprijem zmanjšaj.

## Kako deluje zaskočni spoj?

Zaskočni spoj je kljukica na prožni ročici. {{ui:shape.snapFit}} v urejevalniku je konzolna, najpogostejša vrsta: ročica visi s podnožja, na prostem koncu pa ima zob. Kako daleč zob štrli, pove {{ui:prop.snapFitUndercut}}, na začetku 1 mm. Ko dela potiskaš skupaj, poševna spodnja stran zoba zdrsne čez zaskočko, majhno polico na drugem delu, in ročico odmakne za podrez. Ko zob polico preide, se ročica vrne, zgornja ploskev zoba pa se zatakne pod polico.

Kako se spoj obnaša, določata dva kota. {{ui:prop.snapFitLeadAngle}} se meri od smeri vstavljanja: na začetku je 30° in zob zdrsne noter lahko, manjši kot gre noter nežneje. {{ui:prop.snapFitRetainAngle}} velja za ploskev, ki drži: pri 90° drži trajno, pri 45° se da dela spet razstaviti.

Ali ročica zdrži, je odvisno od tega, koliko se ob korenu raztegne, ko se upogne. Urejevalnik to izračuna kot 1,5 × debelina × podrez ÷ dolžina², kar velja za ravno ročico enakomerne debeline, in rezultat pokaže pod {{ui:prop.snapFitThickness}}. PLA prenese do približno 2 %, PETG in ABS približno 4 %; nad tem panel opozori, da se bo ročica zlomila. Privzeta kljukica, visoka 16 mm, z ročico 1,6 mm in podrezom 1 mm se raztegne za približno 1,6 %.

## Kako narediš zaskočni spoj, ki se ne zlomi?

1. Klikni {{ui:editor.addShape}} in pod {{ui:library.section.enclosure}} izberi {{ui:shape.snapFit}}.
2. {{ui:prop.snapFitPart}} pusti na {{ui:snapFit.both}}: kljukica in zaskočka stojita tako, kot sedita zaskočeni, pokrov zgoraj.
3. Nastavi {{ui:prop.snapFitWidth}}, {{ui:prop.snapFitHeight}} in {{ui:prop.snapFitDepth}}. Na začetku so 8, 16 in 9 mm.
4. Nastavi {{ui:prop.snapFitThickness}} in {{ui:prop.snapFitUndercut}} ter pod debelino preberi raztezek.
5. {{ui:prop.snapFitClearance}} pusti pri 0,2 mm ali pri zračnosti tvojega tiskalnika.
6. Podnožje kljukice postavi pod pokrov, hrbet zaskočke pa na notranjo stran stene škatle.
7. Klikni {{ui:inspector.separateParts}}, nato kljukico združi s pokrovom, zaskočko pa s škatlo.

Najmočnejši vzvod je dolžina, saj raztezek pada s kvadratom dolžine ročice. Če privzeto kljukico narediš 20 mm visoko namesto 16, se raztegne le za približno 0,9 %; z ročico 2,4 mm pri 16 mm pa za 2,4 %, kar je za PLA preveč. {{ui:prop.snapFitFoot}}, 1,6 mm, je plošča, s katere visi ročica, zaokrožitev tam, kjer ročica izstopi iz nje, pa varuje koren pred pokanjem. Drži podrez; zračnost, torej reža nad zobom in ob ročici, mu le da prostor.

Enako pomembna je lega na plošči. Če lahko, natisni ročico ležečo, da se upogiba vzdolž natisnjenih linij. Pokončna ročica se upogiba na stikih med plastmi, ki so najšibkejše mesto vsakega tiska, in tam se najprej zlomi. PETG odpusti več kot PLA.

## Kako dobi pokrov tečaj, zaskočne kavlje ali zaponke?

Orodje {{ui:editor.tool.lid}} jih vgradi v pokrov za odprto škatlo; ves pokrov opisuje vodič [Kako narediti škatlo s pokrovom](/vodici/skatla-s-pokrovom-3d-tisk.html). To so deli, ki se gibljejo ali zaskočijo:

- {{ui:lid.hinge}}: členki se izmenjujejo na škatli in pokrovu, skozi vse pa teče luknja za zatič. {{ui:lid.hingePin}} 1,75 mm sprejme kos filamenta; za debelejši zatič, natisnjen posebej, obkljukaj {{ui:lid.hingePrintPin}}. {{ui:lid.hingePinPlay}}, 0,2 mm, je prostor zatiča v luknjah pokrova; luknje škatle dobijo polovico, vsaj 0,05 mm, zato filament ostane na mestu. {{ui:lid.hingeGap}}, 0,3 mm, je prostor med členki. {{ui:lid.hingeTeardrop}} je na začetku vklopljen.
- {{ui:lid.hingeSnap}}: pri {{ui:lid.hingeStyle}} {{ui:lid.hingeStyle.outside}} se zatič natisne na členke škatle, členki pokrova pa so odprte sponke. Pokrov drži pokonci, ga od zgoraj postavi na zatič in pritisni, da zaskoči. Vzemi zatič s premerom vsaj 3 mm.
- {{ui:lid.latchStyle.snap}}: pod {{ui:lid.latches}} se zaskočni kavlji natisnejo skupaj s pokrovom in zaskočijo pod zaskočko na steni pod robom. {{ui:lid.snapUndercut}} je na začetku 1 mm, ročica pa je dovolj dolga, da se raztegne največ za 1,5 %: vsaj 8 mm, pri privzetem spodrezu 13 mm.
- {{ui:lid.latchStyle.clip}}: sponka čez dva zatiča, kot na pokrovu baterije fotoaparata. {{ui:lid.latchInPlace}} vsako sponko natisne kar na njenem zatiču, dovolj ohlapno, da se vrti.

Za enako sponko na kateri koli škatli vzemi obliko {{ui:shape.latch}}: sponka 12 mm na zatičih 3 mm, {{ui:lid.latchGrip}} 0,3 mm. Sponka, narejena za eno, ustreza drugi, če se širina in oprijem ujemata.

## Kako narediš flexi člene in drsni lastovičji rep?

Orodje {{ui:editor.tool.flexi}} v skupini {{ui:editor.section.splitShape}} razreže ploščato telo na člene in na vsakem rezu doda zgib, natisnjen v enem kosu: ribo, kačo ali zmaja, ki se premika takoj, ko ga vzameš s plošče. Vsak zgib je pokončen členek, na sredini širši kot na koncih, okoli njega pa je ležišče z režo, ki jo določa {{ui:flexi.clearance}}, na začetku 0,4 mm. Vse poševnine so pod 45°, zato se natisne brez podpor. {{ui:flexi.swing}} je na začetku 30°; če {{ui:flexi.bend}} nastaviš na {{ui:flexi.bend.fold}}, se členi upogibajo gor in dol, na začetku za 45°. Kjer je zgib, naj bo telo visoko približno 6 mm in široko 12 mm; tečaj za upogib potrebuje vsaj 3,5 mm višine. Izberi telo, nastavi vrednosti in klikni {{ui:flexi.apply}}. Prvi tisk z dvema ali tremi zgibi pokaže, ali zračnost ustreza tvojemu tiskalniku.

{{ui:shape.dovetail}} brez vijakov spoji dva ploščata natisnjena dela: zatakneta se drug v drugega in narazen gresta le s potiskom vstran. Na začetku je na širokem koncu širok 30 mm, dolg 20 mm in visok 10 mm. Rep kopiraj, kopijo spremeni v {{ui:inspector.hole}} in jo združi z drugim delom: kot luknja se na vsaki strani poveča za vrednost {{ui:prop.dovetailClearance}}, na začetku 0,2 mm, zato rep zdrsne noter, ne da bi se zagozdil.

## Katere zračnosti sledijo preizkusu ujemanja?

Preizkus ujemanja izmeri zračnost tvojega tiskalnika: najožjo režo, v kateri se zatič, natisnjen posebej, še vrti v luknji, prav tako natisnjeni posebej. Odpri {{ui:editor.workspaceSettings}}, pojdi na {{ui:workspace.workplane}}, klikni {{ui:workspace.fitTestMake}}, preizkus natisni in rezultat vpiši pod {{ui:workspace.printerPlay}}. Vodič [Tolerance pri 3D tisku](/vodici/tolerance-3d-tisk-zracnost.html#kako-naredis-preizkus-toleranc-za-3d-tisk) ga opiše korak za korakom.

Ko je vpisana, novi deli začnejo z njo povsod, kjer gre za tak nased: {{ui:prop.snapFitClearance}} zaskočne kljukice, {{ui:prop.dovetailClearance}}, {{ui:lid.gap}} in {{ui:lid.hingePinPlay}} pri pokrovu ter {{ui:clearance.threshold}} orodja {{ui:editor.tool.clearance}}. Del, ki je v modelu že, obdrži vrednost, s katero je bil narejen. Zračnost se hrani v tvojem brskalniku, po ena za vsak tiskalnik, ki ga izbereš pod {{ui:workspace.printer}}.

Deli, natisnjeni v enem kosu, ji ne sledijo. {{ui:prop.hingeClearance}} tečaja in {{ui:flexi.clearance}} flexi zgibov ostaneta pri 0,4 mm, {{ui:lid.hingeGap}} pri pokrovu pa pri 0,3 mm, ker so njihove reže natisnjene, ne sestavljene: odprte morajo ostati tudi med plastmi, pod zatičem in pod členki drugega krila, kjer jih zapre povešena ali razlezena prva plast. Zatič, natisnjen posebej, o tem ne pove ničesar.

## Kako pred tiskom preveriš zračnost?

1. Tečaj pusti pri {{ui:prop.hingeAngle}} 0°, tako kot se tiska. Dele, ki jih tiskaš ločeno, na primer kljukico in zaskočko, sestavi tako, kot sedita skupaj.
2. Izberi jih ali pa ne izberi ničesar, da preveriš vse vidne predmete.
3. V skupini {{ui:editor.group.combine}} klikni {{ui:editor.tool.clearance}}. Preverjanje steče takoj.
4. Pusti obkljukano {{ui:clearance.splitParts}}: tečaj ali flexi figura je en predmet iz ločenih delov.
5. {{ui:clearance.threshold}} nastavi malo pod zračnost samega dela, na primer na 0,3 mm za tečaj z 0,4 mm. Na začetku je 0,3 mm oziroma zračnost tvojega tiskalnika.
6. Popravi vsak par z oznako {{ui:clearance.kind.overlap}} ali {{ui:clearance.kind.touching}}: taka dela bi se natisnila kot en kos.

Vsaka vrstica pove najožjo režo in ali leži {{ui:clearance.direction.side}} ali {{ui:clearance.direction.layer}}; klik nanjo pokaže mesto. Reža med plastmi naj bo vsaj ena višina plasti. Preverjanje meri trikotniško mrežo, zato okrogel zatič lahko pokaže nekaj stotink manj od svoje zračnosti, {{ui:clearance.kind.tight}} pa pomeni le, da je reža ožja od tvoje najmanjše.

Kot odpiranja se ne ustavi tam, kjer se krili srečata. {{ui:prop.hingeAngle}} nastavi na 180°, znova preveri, ali se zaprti krili dotikata, in ga pred izvozom vrni na 0°. Več v navodilih: [Tečaj](/navodila/navoji-in-mehanika.html#tecaj), [Zaskočna kljukica](/navodila/navoji-in-mehanika.html#zaskocna-kljukica), [Zaponka](/navodila/navoji-in-mehanika.html#zaponka), [Flexi zgibi](/navodila/navoji-in-mehanika.html#flexi-zgibi) in [Preverjanje zračnosti](/navodila/merjenje-in-opombe.html#preverjanje-zracnosti).

## Pogosta vprašanja

### Kolikšno zračnost potrebuje tečaj, natisnjen v enem kosu?

Tečaj v urejevalniku začne pri 0,4 mm na stran, nastaviš pa ga lahko od 0,1 do 1 mm. S šobo 0,4 mm in plastmi 0,2 mm večini tiskalnikov ustreza od 0,3 do 0,5 mm; PETG, ki se cedi, potrebuje zgornji del razpona. Najprej natisni en majhen tečaj in zračnost spreminjaj po 0,05 mm.

### Kolikšno zračnost potrebuje zaskočni spoj?

Manj kot tečaj, ker kljukico in zaskočko natisneš ločeno: {{ui:shape.snapFit}} začne pri 0,2 mm nad zobom in ob ročici oziroma pri zračnosti tvojega tiskalnika, ko jo izmeriš. Zračnost da le prostor. Drži podrez, privzeto 1 mm, s kotom zadrževanja 90°.

### Lahko tečaj, natisnjen v enem kosu, ostane v izbrani legi?

Sam od sebe ne, saj je narejen, da se prosto vrti. Manjša zračnost doda trenje, a pod mejo, ki jo tvoj tiskalnik še drži odprto, se členki zlepijo. Zmanjšuj jo po 0,05 mm na preizkusni tisk in obdrži zadnjo vrednost, pri kateri se tečaj še sprosti.

### Zakaj se je natisnjen zaskočni spoj zlomil?

Ročica se je navadno upognila bolj, kot plastika prenese, ali pa je počila vzdolž plasti. Raztezek, ki ga pokaže panel, drži pod 2 % za PLA in pod 4 % za PETG ali ABS: ročico podaljšaj ali stanjšaj ali zmanjšaj podrez. Ročico natisni ležečo.
