---
slug: navoji-3d-tisk
title: Navoji za 3D tisk: vijaki, matice in navojne luknje
description: Nariši navoje za 3D tisk: navojne luknje, vijake, matice in luknje za navojne vložke, nastavi zračnost za svoj tiskalnik in pred tiskom preveri ujem.
summary: Dodaj navojno luknjo, vijak z matico ali luknjo za navojno vložko in pred tiskom preveri, ali se deli ujemajo.
updated: 2026-12-10
time: 20 min
level: intermediate
---

Navoj za 3D tisk narediš z obliko {{ui:shape.thread}} v brezplačnem 3DnaKlik 3D urejevalniku: iz nje dobiš navojno palico, vijak, matico ali navojno luknjo v metričnih, UNC, UNF in cevnih velikostih, matice in navojne luknje pa imajo zračnost za tisk že nastavljeno. Urejevalnik teče v brskalniku, brez računa. Tu dodaš navojno luknjo, vijak z matico in luknjo za navojno vložko ter preveriš ujem.

## Kateri del z navojem potrebuješ?

Vsi štirje deli z navojem so ena sama oblika: izbereš {{ui:shape.thread}} in nastaviš {{ui:inspector.threadRole}}. Luknja za vtaljivo navojno vložko je samostojno orodje.

| Del | Za kaj |
| --- | --- |
| {{ui:thread.bore}} | Notranji navoj v delu |
| {{ui:thread.screw}} | Vijak z glavo |
| {{ui:thread.rod}} | Navojni zatič ali grlo z navojem, brez glave |
| {{ui:thread.nut}} | Ustrezna matica |
| {{ui:threadInsert.title}} | Luknja za medeninasto vtaljivo vložko |

{{ui:prop.threadSize}} ponuja metrične navoje od M2 do M24 ter navoje UNC, UNF in cevne navoje G.

## Navojna luknja v delu

1. Klikni {{ui:editor.addShape}} in pod {{ui:library.section.connections}} izberi {{ui:shape.thread}}.
2. V nastavitvah nastavi {{ui:inspector.threadRole}} na {{ui:thread.bore}}.
3. Izberi {{ui:prop.threadSize}}, na primer M6.
4. Navojno luknjo premakni v del, tja, kamor naj gre vijak.
5. Izberi del in navojno luknjo skupaj.
6. Klikni {{ui:editor.tool.group}} ali pritisni [[Ctrl]]+[[G]].

Za luknjo, v katero se privije vijak, vedno uporabi {{ui:thread.bore}}: {{ui:thread.rod}} ali {{ui:thread.screw}}, nastavljen kot luknja, nima zračnosti in je pretesen. Če to vseeno poskusiš, ti urejevalnik ponudi {{ui:inspector.threadMakeTappedHole}}.

## Vijak in matica, ki se ujemata

1. Dodaj {{ui:shape.thread}} in {{ui:inspector.threadRole}} nastavi na {{ui:thread.screw}}.
2. Izberi {{ui:inspector.threadHead}}, na primer {{ui:thread.headHex}}, in {{ui:prop.threadSize}}.
3. {{ui:prop.clearance}} vijaka pusti na 0.
4. Dodaj še en {{ui:shape.thread}} in ga nastavi na {{ui:thread.nut}} iste velikosti.
5. {{ui:prop.clearance}} matice obdrži pri 0,4 mm, s katerimi se začne.

{{ui:prop.clearance}} je dodaten prostor čez ves premer, katera stran ga dobi, pa je odvisno od para:

- **Natisnjen vijak in natisnjena matica:** vijak ostane pri 0, prostor dobi matica.
- **Pravi vijak v natisnjeni matici ali navojni luknji:** natisnjena stran obdrži 0,4 mm; če se vijak maje, poskusi 0,3 mm.
- **Natisnjen vijak v pravi matici:** vijak potrebuje 0,3 do 0,4 mm lastne zračnosti.

{{ui:prop.axialClearance}} pa stanjša zobe matice, zato bočnice dobijo zrak, vijak pa se ne maje vstran; naj bo vsaj ena višina plasti.

