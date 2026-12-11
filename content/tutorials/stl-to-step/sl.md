---
slug: pretvorba-stl-v-step
title: "Pretvorba STL v STEP: iz mreže v pravo datoteko CAD"
description: Pretvorba STL v STEP brezplačno v brskalniku: trikotnike spremeni v prave ravne in okrogle ploskve CAD, izvozi STEP ter pretvori STL v 3MF in STEP v STL.
summary: STL spremeni v STEP s pravimi ravninami in valji, preveri, kaj ostane mreža, ter pretvori STL v 3MF ali STEP v STL za tisk.
updated: 2026-12-11
time: 10 min
level: intermediate
---

Za pretvorbo STL v STEP uvozi STL v brezplačni 3DnaKlik 3D urejevalnik, ga izberi, klikni {{ui:editor.tool.makeExact}} in izvozi STEP. Urejevalnik teče v brskalniku, brez računa. {{ui:editor.tool.makeExact}} v trikotnikih poišče ravnine, valje, stožce, krogle in toruse, zato se datoteka STEP v programu CAD odpre s pravimi ploskvami. Figure in skeni takih ploskev nimajo in ostanejo mreže.

## Katere pretvorbe zmore urejevalnik?

Vsaka pretvorba se začne z {{ui:editor.import}} ([[Ctrl]]+[[I]]) in konča z {{ui:editor.export}} ([[Ctrl]]+[[E]]). Kaj se zgodi vmes, odloča, kaj bo v novi datoteki.

| Pretvorba | Koraki | Kaj dobiš | Omejitve |
| --- | --- | --- | --- |
| STL v STEP | Uvozi, {{ui:editor.tool.makeExact}}, izvozi STEP | Prave ravnine, valje, stožce, krogle in toruse, ostalo kot majhne ravne fasetke | Do 400.000 trikotnikov; večinoma prostooblikovane mreže ostanejo zunaj |
| STL v 3MF | Uvozi, izvozi 3MF | Iste trikotnike, z enoto, imeni in barvami v datoteki | STL nima enote: najprej preveri velikost |
| STEP v STL | Uvozi STEP, izvozi STL | Fino mrežo trikotnikov, ki jo prebere vsak rezalnik | Gostota mreže se določi že ob branju datoteke STEP |
| STEP v 3MF | Uvozi STEP, izvozi 3MF | Vsako telo kot svoj del z imenom in barvo | Datoteka z več kot 400 deli pride kot eno telo |
| OBJ ali 3MF v STEP | Kot STL v STEP | Kot STL v STEP | Eno telo naenkrat |

Kaj shrani posamezen format in katerega pošlješ v tisk, primerja vodič [STL ali 3MF ali STEP](/vodici/stl-ali-3mf-ali-step.html). Tu gre za samo pretvorbo.

## Zakaj STL ne moreš kar shraniti kot STEP?

STL vsebuje samo trikotnike: nobenih ploskev, robov ali enote. Izvrtina s premerom 10 mm je obroč ozkih ravnih trakov, ravna stranica pa nekaj deset trikotnikov, ki slučajno ležijo v isti ravnini. Datoteka STEP, zapisana naravnost iz teh trikotnikov, ima za vsak trikotnik svojo ravno ploskev. V programu CAD se odpre, a je še vedno mreža: izvrtine ne izbereš kot valja, ne izmeriš ji premera, ne zaokrožiš ji roba in stranice ne premakneš kot ene ploskve. Del s 50.000 trikotniki pride kot 50.000 ploskev.

Datoteka STEP ima smisel le, če so njene ploskve prave. Za to je potreben vmesni korak, ki prepozna, iz česa so trikotniki nastali, in v urejevalniku je to {{ui:editor.tool.makeExact}}. Pri delu, narisanem v CAD, kot je nosilec, ohišje ali adapter, vrne večino prvotnih ploskev. Pri figuri, skulpturi ali 3D-skenu ni česa prepoznati, zato zanje ostaneta prava izbira STL ali 3MF.

## Kako pretvoriš STL v STEP v urejevalniku?

