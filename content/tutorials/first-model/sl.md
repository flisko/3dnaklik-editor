---
slug: 3d-modeliranje-za-zacetnike
title: 3D modeliranje za začetnike: tvoj prvi del za tisk
description: 3D modeliranje za začetnike: v brskalniku zgradi stojalo za pisala iz kvadra in treh lukenj, zaobli vogale in izvozi STL. Brezplačno in brez računa.
summary: Iz kvadra in treh lukenj zgradi stojalo za pisala, zaobli mu vogale in ga v približno 15 minutah izvozi za tisk.
updated: 2026-12-10
time: 15 min
level: beginner
---

3D modeliranja se najhitreje naučiš, če od začetka do konca narediš en uporaben del. Tu v brezplačnem 3DnaKlik 3D urejevalniku zgradiš stojalo za pisala: kvader s tremi žepi, ki jih izrežejo luknje, in zaobljenimi vogali. Na koncu ga izvoziš kot STL ali 3MF, pripravljenega za tisk. Ta program za 3D modeliranje teče v brskalniku, brez namestitve in brez računa.

## Kaj boš zgradil

Stojalo meri 80 × 30 × 40 mm in ima tri 14 mm široke žepe za pisala in flomastre nad 3 mm debelim dnom. Sestavljeno je iz štirih preprostih oblik:

| Oblika | Vrsta | Mere | {{ui:inspector.position}} X / Y / Z |
| --- | --- | --- | --- |
| {{ui:shape.box}} | {{ui:inspector.solid}} | 80 × 30 × 40 mm | 0 / 0 / 0 |
| {{ui:shape.cylinder}} | {{ui:inspector.hole}} | premer 14 mm, višina 40 mm | -22 / 0 / 3 |
| {{ui:shape.cylinder}} | {{ui:inspector.hole}} | premer 14 mm, višina 40 mm | 0 / 0 / 3 |
| {{ui:shape.cylinder}} | {{ui:inspector.hole}} | premer 14 mm, višina 40 mm | 22 / 0 / 3 |

Najprej si zapomni eno samo zamisel: trdno telo ostane, luknja pa odvzame material telesom, ki se jih dotika, ko jih združiš v skupino. Tako nastanejo vse izvrtine, utori in žepi.

## Začni nov projekt

Odpri [urejevalnik](/sl/) in klikni {{ui:dashboard.createDesign}}. Odpre se prazna delovna ravnina: mreža je tiskalna plošča, sprva velika 325 × 320 mm, kot plošča tiskalnika Bambu Lab H2C.

## Postavi kvader

1. V orodni vrstici klikni {{ui:editor.addShape}} in pod {{ui:library.section.basic}} izberi {{ui:shape.box}}.
2. Klikni na delovno ravnino, da ga odložiš.
3. V lastnostih na desni vpiši {{ui:prop.width}} 80, {{ui:prop.length}} 30 in {{ui:prop.height}} 40 in po vsaki vrednosti pritisni [[Enter]].
4. Odpri kartico {{ui:inspector.position}} in vpiši 0 za X in 0 za Y.