Pod korakom približno 1 mm se zavoji pogosto zlijejo, zato izberi grobši navoj ali profil {{ui:thread.profileTrapezoidal}}. Vijake in matice tiskaj pokonci, da so bočnice čiste.

## Navojne vložke namesto natisnjenega navoja

Medeninasta vtaljiva navojna vložka, ki jo s spajkalnikom vtisneš v plastiko, da navoj, ki se ne obrabi.

1. Izberi del. Biti mora natanko eno telo.
2. Klikni {{ui:editor.addShape}} in pod {{ui:library.section.holes}} klikni {{ui:threadInsert.title}}.
3. Izberi {{ui:threadInsert.size}}, od M2 do M8 ali 1/4-20.
4. Klikni mesto na ravni ploskvi ali na zunanji steni valja ali cevi.
5. Klikni {{ui:threadInsert.apply}}.

Zelen obroč pomeni, da je za vložko dovolj stene in globine, rdeč pa pove, kaj manjka. Za stebre v ohišju {{ui:shape.screwBoss}} z možnostjo {{ui:screwBoss.insert}} naredi steber in luknjo hkrati. Natisnjene luknje so nekoliko manjše, kot so narisane, zato najprej preizkusi eno.

## Preveri zračnost pred tiskom

1. Odpri {{ui:editor.workspaceSettings}}, pojdi na {{ui:workspace.workplane}} in klikni {{ui:workspace.fitTestMake}}.
2. Natisni preizkus ujemanja in pod {{ui:workspace.printerPlay}} vpiši najožjo luknjo, v kateri se zatič še vrti. Nove matice in navojne luknje potem začnejo z zračnostjo tvojega tiskalnika.
3. Vijak premakni v matico, tako kot bosta sedela, izberi oba in klikni {{ui:editor.tool.clearance}}.
4. Popravi vsak par z oznako {{ui:clearance.kind.overlap}} ali {{ui:clearance.kind.touching}}: taka dela bi se natisnila kot en kos.
5. Vijak spet premakni ven, ob matico.

Druge vrstice povedo najožjo režo. Pri navoju V pričakuj le približno polovico vrednosti {{ui:prop.clearance}}, ker se bočnice odprejo manj kot premer. Pred velikim delom natisni preizkusni par, visok 4 do 6 mm, in obdrži zračnost, pri kateri se par vrti brez majanja.

## Izvozi in natisni

1. Klikni {{ui:editor.export}} ali pritisni [[Ctrl]]+[[E]].
2. Izberi STL ali 3MF.
3. Datoteko prenesi za svoj rezalnik ali pritisni **Pošlji v 3DnaKlik**: odpre se takojšnja ponudba 3DnaKlik s tvojim modelom. Nič ni naročeno, dokler ne zaključiš nakupa.

Več v navodilih: [Navoji za 3D-tisk](/navodila/navoji-in-mehanika.html#navoji-za-3d-tisk).

## Pogosta vprašanja

### Kolikšno zračnost potrebujejo natisnjeni navoji?

Matice in navojne luknje se začnejo pri 0,4 mm čez premer; 0,3 mm je tesno, 0,5 mm ohlapno. Dobro izhodišče je tudi 0,2 do 0,3 mm v premeru in 0,2 mm v osi. Tiskalniki se med seboj razlikujejo, zato najprej natisni kratek preizkusni par.

### Naj navoj natisnem ali uporabim navojno vložko?

Natisnjeni navoji so primerni za pokrove, gumbe in dele, ki jih sestaviš le občasno, najbolje v grobših velikostih. Vtaljiva navojna vložka da kovinski navoj, ki se ne obrabi, zato jo uporabi za majhne vijake in dele, ki jih pogosto odpiraš.

### Zakaj se je natisnjen vijak zlomil?

Pokonci natisnjen vijak se ob prvi pravi obremenitvi zlomi vzdolž plasti. Razdeli ga z {{ui:inspector.boltSplit}}, polovici natisni leže in ju zlepi, pa bo mnogokrat trdnejši.
