---
slug: tolerance-3d-tisk-zracnost
title: Tolerance pri 3D tisku: zračnost za nasedanje in gibljive dele
description: Toleranca za nasedanje in zračnost pri 3D tisku: tabela za tesni, drsni in vrtljivi nased, zakaj so luknje premajhne in kako jih preizkusiš.
summary: Tabela zračnosti za vsak nased, preizkus ujemanja za tvoj tiskalnik in orodja urejevalnika, ki reže naredijo in preverijo.
updated: 2026-12-11
time: 10 min
level: intermediate
---

Pri FDM 3D tisku s šobo 0,4 mm je toleranca za nasedanje običajno od 0 do 0,1 mm zračnosti na stran za tesni nased, od 0,1 do 0,2 mm za prehodni, od 0,2 do 0,3 mm za drsni in od 0,3 do 0,5 mm za dele, ki se vrtijo ali natisnejo v enem kosu. Vrednosti preizkusi na svojem tiskalniku. Brezplačni 3DnaKlik 3D urejevalnik te reže naredi in preveri.

## Kolikšno zračnost pri 3D tisku potrebuje vsak nased?

Vrednosti veljajo na stran reže, za šobo 0,4 mm in plasti 0,2 mm. Tiskalnik, material in lega dela jih premaknejo za največ približno 0,1 mm.

| Nased | Na stran | Zakaj |
| --- | --- | --- |
| Tesni nased | 0 do 0,1 mm | Luknje so natisnjene nekoliko premajhne, zato drži že skoraj ničelna narisana reža. Del vtisneš s silo, drži ga trenje. |
| Prehodni nased | 0,1 do 0,2 mm | Pokrije lastno napako tiskalnika: dela gresta skupaj z roko in se ne majeta. |
| Drsni nased | 0,2 do 0,3 mm | Plasti zdrsnejo druga mimo druge: predali, potisni pokrovi, zatiči v vodilih. |
| Ohlapni ali vrtljivi nased | 0,3 do 0,4 mm | Se vrti tudi, ko se površini utečeta: osi, gumbi, tečaji, sestavljeni po tisku. |
| Gibljivi deli, natisnjeni v enem kosu | 0,3 do 0,5 mm, za začetek 0,4 | Reža je natisnjena, ne sestavljena, zato ožjo zaprejo povešene plasti in razlezena prva plast. |
| Navoji | 0,15 do 0,25 mm (0,3 do 0,5 mm čez premer) | Poševne bočnice se odprejo le za približno polovico reže v premeru. |
| Pokrovi | 0,1 do 0,3 mm, za začetek 0,2 | Ustnica teče okoli celega roba, zato pokrov zagozdi že eno pretesno mesto. |

Reža nad delom ali pod njim, torej med plastmi, naj bo vsaj ena višina plasti: rezalnik lahko pusti prazne le cele plasti.

## Na stran ali skupaj: katero številko vpišeš?

Na stran pomeni režo med eno steno in steno nasproti nje. Skupaj je premer luknje minus premer zatiča, torej dvakrat toliko: zatič 8 mm z drsnim nasedom 0,2 mm na stran potrebuje luknjo 8,4 mm.

V urejevalniku so na stran mišljene vrednosti {{ui:lid.gap}}, {{ui:offset.distance}} pri orodju {{ui:editor.tool.offset}}, {{ui:cutOut.clearance}} pri orodju {{ui:editor.tool.cutOut}} in {{ui:workspace.printerPlay}}. {{ui:prop.clearance}} pri navoju pa velja čez ves premer: njegovih 0,4 mm je 0,2 mm na stran.

Zračnost daj samo enemu delu. Pri dveh natisnjenih delih jo dobi luknja ali matica, zatič ali vijak pa obdrži pravo mero.

## Zakaj so luknje premajhne in zatiči predebeli?

Narisano režo zožijo štirje pojavi, zato reža 0 skoraj nikoli ne ustreza:

- **Ravni odseki:** STL krog razdeli na ravne odseke z oglišči na krogu, zato stranice ležijo znotraj njega. Pri majhni, grobo izvoženi luknji se tako izgubi do desetinke milimetra.
- **Stisnjena plastika:** vsaka tiskalna pot je širša od poti šobe. V luknji se odvečna plastika izboči navznoter in se ob ohlajanju še skrči, na zatiču se izboči navzven.
- **„Slonja noga“:** prve plasti se na podlagi razležejo za nekaj desetink milimetra, zato je zatič pri dnu debelejši. Pomaga posnetje 0,5 mm na spodnjem robu ali kompenzacija slonje noge v rezalniku.
- **Vodoravne luknje:** luknja, ki leži na boku, ima na vrhu premostitev, ki se povesi, zato je nižja, kot je široka. Uporabi obliko {{ui:shape.teardrop}} ali dodaj približno 0,1 mm na stran.