Vpisovanje je natančnejše od vlečenja ročic. {{ui:prop.width}} teče od leve proti desni (X), {{ui:prop.length}} od spredaj nazaj (Y), X 0 in Y 0 pa je sredina plošče. Več o tem v poglavju [Vpiši lego](/navodila/izbiranje-in-razporejanje.html#vpisi-lego).

## Dodaj tri žepe za pisala

1. Klikni {{ui:editor.addShape}}, izberi {{ui:shape.cylinder}} in klikni kamorkoli na ploščo.
2. {{ui:prop.diameter}} nastavi na 14, {{ui:prop.height}} pa na 40.
3. Klikni {{ui:inspector.hole}} ali pritisni [[H]]. Valj postane prosojen.
4. Pod {{ui:inspector.position}} vpiši X -22, Y 0 in {{ui:prop.positionZ}} 3.
5. Pritisni [[Ctrl]]+[[D]], da luknjo podvojiš, in kopiji vpiši X 0, Y 0 in Z 3.
6. Še enkrat pritisni [[Ctrl]]+[[D]] in vpiši X 22, Y 0 in Z 3.

Z je višina spodnjega roba oblike: ker se luknje začnejo 3 mm visoko, pod žepi ostane dno, z višino 40 mm pa segajo čez vrh kvadra. Luknja naj vedno malo pogleda čez ploskev, ki jo odpre, da rez čisto prereže material.

## Izreži žepe z združevanjem

1. Pritisni [[Ctrl]]+[[A]], da izbereš vse štiri oblike.
2. Klikni {{ui:editor.tool.group}} ali pritisni [[Ctrl]]+[[G]].

Luknje odvzamejo material kvadru in štiri oblike postanejo en del. Nič se ne izgubi: {{ui:editor.tool.ungroup}} skupino spet razstavi, če želiš kakšen žep premakniti. Več v poglavju [Telesa in luknje](/navodila/telesa-in-luknje.html#zdruzevanje-v-skupino).

## Zaobli vogale

1. Ko je skupina izbrana, v orodni vrstici klikni {{ui:editor.tool.fillet}} ali pritisni [[B]].
2. V oknu orodja klikni {{ui:edge.verticalEdges}}, da izbereš štiri pokončne vogale.
3. {{ui:edge.radius}} nastavi na 5 mm.
4. Klikni {{ui:edge.apply}} in nato {{ui:edge.done}}.

Robove obdelaj na koncu, po združevanju, saj zaobljen rob pripada končnemu telesu. Če želiš, na enak način posnemi še spodnje robove za 0,5 mm ([[Shift+B]], nato {{ui:edge.bottomEdges}}): tako se prva plast ne razleze v »slonjo nogo«. Več v poglavju [Posnetje in zaokrožitev robov](/navodila/robovi-in-izdolbljenje.html#posnetje-in-zaokrozitev-robov).

## Preveri in izvozi

1. V skupini {{ui:editor.group.combine}} klikni {{ui:editor.tool.printCheck}}. Zelena vrstica pomeni, da ni težav, oranžna pove, kaj je narobe in kje.
2. Klikni {{ui:editor.export}} ali pritisni [[Ctrl]]+[[E]].
3. Izberi **STL**, najpreprostejšo obliko, ali **3MF**, če želiš ohraniti imena in barve.
4. Klikni **Izvozi STL** in datoteko prenesi za svoj rezalnik ali pa pritisni **Pošlji v 3DnaKlik**, da se model odpre v takojšnji ponudbi 3DnaKlik. Nič ni naročeno, dokler ne zaključiš nakupa.

Stojalo se natisne tako, kot si ga zgradil: z ravnim dnom na plošči in žepi, odprtimi navzgor, zato ne potrebuje podpor. Vsaka stena je debela vsaj 8 mm, precej več od [najmanj 0,8 mm](/navodila/tiskanje.html#debelina-stene-zracnost-in-posnetja), ki jih potrebuje šoba 0,4 mm.

## Pogosta vprašanja

### Je 3DnaKlik 3D urejevalnik brezplačen program za 3D modeliranje za začetnike?

Da. Je brezplačen in teče v spletnem brskalniku, brez namestitve in brez računa. Dele gradiš iz preprostih oblik, kot sta kvader in valj, mere vpisuješ natančno, luknje pa izrežeš z združevanjem v skupino. Projekti so shranjeni v pomnilniku brskalnika, zato jih občasno varnostno kopiraj z {{ui:dashboard.backupAll}} na začetni strani.

### Kakšna je razlika med trdnim telesom in luknjo?

Trdno telo je material, ki ostane v delu. Luknja odvzame material vsem telesom, ki se jih dotika, ko oblike združiš v skupino; do takrat le kaže, kje bo material izginil. Z [[H]] izbrano obliko spremeniš v luknjo, z [[S]] pa spet v trdno telo.

### Naj izvozim STL ali 3MF?

STL je najpreprostejša in najbolj razširjena oblika, ki jo odpre vsak rezalnik; telesa, ki se prekrivajo, se združijo v eno mrežo. 3MF ohrani vsako telo kot samostojen del z imenom in barvo, kar potrebuješ za večbarvni tisk. Takojšnja ponudba 3DnaKlik sprejme obe obliki.
