---
slug: ohisje-za-raspberry-pi-3d-tisk
title: Ohišje za Raspberry Pi za 3D tisk: škatlica za elektroniko po meri
description: Nariši ohišje za Raspberry Pi ali škatlico za elektroniko okoli plošče v pravi velikosti: stebri z vložki, odprtine za priključke, zračniki in pokrov.
summary: Ohišje za Raspberry Pi 5 s stebri za navojne vložke, odprtinami, ki jih izreže kar plošča, satastimi zračniki in pokrovom, ki se zaskoči.
updated: 2026-12-11
time: 30 min
level: intermediate
---

Ohišje za Raspberry Pi, ki se res prilega, narišeš okoli modela plošče v pravi velikosti. Brezplačni 3DnaKlik 3D urejevalnik pozna 27 plošč, od Raspberry Pi 5 do plošč Pico, ESP32 in Arduino, vsako s pritrdilnimi luknjami in priključki na pravih mestih. Okoli plošče postaviš škatlo, dodaš stebre za vijake, plošča sama izreže odprtine za priključke, škatlo pa zapreš s pokrovom. Enako narediš ohišje za katerokoli elektroniko.

## Kdaj se preneseno ohišje ne prilega?

Ohišje, ki ga preneseš s spleta, se prilega plošči, kakršno je imel njegov avtor, in tako, kot jo je uporabljal on. Ko na konektor GPIO nasadiš HAT, priključiš ploščati kabel kamere, dodaš ventilator ali ploščo privijaš na drugo steno, ohišje ne ustreza več. Odprtina je na napačnem mestu, pokrov se ne zapre ali pa stebri zgrešijo luknje. Merjenje plošče s kljunastim merilom in risanje vsakega priključka posebej je počasno, napako pa hitro narediš.

V urejevalniku gre obratno. {{ui:shape.sbcBoard}} je plošča v pravi velikosti, s pritrdilnimi luknjami in vsakim priključkom na pravem mestu. Škatlo zgradiš okoli nje, odprtine pa izreže kopija plošče, zato se s priključki ujemajo že po zasnovi. Ko zamenjaš ploščo ali spremeniš nastavitev, ji odprtine sledijo.

Ta vodič od začetka do konca zgradi eno ohišje za Raspberry Pi 5. Vse mere so podane, zato lahko natančno slediš:

1. plošča in škatla s približno 1,2 mm prostora okoli nje
2. štirje stebri z navojnimi vložki pod pritrdilnimi luknjami
3. odprtine za priključke, ki jih izreže kopija plošče
4. pokrov, ki se zaskoči, s satastimi zračniki
5. preverjanje zračnosti in izvoz

Enaki koraki veljajo za druge plošče. Spremenijo se le številke.

## Katere plošče pozna urejevalnik?