## Kako narediš preizkus toleranc za 3D tisk?

1. V [urejevalniku](/sl/) odpri {{ui:editor.workspaceSettings}}, pojdi na {{ui:workspace.workplane}} in klikni {{ui:workspace.fitTestMake}}.
2. Natisni ga iz materiala in z nastavitvami rezalnika, ki jih boš uporabil za pravi del. Če se podlaga tvojega tiskalnika premika naprej in nazaj, prej obkljukaj {{ui:workspace.fitTestBase}}.
3. Zatič s posnetim koncem naprej potiskaj v luknje, od najožje naprej.
4. Pod {{ui:workspace.printerPlay}} vpiši najožjo luknjo, v kateri se zatič še vrti.

Preizkus je ploščica 60 × 20 × 4 mm s sedmimi luknjami za en zatič 5 mm. Luknje so na stran večje za 0,05; 0,1; 0,15; 0,2; 0,25; 0,3 in 0,4 mm, ob vsaki pa je izbočena njena številka. Natisne se brez podpor.

Ta številka je zračnost tvojega tiskalnika: najmanjša reža, v kateri se natisnjeni deli še premikajo. Luknja korak ožje, v katero gre zatič le s silo, je dobro izhodišče za tesni nased. Novi pokrovi, lastovičji repi, zaskočne kljukice, matice, navojne luknje in najmanjša zračnost orodja {{ui:editor.tool.clearance}} potem začnejo s tvojo vrednostjo. Tečaji in flexi zgibi, natisnjeni v enem kosu, obdržijo 0,4 mm, ker preizkus ne pokaže, kako se natisnjena reža zapira med plastmi.

## PLA, PETG in ASA: kaj spremeni material?

- **PLA** je tog in se malo krči, zato zanj tabela velja, kot je. Pri pretesnem tesnem nasedu PLA prej poči, kot da bi se upognil.
- **PETG** se cedi in vleče nitke, njegove plasti pa se rade sprimejo. Dodaj približno 0,05 do 0,1 mm na stran, predvsem pri delih, natisnjenih v enem kosu.
- **ASA** se ob ohlajanju skrči bolj kot PLA. Dva dela iz ASA se skrčita skupaj, ležišče za kupljen ležaj pa postane manjše: 0,5 % od 22 mm je približno 0,1 mm.

Urejevalnik hrani eno vrednost {{ui:workspace.printerPlay}} za vsak tiskalnik, zato po menjavi materiala preizkus natisni znova.

## Kako reže narišeš v urejevalniku?

### Vpiši mero luknje

1. Klikni {{ui:editor.addShape}} in izberi {{ui:shape.cylinder}}.
2. {{ui:prop.diameter}} nastavi na premer zatiča in dvojno zračnost: 8,4 mm za zatič 8 mm in drsni nased.
3. Klikni {{ui:inspector.hole}} ali pritisni [[H]].
4. Luknjo premakni v del, izberi oba in klikni {{ui:editor.tool.group}} ali pritisni [[Ctrl]]+[[G]].

Za štirioglat zatič naredi luknjo iz oblike {{ui:shape.box}} in vklopi {{ui:prop.cornerRelief}}: zatič dobi prostor v vogalih, ki jih okrogla šoba ne more natisniti ostrih.

### Izreži vdolbino, ki se prilega

1. Del postavi tja, kjer bo sedel v drugem telesu, in izberi oba.
2. V skupini {{ui:editor.group.combine}} klikni {{ui:editor.tool.cutOut}}. Manjše telo vzame za del, ki ostane, {{ui:cutOut.swap}} pa vlogi obrne.
3. Nastavi {{ui:cutOut.clearance}}. Začne pri 0, kar je natančen ujem, zato za običajen natisnjen nased vpiši 0,2.
4. Klikni {{ui:cutOut.apply}}.

### Povečaj ali zmanjšaj telo z odmikom

1. Izberi telo in v skupini {{ui:editor.section.edgesWalls}} klikni {{ui:editor.tool.offset}}.
2. Izberi {{ui:offset.grow}} ali {{ui:offset.shrink}}. {{ui:offset.distance}} je na začetku 0,2 mm, po potrebi jo spremeni.
3. Obkljukaj {{ui:offset.copy}}, pa dobiš povečano telo kot luknjo. Nato ga združi s pripadajočim delom.
4. Klikni {{ui:offset.apply}}.

