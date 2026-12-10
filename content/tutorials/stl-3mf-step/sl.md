---
slug: stl-ali-3mf-ali-step
title: STL ali 3MF ali STEP: format datoteke za 3D tisk
description: STL ali 3MF ali STEP? Kaj shrani posamezen format datoteke, katerega uporabiti za 3D tisk, katerega za urejanje v CAD in kako jih pretvoriš.
summary: Kaj shranijo STL, 3MF in STEP, kdaj uporabiti katerega in kako jih pretvoriš za tisk ali nadaljnje delo v CAD.
updated: 2026-12-10
time: 6 min
level: beginner
---

Za 3D tisk izberi 3MF, kadar le lahko: ohrani enoto, barve in ločene dele. STL je preprosta mreža, ki jo prebere vsak rezalnik (slicer), in povsem zadošča za en del v eni barvi. STEP hrani natančno geometrijo CAD: obdrži ga za nadaljnje konstruiranje, za tisk pa ga pretvori v STL ali 3MF. Brezplačni 3DnaKlik 3D urejevalnik teče v brskalniku brez računa ter bere in zapisuje vse tri.

## STL, 3MF in STEP v primerjavi

| Lastnost | STL | 3MF | STEP |
| --- | --- | --- | --- |
| Geometrija | Mreža trikotnikov | Mreža trikotnikov | Natančne ploskve in telesa (B-rep) |
| Enota | Ni shranjena | Shranjena v datoteki | Shranjena v datoteki |
| Barve | Ne | Da, za vsak del | Možne, za vsako telo |
| Ločeni deli z imeni | Ne | Da | Da, tudi sestavi |
| Nastavitve rezalnika in plošče | Ne | Projekti rezalnikov jih lahko vsebujejo | Ne |
| Najbolj primeren za | Vsak rezalnik, preprosto deljenje | Tisk, večbarvni tisk | Urejanje v CAD, strojno obdelavo |
| Ponudba 3DnaKlik | Sprejme | Sprejme | Najprej pretvori v STL ali 3MF |

## STL: preprosta mreža

STL opiše samo površino dela, kot seznam drobnih trikotnikov. Ne shrani ne enote ne barve ne imen: okrogla luknja postane obroč ravnih fasetk, program, ki datoteko odpre, pa predpostavi, da so številke milimetri. Prav zaradi te preprostosti STL prebere skoraj vsak rezalnik in vsaka tiskarska storitev.

Ko urejevalnik zapiše STL, se telesa, ki se prekrivajo, spojijo v eno mrežo v eni barvi. Uporabi ga za posamezen del ali kadar kdo prosi prav za STL.

## 3MF: mreža z vsem, kar spada zraven

3MF je nastal posebej za 3D tisk. Datoteka 3MF je paket ZIP, ki poleg mrež hrani še njihovo enoto, imena, barve in materiale, rezalniki pa vanj shranjujejo cele projekte z več objekti, ploščami in nastavitvami tiska.

Izvoz 3MF v urejevalniku ohrani vsako telo kot samostojen del z imenom in barvo, zato večbarvni model pride v rezalnik pripravljen za razporeditev na filamente. Ko uvoziš 3MF z več objekti, vsak objekt pride kot svoje telo; modifikatorji in blokatorji podpor iz rezalnika ostanejo zunaj.

## STEP: natančna geometrija za CAD

STEP (`.step` ali `.stp`) shrani del tako, kot ga gradijo programi CAD: kot natančne ploskve, robove in telesa, zato valj ostane pravi valj namesto obroča fasetk. To je format za nadaljnje urejanje dela, za strojno obdelavo in za prenos med programi CAD. Tiskalnik dela z mrežo, zato se datoteka STEP pred tiskom pretvori v trikotnike.

Izvoz STEP v urejevalniku ohrani kvadre, valje, krogle, stožce, navoje, zaokrožitve in posnetja kot natančno geometrijo. Datoteka STEP z več telesi se uvozi kot eno telo za vsako, z imeni in barvami iz datoteke, njeni sestavi pa postanejo svežnji.

## Kaj urejevalnik uvozi in izvozi

- **Uvoz** z {{ui:editor.import}} ([[Ctrl]]+[[I]]): STL, OBJ, 3MF, STEP, SVG in DXF, poleg tega slike PNG in JPG, ki se izsledijo v obris.
- **Izvoz** z {{ui:editor.export}} ([[Ctrl]]+[[E]]): STL, 3MF in OBJ z barvami, STEP, SVG in DXF za lasersko rezanje, slika PNG in risba v merilu 1:1 kot PDF ali SVG.

OBJ je še en format mreže z barvami; za pobarvana telesa je boljša izbira 3MF. Več v razdelku [Izvoz](/navodila/datoteke-in-shranjevanje.html#izvoz).

## Kateri format poslati za ponudbo za tisk

Takojšnja ponudba 3DnaKlik sprejme STL in 3MF. V oknu za izvoz izberi enega od njiju in pritisni **Pošlji v 3DnaKlik**: odpre se ponudba s tvojim modelom in ceno tiska. Dokler ne zaključiš naročila, ni nič naročeno.

3MF izberi, kadar datoteka vsebuje več ločenih delov, saj STL telesa, ki se prekrivajo, spoji v eno mrežo. Za en del v eni barvi je primeren kateri koli od obeh.

## Pretvarjanje med formati

- **STEP v STL ali 3MF:** uvozi datoteko STEP in izvozi STL ali 3MF.
- **STL v 3MF:** uvozi STL in izvozi 3MF; nova datoteka navede svojo enoto.
- **STL v STEP:** uvozi STL, klikni {{ui:editor.tool.makeExact}} in izvozi STEP. To deluje pri tehničnih delih iz ravnin, valjev, stožcev in krogel. Prostooblikovane mreže, na primer figure, ostanejo mreže in v datoteko STEP ne pridejo.

## Pogosta vprašanja

### Je 3MF za 3D tisk boljši od STL?

Za večino tiskov da. 3MF shrani enoto in ohrani ločene dele z imeni in barvami, zato ob odpiranju ni treba ničesar ugibati. STL je še vedno najbolj razširjen format in povsem zadošča za en del v eni barvi.

### Ali lahko natisnem datoteko STEP?

Najprej jo pretvori: tiskalnik dela z mrežo trikotnikov, ponudba 3DnaKlik pa sprejme STL in 3MF. Uvozi datoteko STEP v urejevalnik in jo izvozi kot STL ali 3MF. Natančne oblike postanejo fina mreža, ki jo prebere vsak rezalnik.

### Zakaj ima moj STL napačno velikost?

STL shrani številke brez enote, programi pa jih običajno preberejo kot milimetre. Model, narisan v palcih, zato pride 25,4-krat premajhen. V urejevalniku klikni številko mere, vpiši pravo velikost in pritisni [[Shift]]+[[Enter]], da ji sledita še drugi dve meri, nato izvozi 3MF, ki navede svojo enoto.