Klikni {{ui:editor.addShape}} in pod {{ui:library.section.systems}} izberi {{ui:shape.sbcBoard}}. Na začetku je to Raspberry Pi 5, drugo ploščo izbereš pod {{ui:sbcBoard.board}}. Obrisi in luknje so iz risb in 3D modelov proizvajalcev. Kjer risba ne poda višine, je ta ocenjena; katere so, piše v [poglavju navodil o ploščah](/navodila/navoji-in-mehanika.html#plosce-sbc).

| Plošča | Velikost | Pritrdilne luknje |
| --- | --- | --- |
| Raspberry Pi 5, 4 Model B, 3 Model B+ | 85 × 56 mm | 4 × Ø2,7 mm (3 B+: 2,75), razmak 58 × 49 mm |
| Raspberry Pi Zero 2 W | 65 × 30 mm | 4 × Ø2,7 mm, razmak 58 × 23 mm |
| BIGTREETECH Pi V1.2 | 85 × 56 mm | 4 × Ø2,5 mm |
| NanoPi NEO3 Plus | 49,6 × 48,0 mm | 4 × Ø3,0 mm, razmak 42 × 42 mm |
| Waveshare ESP32-P4-NANO | 50 × 50 mm | 4 × Ø2,7 mm, razmak 45,1 × 45,1 mm |
| Raspberry Pi Pico, Pico W, Pico 2, Pico 2 W | 51 × 21 mm | 4 × Ø2,1 mm, razmak 47 × 11,4 mm |
| Arduino UNO R3 | 68,58 × 53,34 mm | 4 × Ø3,2 mm, ne v pravokotniku |
| Arduino MEGA 2560 Rev3 | 101,6 × 53,34 mm | 6 × Ø3,2 mm |
| Arduino Nano | 43,18 × 17,78 mm | 4 × Ø1,65 mm, razmak 40,64 × 15,24 mm |
| Adafruit ESP32-S3 Feather | 50,8 × 22,86 mm | 2 × Ø2,5 mm in 2 × Ø2,2 mm |
| ESP32 DevKit V1 (30 pinov) | 51,8 × 28,2 mm | 4 × Ø2,8 mm, razmak 47,4 × 23,8 mm |
| nulllab ESP32-S3-CAM | 38,4 × 30,4 mm | 4 × Ø3,2 mm, razmak 32 × 24 mm |
| ESP32-2432S028R (CYD), dve različici | 86 × 50 mm | 4 × Ø3,2 mm, razmak 78 × 42 mm |
| XIAO ESP32-C6, ESP32-C3 in ESP32-C6 Super Mini, Waveshare ESP32-S3-Zero, Arduino Pro Mini, LOLIN D1 mini, ESP32-DevKitC V4, ESP32-CAM na ESP32-CAM-MB | dolge od 21 do 48 mm | brez |

Vsaka plošča prikaže svoje priključke, pinske letve in večje čipe kot barvne bloke. Pri Raspberry Pi 5 je proti tebi obrnjen sprednji rob z USB-C in obema priključkoma micro HDMI. Omrežni priključek in USB-A sta na desni, reža za kartico microSD pa pod levim robom.

## Kako velika naj bo škatla?

Priključki segajo čez robove plošče. Pri Raspberry Pi 5 segata priključka micro HDMI spredaj 1,4 mm čez rob, omrežni priključek na desni 3,1 mm in gumb za vklop na levi 0,5 mm. Skupaj s temi deli plošča zavzame približno 88,7 × 57,4 mm. Najvišja sta sklopa USB-A, 16,2 mm nad ploščo, reža za microSD pa visi 1,42 mm pod njo.

Škatla, široka 95 mm, dolga 64 mm in visoka 34 mm, z 2 mm debelimi stenami pusti približno 1,2 mm prostora levo in desno ter 1,3 mm spredaj in zadaj. To je dovolj, da ploščo spustiš noter od zgoraj, in premalo, da bi drsela naokoli. Za drugo ploščo naj bo notranjost v vsaki smeri približno 2,5 mm večja od plošče s priključki, nato prištej še dve steni.

1. Odpri [urejevalnik](/sl/) in klikni {{ui:dashboard.createDesign}}.
2. Klikni {{ui:editor.addShape}}, pod {{ui:library.section.systems}} izberi {{ui:shape.sbcBoard}} in jo odloži na delovno ravnino. V kartici {{ui:inspector.position}} med lastnostmi vpiši {{ui:prop.positionX}} 0 in {{ui:prop.positionY}} 0.
3. Dodaj {{ui:shape.box}} in vpiši {{ui:prop.width}} 95, {{ui:prop.length}} 64 in {{ui:prop.height}} 34, nato še X 0 in Y 0. Kvader zdaj stoji okoli plošče.
4. Pri izbranem kvadru klikni {{ui:editor.tool.hollow}} v skupini {{ui:editor.section.edgesWalls}}. {{ui:shell.wall}} nastavi na 2, pod {{ui:shell.openings}} pusti odprto le stran {{ui:shell.side.top}} in klikni {{ui:shell.apply}}.

X in Y pomenita sredino telesa, zato z 0 pri obeh postaviš ploščo na sredino škatle. Več v poglavjih [Vpiši lego](/navodila/izbiranje-in-razporejanje.html#vpisi-lego) in [Izdolbljenje teles](/navodila/robovi-in-izdolbljenje.html#izdolbljenje-teles).

## Kako dodaš stebre pod pritrdilne luknje?

Pritrdilne luknje na Raspberry Pi 5 imajo premer 2,7 mm, za vijake M2,5. Vsaka je 3,5 mm od levega in sprednjega roba. Od leve proti desni so 58 mm narazen, od spredaj proti zadaj pa 49 mm. {{ui:shape.screwBoss}} z vtisnim navojnim vložkom da vsakemu vijaku kovinski navoj, ki zdrži veliko odpiranj. Vložek po tisku vtisneš s spajkalnikom.

1. Klikni {{ui:editor.addShape}} in pod {{ui:library.section.enclosure}} izberi {{ui:shape.screwBoss}}. Pride kot steber 8 × 8 × 10 mm za vložek M3.
2. Pod {{ui:prop.screwBossFastener}} pusti {{ui:screwBoss.insert}}, {{ui:prop.screwBossSize}} pa nastavi na M2,5. Luknja dobi premer 3,6 mm in globino 6,7 mm, steber pa premer 7 mm.
3. V kartici {{ui:inspector.position}} vpiši X -40,3 in Y -23,8. Ko plošča stoji pri X 0, Y 0, je tam njena sprednja leva luknja. Steber je visok 10 mm, torej sega 8 mm nad 2 mm debelo dno.
4. Klikni {{ui:editor.tool.array}} in izberi {{ui:array.mode.grid}}. {{ui:array.columns}} nastavi na 2 in {{ui:array.spacingX}} na 58, nato {{ui:array.rows}} na 2 in {{ui:array.spacingY}} na 49. Klikni {{ui:array.apply}}.
5. Izdolbeno škatlo in štiri stebre izberi s [[Shift]]+klikom in klikni {{ui:editor.tool.group}}.
6. Izberi ploščo in vpiši {{ui:prop.positionZ}} 8,58. Njen najnižji del je reža za microSD, 1,42 mm pod ploščo, zato plošča zdaj leži na stebrih na višini 10 mm.

| Vložek | Luknja | Globina luknje | Steber |
| --- | --- | --- | --- |
| M2 | 3,2 mm | 5 mm | 6 mm |
| M2,5 | 3,6 mm | 6,7 mm | 7 mm |
| M3 | 4,0 mm | 6,7 mm | 8 mm |
| M4 | 5,6 mm | 9,1 mm | 10 mm |
| M5 | 6,4 mm | 10,5 mm | 12 mm |

Vsaka luknja je milimeter globlja od vložka, da ima izrinjena plastika prostor. Natisnjene luknje so nekoliko manjše od narisanih, zato najprej natisni en steber in {{ui:prop.screwBossHole}} popravi za desetinko ali dve. Za vijake, ki jih privijaš naravnost v plastiko, izberi {{ui:screwBoss.selfTapping}} (ST2,2 do ST4,2). Visokemu stebru z nastavitvijo {{ui:prop.screwBossGussets}} dodaš dve do šest reber do dna. Več v poglavju [Vijačni steber](/navodila/navoji-in-mehanika.html#vijacni-steber).

## Kako se odprtine ujemajo s priključki?

Odprtin ti ni treba risati eno za drugo: naj jih izreže kopija plošče. Vsak priključek na robu plošče potem skozi steno izreže svoj obris, natanko tam, kjer stoji. USB-C dobi zaobljena konca, priključka micro HDMI pa odrezana spodnja vogala.

1. Izberi ploščo in pritisni [[Ctrl]]+[[D]]. Kopija leži na izvirniku; če se je premaknila, vanjo vpiši X, Y in Z plošče.
2. Na kopiji nastavi {{ui:sbcBoard.clearance}} na 0,3. Vsak priključek na robu se poveča za toliko na vseh straneh razen spodaj. Za natisnjeno ohišje uporabi 0,2 do 0,5 mm.
3. {{ui:sbcBoard.reach}} nastavi na 5. Priključki segajo iz plošče le 1 do 3 mm, manj kot znašata reža in stena skupaj. Z vrednostjo 5 vsak seže 5 mm dlje navzven in prereže steno. Polje gre do 10 mm.
4. Tudi {{ui:sbcBoard.buttonReach}} nastavi na 5. Gumb za vklop na Raspberry Pi 5 pritiskaš s strani, zato dobi majhno odprtino v levi steni.
5. Kopijo v lastnostih preklopi na {{ui:inspector.hole}}, s [[Shift]]+klikom dodaj ohišje in klikni {{ui:editor.tool.group}}.

Ohišje ima zdaj odprtine za napajalni USB-C, oba priključka micro HDMI, oba sklopa USB-A in omrežni priključek, poleg tega pa še režo za kartico microSD. Izvirna plošča ostane trdno telo v pravi velikosti za preverjanje na koncu.

Dodatki in kabli imajo svoje nastavitve. {{ui:sbcBoard.ribbonSide}} izreže pot za ploščate kable kamere, zaslona in PCIe skozi bližnjo steno. {{ui:sbcBoard.ribbonUp}} in {{ui:sbcBoard.gpioUp}} pa te priključke in konektor GPIO podaljšata navzgor, da izrežeta pot skozi pokrov nad njimi, za kable s pini ali HAT; koliko, določa {{ui:sbcBoard.upReach}}, najmanj 20 mm. HAT sedi na konektorju GPIO, zato škatlo zvišaj za njegovo višino. Več v poglavju [Plošče SBC](/navodila/navoji-in-mehanika.html#plosce-sbc).

## Katera odprtina ustreza kateremu priključku?

Nekaterih priključkov ni na modelu plošče: vtičnica USB-C za vgradnjo v steno, napajalni vtič ali plošča, ki je ni na seznamu. Zanje uporabi {{ui:shape.port}} iz {{ui:library.section.holes}}. Pride kot luknja, položena na bok in obrnjena naprej. Vsaka izbira je velika kot priključek in ima približno 0,25 mm prostora na vsaki strani. Mere za HDMI, DisplayPort in RJ45 sledijo izrezom, ki jih priporočajo proizvajalci, in risbam VESA.

| {{ui:prop.portPreset}} | Odprtina (š × v) | Osnova |
| --- | --- | --- |
| {{ui:port.usbC}} | 9,4 × 3,7 mm, zaobljena konca | Ohišje vtičnice USB-C 8,94 × 3,26 mm |
| {{ui:port.usbCPlug}} | 12,8 × 7 mm | Ohišje vtiča do 12,35 × 6,5 mm, za vtičnico za steno |
| {{ui:port.microUsb}} | 8 × 3,1 mm | Vtičnica približno 7,5 × 2,6 mm |
| {{ui:port.usbA}} | 13 × 5,6 mm | Ohišje 12,5 × 5,12 mm |
| {{ui:port.hdmi}} | 15,7 × 6,2 mm, odrezana spodnja vogala | Izrez, ki ga priporoča proizvajalec |
| {{ui:port.miniHdmi}} | 11,2 × 3,1 mm | Ohišje 10,5 × 2,5 mm |
| {{ui:port.microHdmi}} | 6,8 × 3,6 mm | Ohišje 6,2 × 3,0 mm, kot na Pi 4 in 5 |
| {{ui:port.displayPort}} | 17,1 × 5,76 mm, en odrezan vogal | Izrez po VESA |
| {{ui:port.miniDisplayPort}} | 8,8 × 5,9 mm | Ohišje 8,3 × 5,4 mm |
| {{ui:port.rj45}} | 16,7 × 14,4 mm | Izreza za oklopljeno in neoklopljeno vtičnico |
| {{ui:port.xt30}}, {{ui:port.xt60}} | 10,7 × 5,7 mm, 16,5 × 8,6 mm | Vtiča Amass |
| {{ui:port.mt60}} | 12,5 × 13 mm | Amass MT60 |
| {{ui:port.mpx}} | 16,5 × 6,9 mm | Multiplex MPX |
| {{ui:port.dsub9}} | 19,74 × 11,18 mm in dve luknji za vijaka Ø3,18 mm, 24,99 mm narazen | Izrez za vgradnjo |
| {{ui:port.powerpole1}} do {{ui:port.powerpole4}} | od 8,9 × 8,9 mm do 32,6 × 8,9 mm | Ohišja Anderson PP15/30/45 |

1. Klikni {{ui:editor.addShape}} in pod {{ui:library.section.holes}} izberi {{ui:shape.port}}.
2. Pod {{ui:prop.portPreset}} izberi priključek.
3. {{ui:prop.portDepth}} nastavi na malo več, kot je debela stena, na primer 3 mm pri 2 mm debeli steni. Začne pri 10 mm.
4. Za natisnjeno škatlo nastavi {{ui:prop.portClearance}} na 0,2 do 0,5 mm. Doda se na vseh straneh, seznam pa še vedno kaže priključek.
5. Premakni jo tja, kjer je priključek. Za stransko steno jo zavrti za 90° okoli navpične osi. Nato jo združi s škatlo.

Več v poglavju [Odprtine za priključke](/navodila/navoji-in-mehanika.html#odprtine-za-prikljucke).

## Vijaki ali zaponke: kako naj se pokrov zapira?

Orodje {{ui:editor.tool.lid}} naredi pokrov iz roba same škatle in ponuja več načinov, kako ga držati zaprtega:

| Zapiranje | Nastavitve | Primerno za |
| --- | --- | --- |
| Samo {{ui:lid.type.plug}} | {{ui:lid.gap}} 0,1, 0,2 ali 0,3 mm, do 1 mm | Ohišje, ki ga redko odpreš; ustnica drži s trenjem |
| {{ui:lid.latchStyle.snap}} | 1 do 4 na stran; ročica 13 mm pri 1 mm {{ui:lid.snapUndercut}} | Odpiranje brez orodja; kavlji se natisnejo s pokrovom |
| {{ui:lid.latchStyle.clip}} | Na začetku izbrana pod {{ui:lid.latchStyle}} | Zaponke kot na pokrovčku baterij fotoaparata, natisnjene posebej |
| {{ui:lid.cornerScrews}} | M3 v vtisne vložke, vgrezne luknje v pokrovu | Ohišje, ki mora ostati zaprto; potrebuje proste vogale |
| {{ui:lid.magnets}} | Okrogli magneti 6 × 2, 8 × 3 ali 10 × 3 mm | Hiter dostop; magnete kupiš posebej |

Za ohišje za Pi so najbolj primerni zaskočni kavlji. Vijaki v kotih potrebujejo steber v vsakem vogalu, pri M3 s premerom približno 8 mm, in v tako tesni škatli bi ti stebri zadeli ploščo.

1. Izberi ohišje in klikni {{ui:editor.tool.lid}} v skupini {{ui:editor.section.edgesWalls}}.
2. Pusti {{ui:lid.type.plug}}: plošča pokrova je velika kot škatla in debela 2 mm, njena ustnica pa seže 4 mm v odprtino. {{ui:lid.gap}} pusti pri 0,2 mm.
3. {{ui:lid.latches}} nastavi na 1, pod {{ui:lid.latchStyle}} izberi {{ui:lid.latchStyle.snap}} in obkljukaj {{ui:lid.latchBack}}. Tako dobiš en kavelj na sredini spredaj in enega zadaj, desna stran, polna priključkov, pa ostane prosta.
4. Odkljukaj {{ui:lid.centreOnPlate}}, da ohišje ostane tam, kjer je plošča.
5. Preveri sivi predogled in klikni {{ui:lid.apply}}.

Pokrov leži ob ohišju, obrnjen s ploščo navzdol, zato se natisne brez podpor. Vsak kavelj visi z roba pokrova in se zaskoči pod izboklino na steni, pod robom škatle. Pokrov odpreš tako, da jeziček ob dnu vsakega kavlja povlečeš navzven. Ustnica se konča 4 mm pod robom, približno 2 mm nad vtičnicami USB. Več v poglavju [Pokrov za odprto telo](/navodila/robovi-in-izdolbljenje.html#pokrov-za-odprto-telo) in v vodiču [Škatla s pokrovom](/vodici/skatla-s-pokrovom-3d-tisk.html).

## Kam naj gredo zračniki?

Raspberry Pi 5 se pod obremenitvijo segreje, topel zrak pa se dviga. Zračniki v pokrovu ga spustijo ven, odprtine nizko v stenah pa vpuščajo hladnejšega. Orodje {{ui:holePattern.title}} v enem koraku izreže celo polje zračnikov, njegove začetne nastavitve pa že dajo satovje: šesterokotne luknje (oblika {{ui:holePattern.form.hexagon}}), 6 mm čez vogale, 9 mm narazen in zamaknjene, 4 mm od roba ploskve.

1. Izberi pokrov in klikni {{ui:holePattern.title}} v skupini {{ui:editor.section.mirrorPattern}}.
2. Klikni ravno ploskev znotraj ustnice. Okno pove, koliko lukenj gre nanjo.
3. Pusti {{ui:holePattern.depth.through}}: za to ploskvijo je le 2 mm debela plošča pokrova.
4. Klikni {{ui:holePattern.apply}}.

Za zračnike v stranski steni izberi {{ui:holePattern.depth.custom}} in vpiši malo več, kot je debela stena, 3 mm pri 2 mm debeli steni. {{ui:holePattern.depth.through}} gre skozi vse telo za ploskvijo, zato bi pri škatli prerezalo tudi nasprotno steno. Luknje oblike {{ui:holePattern.form.teardrop}} se v pokončni steni natisnejo brez podpor. {{ui:holePattern.margin}} velja tudi okoli odprtin, ki so na ploskvi že. Orodje naredi največ 400 lukenj naenkrat.

Za ventilator dodaj {{ui:shape.fan}} iz {{ui:library.section.systems}} in pod {{ui:fan.fan}} izberi {{ui:fan.type.axial3010}} ali {{ui:fan.type.axial4010}}. Njune luknje za vijake imajo premer 3,2 mm in so 24 oziroma 32 mm narazen. Tako kot pri plošči mu nastavi {{ui:fan.clearance}} na 0,2 do 0,5 mm. {{ui:fan.inletReach}}, {{ui:fan.outletReach}} in {{ui:fan.screwReach}} nastavi na malo več, kot je debela stena. Ventilator postavi tja, kjer bo sedel, naredi ga za luknjo in ga združi s pokrovom ali steno: tako izreže odprtino za zrak in luknje za vijake. Več v poglavju [Vzorec lukenj na ploskvi](/navodila/izbiranje-in-razporejanje.html#vzorec-lukenj-na-ploskvi).

## Kako pred tiskom preveriš, ali se vse prilega?

1. S [[Shift]]+klikom izberi trdno ploščo in ohišje, nato klikni {{ui:editor.tool.clearance}} v skupini {{ui:editor.group.combine}}.
2. Preberi seznam. Pri plošči in ohišju piše {{ui:clearance.kind.touching}}, ker plošča leži na stebrih, kot mora. {{ui:clearance.kind.overlap}} bi pomenilo, da del plošče sega v ohišje, ker je steber previsok ali škatla premajhna. Klikni vrstico in kamera ti pokaže mesto.
3. Klikni {{ui:editor.tool.printCheck}}, da poiščeš pretanke stene, lebdeče dele in previse. Stena, tanjša od dveh širin šobe, je pretanka: pri šobi 0,4 mm je to pod 0,8 mm.
4. Izberi ploščo in jo skrij z {{ui:editor.tool.hideSelected}} ([[Ctrl]]+[[H]]). Skrita telesa ne gredo v izvoz.
5. Klikni {{ui:editor.export}} ali pritisni [[Ctrl]]+[[E]]. Izberi STL ali 3MF. Datoteko prenesi za svoj rezalnik ali pritisni **Pošlji v 3DnaKlik**: odpre se takojšnja ponudba 3DnaKlik s tvojim modelom. Nič ni naročeno, dokler ne zaključiš nakupa.

Ohišje natisni stoječe na dnu, z odprto stranjo navzgor, pokrov pa tako, kot ga je položilo orodje, s ploščo navzdol. Nobeden ne potrebuje podpor. Ko je ohišje natisnjeno, vložke vtisni s spajkalnikom. PLA zadošča za ohišje na mizi, blizu toplote pa PETG ali ASA bolje obdržita obliko. Več v poglavju [Preverjanje zračnosti](/navodila/merjenje-in-opombe.html#preverjanje-zracnosti).

## Pogosta vprašanja

### Koliko prostora potrebuje Raspberry Pi v ohišju?

V tem ohišju je med ploščo s priključki in vsako steno približno 1,2 mm prostora, okoli vsakega priključka v njegovi odprtini pa 0,3 mm. Navodila urejevalnika za natisnjeno ohišje v polju {{ui:sbcBoard.clearance}} priporočajo 0,2 do 0,5 mm. Če tvoj tiskalnik tiska tesno, izmeri njegovo zračnost s preizkusom ujemanja iz vodiča [Tolerance pri 3D tisku](/vodici/tolerance-3d-tisk-zracnost.html) in vzemi zgornjo mejo.

### S katerimi vijaki pritrdiš Raspberry Pi v ohišje?

Z vijaki M2,5. Pritrdilne luknje imajo na Pi 5 in Pi 4 premer 2,7 mm, na 3 B+ pa 2,75 mm, na vseh treh pa so 58 × 49 mm narazen. Zero 2 W ima enake luknje, 58 × 23 mm narazen. Za vtisne vložke M2,5 urejevalnik naredi luknjo s premerom 3,6 mm in globino 6,7 mm. Za večje vijake lahko natisneš tudi sam navoj; kdaj to deluje, pojasni vodič [Navoji za 3D tisk](/vodici/navoji-3d-tisk.html).

### Kako pritrdiš ploščo ESP32 ali Arduino brez pritrdilnih lukenj?

Osem plošč na seznamu jih nima, med njimi XIAO ESP32-C6, ESP32-C3 Super Mini, LOLIN D1 mini in ESP32-DevKitC V4. Namesto stebrov jim naredi ležišče. {{ui:shape.box}} nastavi kot luknjo, na vsaki strani 0,2 do 0,3 mm večjo od plošče, v dvignjenem bloku na dnu. Ploščo nato od zgoraj pridrži {{ui:shape.rib}} ali {{ui:shape.snapFit}}. Odprtino za USB še vedno izreže kopija modela plošče, enako kot pri Pi.

### Kateri filament izbrati za ohišje za Raspberry Pi?

PLA je dovolj dober za ohišje na mizi, zaskočni kavlji pa so narejeni tako, da se v PLA upognejo, ne da bi se zlomili. Blizu toplote, na primer v avtu, ob radiatorju ali ob vročem tiskalniku, PETG ali ASA bolje obdržita obliko. Ne glede na material najprej natisni en steber z vložkom, ker mora biti luknja morda za desetinko ali dve večja.