1. Odpri [urejevalnik](/sl/) in klikni {{ui:dashboard.createDesign}}.
2. Klikni {{ui:editor.import}} ali pritisni [[Ctrl]]+[[I]] in spusti STL v okno. OBJ in 3MF gresta enako.
3. Preveri velikost. STL ne shrani enote, urejevalnik pa njegove številke bere kot milimetre. Del, ki pride 25,4-krat premajhen, je bil narisan v palcih: klikni njegovo širino, vpiši pravo mero in pritisni [[Shift]]+[[Enter]], da ji sledita drugi dve meri.
4. Izberi del in v skupini {{ui:editor.section.surface}} klikni {{ui:editor.tool.makeExact}} ali ga izberi v meniju desnega klika.
5. Spremljaj vrstico stanja: najprej pove, koliko trikotnikov pregleduje, nato, kaj je našla, na primer »Narejeno natančno: ravnine: 9, valji: 4«.
6. Klikni {{ui:editor.export}} ali pritisni [[Ctrl]]+[[E]], izberi **STEP** in klikni **Izvozi STEP**.

{{ui:editor.tool.makeExact}} dela z enim telesom naenkrat: z uvoženo mrežo ali s tistim, kar je od nje ostalo po rezu ali poenostavitvi. Oblike iz urejevalnika in uvozi STEP so že natančni. En korak razveljavitve vrne mrežo.

Ko uvoziš eno samo mrežo z 10.000 do 400.000 trikotniki, jo urejevalnik do 5 sekund pregleduje v ozadju. Če je večinoma iz preprostih ploskev, kot so ravnine in valji, ti sporočilo ponudi {{ui:editor.tool.makeExact}} z gumbom. Ta ponudba mrežo obdrži, kadar natančno telo ne bi bilo lažje; v meniju desnega klika pa pretvorba steče vseeno. Kako STL povečaš, razrežeš in mu kaj dodaš, opisuje vodič [Urejanje STL datoteke](/vodici/urejanje-stl-datoteke.html).

## Kaj se zgodi z ravnimi in ukrivljenimi ploskvami?

{{ui:editor.tool.makeExact}} razvrsti trikotnike v območja, od katerih vsako ustreza eni ploskvi, in iz teh ploskev zgradi natančno telo CAD:

| V mreži | V natančnem telesu |
| --- | --- |
| Ravne stranice, dna in žepi | Vsaka ena ravna ploskev, ne glede na število trikotnikov |
| Izvrtine, zatiči in robovi, zaokroženi vzdolž ravne črte | Valji |
| Ugreznine, stožčasti deli in posneti robovi izvrtin | Stožci |
| Krogle in kupole | Krogle |
| Zaokrožitve okoli okroglih robov, utori za O-tesnila | Torusi |
| Prostooblikovana območja | Majhne ravne fasetke, kot prej |

Robovi med ploskvami postanejo daljice in krožni loki, kjer se dve ukrivljeni ploskvi stikata v svoji krivulji, pa zlepek (spline). Rezultat se sprejme samo, če se sklene v veljavno telo z enako prostornino kot mreža, sporočilo pa pove, kolikšen del površine je ostal v fasetkah.

Mreža ostane mreža v dveh primerih:

- **Večinoma prostooblikovana:** več kot polovica površine ne ustreza nobeni ravnini, valju, stožcu, krogli ali torusu. Sporočilo pove, koliko odstotkov jih je ustrezalo.
- **Luknje ali sekajoče se stene:** ploskve se ne morejo skleniti v telo. Mrežo popravi, na primer v rezalniku, in poskusi znova.