Možnost {{ui:offset.shrink}} stanjša zatič, kadar luknje ne moreš spremeniti.

### Reže, ki jih orodja že imajo

| Nastavitev | Kje | Začetna vrednost |
| --- | --- | --- |
| {{ui:lid.gap}} | {{ui:editor.tool.lid}} | 0,2 mm; {{ui:lid.fit}} ponuja tesnega 0,1 mm, običajnega 0,2 mm in ohlapnega 0,3 mm |
| {{ui:lid.hingeGap}} | {{ui:editor.tool.lid}} z možnostjo {{ui:lid.hinge}} | 0,3 mm |
| {{ui:lid.magnetGap}} | {{ui:editor.tool.lid}} z možnostjo {{ui:lid.magnets}} | 0,1 mm, da magnete vtisneš, več, če jih lepiš |
| {{ui:prop.clearance}} | {{ui:shape.thread}} kot {{ui:thread.nut}} ali {{ui:thread.bore}} | 0,4 mm čez premer |
| {{ui:prop.hingeClearance}} | {{ui:shape.hinge}}, natisnjen v enem kosu | 0,4 mm |
| {{ui:flexi.clearance}} | {{ui:editor.tool.flexi}} | 0,4 mm, kar ustreza večini tiskalnikov |
| {{ui:split.connectorClearance}} | Mozniki in čepi orodja {{ui:editor.tool.split}} | 0,2 mm |

## Preveri reže pred tiskom

1. Dele sestavi tako, kot bodo sedeli skupaj.
2. Izberi jih ali pa ne izberi ničesar, da preveriš vse vidne predmete.
3. V skupini {{ui:editor.group.combine}} klikni {{ui:editor.tool.clearance}}. Preverjanje steče takoj.
4. {{ui:clearance.threshold}} nastavi na režo, ki jo potrebuje tvoj nased. Začne pri 0,3 mm oziroma pri zračnosti tvojega tiskalnika, ko jo izmeriš.
5. Popravi vsak par z oznako {{ui:clearance.kind.overlap}} ali {{ui:clearance.kind.touching}}: taka dela bi se natisnila kot en kos. {{ui:clearance.kind.tight}} pomeni, da je reža ožja od tvoje najmanjše zračnosti.

Vsaka vrstica pove najožjo režo in ali leži {{ui:clearance.direction.side}} ali {{ui:clearance.direction.layer}}; klik nanjo pokaže mesto. Pri tečaju ali flexi figuri, ki je en sam predmet, pusti obkljukano {{ui:clearance.splitParts}}. Okrogli deli lahko pokažejo nekaj stotink manj, ker preverjanje meri trikotniško mrežo.

Nato dele razporedi za tisk, klikni {{ui:editor.export}}, izberi STL ali 3MF in datoteko prenesi ali pritisni **Pošlji v 3DnaKlik** za takojšnjo ponudbo. Če ti 3DnaKlik tiska del z zahtevnim nasedom, najprej naroči kratek preizkusni par.

Več o ujemih: [Navoji za 3D tisk](/vodici/navoji-3d-tisk.html), [škatla s pokrovom na zaskok](/vodici/skatla-s-pokrovom-3d-tisk.html) in poglavje navodil [Navoji, zobniki in drugi sestavni deli](/navodila/navoji-in-mehanika.html), ki opisuje tudi [solzasto luknjo](/navodila/navoji-in-mehanika.html#kapljicna-izvrtina).

## Pogosta vprašanja

### Kakšna toleranca za 3D tisk je dobra za začetek?

0,2 mm na stran, torej 0,4 mm čez premer, ustreza večini delov, ki jih sestaviš z roko, na dobro nastavljenem FDM tiskalniku. Za prehodni nased pojdi na 0,1 mm, za dele, ki se morajo prosto vrteti, pa na 0,4 mm.

### Zakaj se je tečaj, natisnjen v enem kosu, zlepil?

Reža je bila za tvoj tiskalnik premajhna ali pa je bila reža med plastmi tanjša od ene plasti. Zračnost povečaj na 0,5 mm in znova klikni {{ui:editor.tool.clearance}}.

### Se zračnost spremeni, ko model pomanjšam?

Da. Model, pomanjšan na 70 %, obdrži le 70 % svojih rež, zato 0,4 mm postane 0,28 mm. Ko spremeniš velikost, znova klikni {{ui:editor.tool.clearance}} in reže po potrebi popravi.
