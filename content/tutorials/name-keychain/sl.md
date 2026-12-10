---
slug: obesek-za-kljuce-z-imenom
title: Kako narediš obesek za ključe z imenom za 3D tisk
description: Obesek za ključe z imenom za 3D tisk: vpiši ime, dodaj luknjo za obroček, zaobli robove in izvozi STL ali 3MF. Brezplačno, kar v brskalniku.
summary: Vpiši ime, dodaj luknjo za obroček in zaobljene robove ter izvozi obesek, pripravljen za tisk v eni ali več barvah.
updated: 2026-12-10
time: 10 min
level: beginner
---

Obesek za ključe z imenom narediš tako, da v brezplačnem 3DnaKlik 3D urejevalniku postaviš {{ui:shape.nameTag}}, vpišeš ime, vklopiš luknjo za obroček in zaobliš robove črk. Napis sam zgradi črke, rob in osnovno ploščo v plasteh, pripravljenih za tisk v eni ali več barvah. Urejevalnik teče v brskalniku, brez namestitve in brez računa.

## Primerne mere za obesek z imenom

Te začetne vrednosti se zanesljivo natisnejo na običajnem tiskalniku FDM s šobo 0,4 mm:

| Del | Začetna vrednost | Zakaj |
| --- | --- | --- |
| Velike črke | visoke 9 do 12 mm | Dovolj velike za jasne, trdne poteze |
| Plast s črkami | 1,2 mm | Črke, visoke vsaj 1 mm, so jasno vidne |
| Osnovna plošča | debela 3 mm | Tanjši jeziček za obroček se lahko odtrga |
| Luknja za obroček | 3 do 5 mm | V 3 mm gre navaden obroček za ključe |
| Končna širina | 40 do 60 mm | Udobno na šopu ključev |

Nov napis z imenom se začne z 9 mm črkami, dvema zgornjima plastema po 1,2 mm in 3 mm ploščo, zato so privzete vrednosti že dober začetek.

## Naredi napis z imenom

1. Odpri [urejevalnik](/sl/) in klikni {{ui:dashboard.createDesign}}.
2. Klikni {{ui:editor.addShape}} in pod {{ui:library.section.lettering}} izberi {{ui:shape.nameTag}}.
3. Klikni na delovno ravnino, da ga postaviš. Na njem piše »Ime« z belimi črkami na rdečem robu in temni plošči.
4. V kartici {{ui:nameTag.title}} na vrhu lastnosti vpiši ime v polje {{ui:prop.text}}.
5. Izberi {{ui:prop.font}}: Sans in Rounded imata trdne poteze, tanke pisane črke pa se v majhni velikosti težje natisnejo.
6. {{ui:nameTag.letterSize}} nastavi na 10 mm ali pa vpiši želeno {{ui:iconTag.iconWidth}} in pusti, da se črke prilagodijo.

Napis raste z imenom in vsako spremembo vidiš takoj. Vrstica {{ui:iconTag.finishedSize}} nižje na kartici pokaže celotno velikost, skupaj z jezičkom za obroček.

Delaš obeske za cel razred ali ekipo? Imena vpiši v {{ui:textLayers.names}}, eno na vrstico, in urejevalnik naredi po en napis za vsako ime, z istimi plastmi, velikostjo črk in luknjo.

## Dodaj luknjo za obroček

1. Vklopi {{ui:nameTag.keyring}}.
2. Nastavi {{ui:nameTag.keyringDiameter}}: 3 mm za navaden obroček za ključe, 4 do 5 mm za debelejši obroček ali zaponko.
3. Izberi {{ui:nameTag.keyringSide}}, navadno {{ui:nameTag.side.left}}.

Luknja leži v jezičku z zaobljenim koncem na osnovni plošči, jeziček pa raste z luknjo, zato okoli nje vedno ostane dovolj materiala. Premakne se zraven, ko spremeniš ime, velikost črk ali pisavo.

## Zaobli robove

1. Pod {{ui:nameTag.letterEdge}} izberi {{ui:nameTag.edge.round}}.
2. {{ui:nameTag.letterEdgeSize}} pusti na 0,4 mm ali jo pri tanki pisavi zmanjšaj.

Rob in plošča že sledita črkam z zaobljenimi vogali: v vrsticah {{ui:nameTag.layers}} je {{ui:nameTag.corners}} privzeto {{ui:nameTag.corner.round}}. Zaobljen vrh črk je prijetnejši na otip in se v žepu ne zatika. Rob črk nastavi tu in ne z orodjem za zaokrožitev, ki bi tako fino besedilo moralo obdelati kot težko mrežo. Več v poglavju [Plasti in napisi z imenom](/navodila/besedilo.html#plasti-in-napisi-z-imenom).

### Po želji: telefonska številka na hrbtni strani

Na vrhu kartice preklopi s {{ui:tagBack.front}} na {{ui:tagBack.back}} in vpiši telefonsko številko ali e-poštni naslov, da izgubljeni ključi najdejo pot domov. Črke so vgreznjene v spodnjo stran in prezrcaljene, zato se pravilno berejo, ko obesek obrneš.

## Izvozi in natisni

1. Klikni {{ui:editor.export}} ali pritisni [[Ctrl]]+[[E]].
2. Za tisk v več barvah izberi **3MF**, za tisk v eni barvi pa **STL**.
3. Klikni **Izvozi 3MF** (ali **Izvozi STL**) in prenesi datoteko ali pa pritisni **Pošlji v 3DnaKlik**, da se obesek odpre v takojšnji ponudbi 3DnaKlik. Nič ni naročeno, dokler ne zaključiš nakupa.

V datoteki 3MF ostane vsaka plast samostojen del s svojo barvo, zato ji rezalnik lahko dodeli svoj filament. V STL se plasti združijo v eno telo. Obesek se tiska ležeče, s ploščo navzdol, in ne potrebuje podpor.

## Pogosta vprašanja

### Kako velika naj bo luknja za obroček?

Privzeta luknja s premerom 3 mm sprejme navaden obroček za ključe. Za debelejši obroček, majhen karabin ali zaponko traku izberi 4 do 5 mm. Jeziček okoli luknje raste z njo, 3 mm debela osnovna plošča pa preprečuje, da bi se odtrgal.

### Je 3D tisk obeska z imenom mogoč tudi v eni barvi?

Da. Izvozi ga kot STL in plasti postanejo eno telo, črke in rob pa še vedno izstopajo kot dvignjene stopnice, zato se ime lepo bere. Številni rezalniki znajo tisk ustaviti na izbrani plasti, da zamenjaš filament in črke natisneš v drugi barvi.

### Lahko naredim navaden pravokoten obesek?

Da, iz osnovnih oblik: {{ui:shape.roundedBox}} velikosti približno 50 × 20 × 3 mm, {{ui:shape.text}}, postavljeno na njegovo zgornjo ploskev, z {{ui:prop.height}} 1,2 mm, in 4 mm {{ui:shape.cylinder}} kot {{ui:inspector.hole}} ob enem koncu. Luknji nastavi {{ui:prop.positionZ}} na 0, da seže skozi ploščo, nato izberi vse tri oblike in klikni {{ui:editor.tool.group}}. {{ui:prop.cornerFillet}} pri zaobljenem kvadru zaobli njegove vogale.