Ko je telo natančno, {{ui:editor.tool.fillet}} in {{ui:editor.tool.chamfer}} sledita enemu čistemu robu, {{ui:editor.tool.deleteFace}} pa odstrani celo zaokrožitev ali steno luknje, zato lahko del počistiš, preden gre v STEP. Več v razdelku [Uvoženo mrežo naredi natančno](/navodila/datoteke-in-shranjevanje.html#uvozeno-mrezo-naredi-natancno).

## Kaj, če ima STL več kot 400.000 trikotnikov?

{{ui:editor.tool.makeExact}} sprejme mreže do 400.000 trikotnikov. Finejšo zavrne s sporočilom, ki navede število njenih trikotnikov, ob uvozu mreže s 400.000 ali več trikotniki pa te urejevalnik enkrat opozori, da je velika. Najprej jo zmanjšaj:

1. Izberi del in v skupini {{ui:editor.section.surface}} ali v meniju desnega klika klikni {{ui:simplify.title}}.
2. Okno pokaže mrežo ob rezultatu in začne pri polovici trikotnikov. Vpiši odstotek ali število trikotnikov pod 400.000.
3. {{ui:simplify.keepEdges}} pusti vklopljeno, kot je na začetku. Ostri robovi in robovi lukenj tako ostanejo natanko tam, kjer so, ravne ploskve pa izgubijo večino trikotnikov.
4. Klikni {{ui:simplify.apply}} in nato {{ui:editor.tool.makeExact}}.

Če se poenostavitev ustavi nad tvojim številom, telo iz ravnih ploskev in ostrih robov ne more izgubiti več, ne da bi jih spremenilo. Z izklopljenim {{ui:simplify.keepEdges}} gre nižje, a lahko zaobli robove, ki jih {{ui:editor.tool.makeExact}} potrebuje.

Pod mejo vzemi mrežo, kakršna je prišla: rezultat je najčistejši. Iskanje in gradnja imata na voljo 90 sekund; mreža, ki potrebuje več, ostane, kakršna je, sporočilo pa predlaga, da del znova izvoziš z manj trikotniki ali ga poenostaviš. Če imaš izvirno datoteko CAD, je še bolje, da STEP izvoziš kar iz nje. Več v razdelku [Poenostavitev uvožene mreže](/navodila/datoteke-in-shranjevanje.html#poenostavitev-uvozene-mreze).

## Kaj gre v datoteko STEP in kaj ostane zunaj?

STEP nosi samo natančna telesa CAD, zato izvoz odloča telo za telesom:

| Telo | V datoteki STEP |
| --- | --- |
| Večina oblik iz urejevalnika: kvadri, valji, krogle, stožci, navoji, vzmeti, zobniki in besedilo | Natančna geometrija |
| Telesa z zaokroženimi ali posnetimi robovi ({{ui:editor.tool.fillet}}, {{ui:editor.tool.chamfer}}) | Natančna geometrija |
| Telesa, uvožena iz datoteke STEP | Njihova natančna geometrija iz datoteke |
| Mreža, narejena natančna z orodjem {{ui:editor.tool.makeExact}} | Njene ravnine, valji, stožci, krogle in torusi, ostalo kot ravne fasetke |
| STL, OBJ ali 3MF, ki ni narejen natančen | Natančen postane med izvozom, če ima največ 200.000 trikotnikov in je še dovolj časa, sicer ostane zunaj |
| Telo s površinsko teksturo | Šteje kot mreža: postane natančno, če je mogoče, sicer ostane zunaj |
| Večinoma prostooblikovana mreža, na primer figura ali sken | Ostane zunaj |
| Plošča z vzorcem ({{ui:shape.patties}}) | Ostane zunaj: nima natančne oblike |

Izvoz mreže naredi natančne tudi sam, a z manj prostora kot orodje: največ 200.000 trikotnikov in 20 sekund na mrežo ter 60 sekund za vse mreže enega izvoza. Če pred izvozom klikneš {{ui:editor.tool.makeExact}}, rezultat vidiš, izvoz STEP pa ga samo zapiše.

Po izvozu sporočilo našteje do tri telesa, ki so ostala zunaj, z razlogom, in prešteje ostala; kadar ni mogoče zapisati ničesar, ti predlaga STL. Datoteka je v milimetrih, z osjo Z navzgor, vsako telo pa obdrži svoje ime in barvo. Skupina gre v datoteko kot eno telo tam, kjer se njeni deli stikajo; z vklopljenim {{ui:inspector.multicolor}} ostane vsak del samostojno telo. Prvi izvoz STEP v seji enkrat naloži jedro CAD, približno 22 MB. Več v razdelku [Izvoz](/navodila/datoteke-in-shranjevanje.html#izvoz).

## Kako pretvoriš STL v 3MF?

1. Uvozi STL kot zgoraj in preveri velikost.
2. Klikni {{ui:editor.export}}, izberi **3MF** in klikni **Izvozi 3MF**.

Trikotniki ostanejo natanko taki, kot so bili: 3MF grobe mreže ne zgladi. Pretvorba doda vse, česar STL nima. 3MF iz urejevalnika navede enoto, milimetre, zato rezalniku ni treba ugibati. Vsako telo je svoj objekt z imenom in barvo, telesa, ki se prekrivajo, pa se združijo samo, če imajo isto barvo. Zraven gre majhna slika modela za predogled datoteke.

Zato je 3MF pravi način, da več datotek STL združiš v eno: uvozi jih vse, jih razporedi in izvozi en 3MF, v katerem vsaka ostane del, ki mu lahko dodeliš svoj filament. Dele enega modela, izvožene kot ločene datoteke, na primer figuro po kosih, spet sestaviš, če pred uvozom v oknu za uvoz vklopiš {{ui:import.keepMeshPosition}}.

3MF iz urejevalnika vsebuje model in sliko, brez nastavitev tiska. Če ima projekt več plošč ({{ui:editor.tool.buildPlates}}), okno za izvoz pod {{ui:export.plates}} vpraša, kaj naj izvozi: rezalnik odpre datoteko kot eno ploščo, zato {{ui:export.platesEach}} zapiše vsako ploščo v svojo datoteko.

## Kako pretvoriš STEP v STL za tisk?

1. Klikni {{ui:editor.import}} in spusti datoteko STEP, `.step` ali `.stp`.
2. Klikni {{ui:editor.export}} in izberi **STL** za en del ali **3MF**, če naj deli ostanejo ločeni.
3. Klikni **Izvozi STL** in shrani datoteko ali pritisni **Pošlji v 3DnaKlik**, da dobiš ceno tiska.

Jedro CAD prebere datoteko STEP in njene ploskve takoj razdeli na trikotnike. En sam del dobi fino mrežo: trikotniki so od prave površine oddaljeni največ 0,001 mm na vsakih 10 mm diagonale dela, pri delu s 100 mm torej največ 0,01 mm, na krivinah pa se vsaka fasetka od sosednje obrne za največ 0,1 radiana (približno 6°). Deli sestava dobijo standardno nastavitev jedra. Te nastavitve ne moreš spremeniti; STL se zapiše iz teh trikotnikov kot binarna datoteka s številkami v milimetrih.

Natančna geometrija ostane pri telesu. Če vanj izrežeš luknje, mu zaokrožiš robove ali ga premakneš, poznejši izvoz STEP še vedno zapiše prave ploskve, STL in 3MF pa dobita trikotnike.

Datoteka STEP z več telesi, na primer sestav iz drugega programa CAD, pride kot eno telo za vsak del, z njegovim imenom in barvo, njeni sestavi pa postanejo svežnji. Tako se prebere do 400 delov; datoteka z več deli pride kot eno telo. STL telesa, ki se prekrivajo, spoji v eno mrežo, 3MF pa jih obdrži ločena.

## Pogosta vprašanja

### Je pretvorba STL v STEP brezplačna in se moja datoteka kam naloži?

Urejevalnik je brezplačen in ne potrebuje računa. Uvoz, {{ui:editor.tool.makeExact}} in izvoz STEP tečejo v tvojem brskalniku, datoteka pa ostane na tvojem računalniku. Zapusti ga šele, ko pritisneš **Pošlji v 3DnaKlik** za ponudbo tiska.

### Zakaj ima moj STEP še vedno majhne trikotnike?

To so območja, ki ne ustrezajo nobeni ravnini, valju, stožcu, krogli ali torusu, na primer prostooblikovan ročaj ali ukrivljene stene izbočenih črk. {{ui:editor.tool.makeExact}} jih obdrži kot majhne ravne fasetke, sporočilo pa pove, kolikšen del površine so. Če obstaja izvirna datoteka CAD, izvozi STEP iz nje; sicer ta območja nariši znova.

### Ali lahko v STEP pretvorim tudi OBJ ali 3MF?

Da, enako kot STL. Barvni OBJ ali 3MF pride kot eno telo za vsako barvo, {{ui:editor.tool.makeExact}} pa dela z enim telesom naenkrat, zato jih izberi enega za drugim. Telo, ki ga pustiš kot mrežo, naredi natančno izvoz STEP sam, do 200.000 trikotnikov.

### Kako sploh naredim datoteko STL?

Del nariši v urejevalniku ali uvozi datoteko STEP, OBJ ali 3MF, nato klikni {{ui:editor.export}}, izberi **STL** in klikni **Izvozi STL**. Telesa, ki se prekrivajo, se spojijo v eno mrežo. Kako narediš [svoj prvi del](/vodici/3d-modeliranje-za-zacetnike.html), pokaže vodič za začetnike.
