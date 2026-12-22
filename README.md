# 3DnaKlik fork: 3DnaKlik 3D Editor

**3DnaKlik 3D Editor** (Slovenian: *3DnaKlik 3D urejevalnik*) is the free browser CAD editor of the Slovenian
3D printing service [3DnaKlik](https://3dnaklik.si). It is a **modified version of
[layerling](https://github.com/henmedia/layerling)**, itself a modified version of
[SketchForge-3D](https://github.com/Formsmith746/SketchForge-3D), and like them it is licensed under the
**GNU Affero General Public License v3.0 only** (`AGPL-3.0-only`, see [LICENSE](LICENSE)). The copyright of
layerling's and SketchForge's contributors stands as written in the upstream README below; the changes of this fork
(since December 2026) are by 3DnaKlik and are under the same licence. The source of what runs is this repository:
<https://github.com/flisko/3dnaklik-editor>, linked from the footer of every page.

**Where it runs:** the static export, at the root of <https://tools.3dnaklik.si>, as a site of its own: not inside
a frame, so folder access, install-as-app and offline use work as upstream's do. <https://3dnaklik.si> links to it,
and "Send to 3DnaKlik" in the export window hands the finished model to that site's instant quote (below). It may only
be framed by `3dnaklik.si` origins (`vercel.json`).

**Build:** Node 22.18 or newer, then `npm ci && npm run export`; the site is in `apps/web/.next-export/`.
`npm run ci` runs the type check and the unit tests. Importing the repository in Vercel needs no settings:
`vercel.json` holds the install and build commands, the output directory and the headers.

**Sync with upstream:**

```sh
git remote add upstream https://github.com/henmedia/layerling.git   # once
git fetch upstream --tags
git merge v1.212.0        # the upstream release tag to take; last taken: v1.211.0
npm ci && npm run ci && npm run export
```

On a conflict in a brand asset keep ours (`git checkout --ours <file>`). Look for new brand assets too: upstream's
Christmas logo, `layerling-logo-xmas.svg`, which it shows all December, is replaced in place by ours like the others. If `tests/unit/forkBrandName.test.ts`
fails after a merge, upstream added or reworded a sentence that names the program: add or adjust its wording in
`apps/web/src/lib/brandName.ts` (English and Slovenian; other languages are renamed by rule).

**Fork-specific files** (everything else is upstream's):

- New: `vercel.json`, `apps/web/.env.production` and `apps/web/.env.development` (identical; the installation's
  settings), `apps/web/src/lib/brandName.ts` (the product name, put in by `translate()`),
  `apps/web/src/lib/languageParam.ts` (`?lang=<code>` from the host page), `apps/web/src/lib/forkFooter.ts` (order
  link, credit, source label), `tests/unit/forkBrandName.test.ts`, `tests/unit/forkLanguageParam.test.ts`,
  `tests/unit/forkConfig.test.ts`.
- Changed: `apps/web/src/app/layout.tsx` (name, metadata from `forkLandingMeta.ts`, the start page's head script,
  theme colour),
  `apps/web/src/lib/i18n.ts` (the hooks for the two files above), `apps/web/src/components/AppFooter.tsx` (order link,
  source and credit; no upstream community links; legal pages in a new tab), `apps/web/src/lib/useAppUpdate.ts` and
  `apps/web/src/lib/appUpdate.ts` (two switches, below), the brand name in `apps/web/src/app/page.tsx` and
  `apps/web/src/components/workplane/SecondaryToolbar.tsx`, the default plate in
  `apps/web/src/lib/workplaneSettings.ts` (325 × 320 mm, the H2C as 3dnaklik.si states it), the brand assets in
  `apps/web/public/assets/layerling/` and `apps/web/public/favicon.ico` (replaced in place under upstream's names),
  `apps/web/public/manifest.webmanifest`, `robots.txt`, `view.html`, `scripts/social-card.html`, this section, and
  the upstream tests that check sentences naming the program (`tests/unit/webglErrorScreen.test.ts`,
  `tests/unit/lylNewerVersion.test.ts`, `tests/unit/importFromTinkercad.test.ts`,
  `tests/unit/newerDesignDialog.test.ts`, `tests/unit/audit-gp24-04-safemode-storage.test.ts`, `tests/unit/audit-gp25-02-safemode-timeout-text.test.ts`), one that takes upstream's default plate for
  granted (`tests/unit/audit-gp24-05-shadow-frustum.test.ts`), the name the 3D mouse driver lists
  the editor under (`apps/web/src/lib/spaceMouseConnection.ts`), and one line in `scripts/generate-service-worker.mjs`: `/support.html` and `/logos.html`,
  which `vercel.json` redirects to upstream's own pages, stay out of the offline copy (a redirect to another site
  cannot be stored, and the service worker would never install).
- Brand theme (colours and fonts; layout is upstream's): `scripts/generate-3dnaklik-theme.mjs` writes
  `apps/web/public/assets/theme/3dnaklik-theme.css` on every dev start, build and export (never committed) by
  re-emitting each colour declaration of the app's sheets on the 3DnaKlik palette, so new upstream UI is themed
  without hand edits. With it: `apps/web/public/assets/3dnaklik/fonts/` (Space Grotesk and Inter, OFL),
  `apps/web/src/lib/appTheme.ts` (one dark theme, no switch), the 3D view's colours in
  `apps/web/src/lib/workplaneGrid.ts`, the removed theme switch in `page.tsx`, `SecondaryToolbar.tsx` and
  `WorkspaceSettingsModal.tsx`, `tests/unit/brandTheme.test.ts`. Never edit `globals.css` for the brand.
- Send to 3DnaKlik: `apps/web/src/lib/sendBridge.ts`, one line in `app/page.tsx`
  (`createEmbedHostLink(...) ?? createSendBridgeLink(...)`), `tests/unit/forkSendBridge.test.ts`. Upstream's
  `docs/EMBEDDING.md` protocol hands an export to the app that frames the editor; unframed there is nobody to hand
  it to. Here the export window's button loads the main site's bridge page in a hidden frame on the click, posts it
  the file with the same `layerling:*` messages, waits for `layerling:stored` (or `layerling:refused`), and opens
  the main site's receiving page, in a new tab or, when the browser opens none, in this one. The bridge keeps the
  file in the browser's storage of its own site until the receiving page takes it: nothing is uploaded on the way,
  and the two sites being one site to the browser (`tools.3dnaklik.si`, `3dnaklik.si`) is what makes that storage
  shared. The button's hint is reworded in `brandName.ts`. Framed by an app that introduces itself, upstream's link
  is used unchanged.
- Opened from the main site: `apps/web/src/lib/resumeParam.ts`: `/?editor=1&resume=1` reopens the design worked on
  last (one line in `page.tsx`), so a returning visitor does not get a new empty design each time. Inside a frame:
  `apps/web/src/lib/framedScrollGuard.ts` (the mouse wheel stays in the editor), linked from `layout.tsx`, and one
  line in `apps/web/src/components/InstallAppHint.tsx` (no install-as-app card there).
- One theme, so the colours upstream applies in its light theme only (window background, workplane, sketch,
  "Classic look") apply here: `workplaneGrid.ts`, the sketch rules in the theme generator's `EXTRAS`, and the
  labels without "(light theme)" in `apps/web/src/lib/brandName.ts`; `tests/unit/forkViewColours.test.ts`.
- User guide (`/guide/`, `/navodila/`, ...; layout is upstream's, `docs/guide/` is never edited): `scripts/guide-brand.mjs`
  puts in the name, look, footer and robots tag at build time, with hooks marked in `scripts/build-guide.mjs`; English
  and Slovenian sentences that would read wrong or are not true here are reworded in its `GUIDE_REWRITES`. If
  `tests/unit/forkGuideBrand.test.ts` names a wording that is gone after a merge, adjust that pair.

**Start page and search.** The site is open to search engines (`robots.txt` allows all and names the sitemap; no
`X-Robots-Tag` header). The start page is a landing page in English at `/` and in Slovenian at `/sl/`, each the
other's `hreflang`, written into the exported HTML (visible text, not hidden: what a search engine or an AI crawler
that runs no script reads is what a visitor sees) with WebApplication, WebPage, WebSite and Organization data.
- Files: `apps/web/src/lib/forkLanding.ts` (copy in both languages, addresses, structured data, the head script),
  `apps/web/src/lib/forkLandingMeta.ts` (title, description, canonical, `hreflang`, Open Graph),
  `apps/web/src/components/ForkLanding.tsx` and `forkLanding.css` (hero, steps, features, print band, questions,
  learn links), `apps/web/src/app/sl/page.tsx`, `apps/web/public/assets/3dnaklik/landing/` (the hero picture,
  a screenshot of the editor), `scripts/fork-export-pages.mjs` (`<html lang="sl">` in the exported `sl/index.html`),
  `apps/web/src/lib/forkStartView.ts` (landing or designs), `tests/unit/forkLanding.test.ts`. In upstream's
  `page.tsx` five lines: the import, `<ForkStaticStart />` before the app mounts (in place of upstream's hidden
  `StaticIntro`), `<ForkLandingHero>` in place of `DashboardWelcome` (it gets the designs and "continue"),
  `<ForkLandingSections />` above the footer, and no `onShowWelcome` on the footer (the card it brought back is gone).
- Behaviour: `/` and `/sl/` show the landing to every visit, designs stored or not: the site's front page is not
  the workshop. With designs stored, the hero offers "Continue" (the last design, by name) and "My designs" (with the
  count) instead of its two start buttons, which move to a line under them. While the hero stands, `forkLanding.css`
  hides the rest of upstream's start page (tiles, update and install cards, hints, the designs and their backup
  notes). The designs (upstream's start page, with the print band and the links under it) show once asked for, and
  for the rest of the tab's visit (`sessionStorage`): "My designs" or "Continue", a design started or opened from the
  landing and closed again, an address with `?designs`, an address that opens the editor (`/?editor=1`, the main
  site's link), and the installed app (`display-mode: standalone`). The head script (`START_BOOT_SCRIPT`) reads the
  same before the first paint: `data-start="app"` (a spinner instead of the landing), `"designs"` (the landing's
  HTML hidden), `"redirect"` (a Slovenian browser sent from `/` to `/sl/`; search engines read `/` as it is).
  Switching the language on the start page moves the address between `/` and `/sl/`; `languageParam.ts` reads `/sl/`
  as a choice of Slovenian.
- Guide: English and Slovenian pages are indexed and name only each other as `hreflang`; other languages and
  English fallbacks are `noindex, follow`, and the print page stays `noindex, nofollow` as upstream has it
  (`guidePageIndexed` in `guide-brand.mjs`). The sitemap lists the two start pages, those guide pages and the tutorials.
- Tutorials: `content/tutorials/<id>/en.md` and `sl.md` (front matter: `slug`, `title`, `description`, `summary`,
  `updated`, `time`, `level`; the body in the guide's markup, `{{ui:key}}` for the editor's own labels).
  `scripts/build-tutorials.mjs` renders them with the guide's renderer to `/tutorials/` and `/vodici/` (never
  committed), each with its twin as `hreflang`, TechArticle and Breadcrumb data, the editor link near the top and
  the print quote at the end (`utm_campaign` = the tutorial's id), adds them to the sitemap and writes `/llms.txt`.
  It runs after the guide in `npm run guide` and `scripts/build-static-export.mjs`.
- IndexNow: the key file at `apps/web/public/<key>.txt`; submit changed addresses to `https://api.indexnow.org/indexnow`
  with that key and `keyLocation`.

**Settings** (`apps/web/.env.production`): `NEXT_PUBLIC_SOURCE_CODE_URL` (this fork), `NEXT_PUBLIC_IMPRINT_URL` and
`NEXT_PUBLIC_PRIVACY_URL` (main-site pages), `NEXT_PUBLIC_SUPPORT_HINT=off` (no upstream donation link),
`NEXT_PUBLIC_ANNOUNCEMENTS=off` and the fork's own `NEXT_PUBLIC_UPDATE_CHECK=off` (no requests to GitHub: a visitor's
browser talks to this origin only, and to 3dnaklik.si once the visitor opens the AI panel), and the fork's `NEXT_PUBLIC_RELEASES_SOURCE_URL` (the version in the footer links
to upstream's release notes, as this fork carries upstream's version numbers). The fork's
`NEXT_PUBLIC_SEND_TARGET_NAME`, `NEXT_PUBLIC_SEND_BRIDGE_URL` and `NEXT_PUBLIC_SEND_RECEIVE_URL` name the send
target: the button's name, the bridge page and the receiving page (`{lang}` becomes `sl` or `en`), both of one https
origin. The main site is contacted only when a visitor presses that button. For a local run of both sites, build
with the two addresses set to `http://localhost:3000/...` in the environment.

**The AI panel** (the account, API client, tool runner and build loop are `apps/web/src/lib/forkAi*.ts` and
`forkAccount.ts`, `forkEditorCommands.ts`; the panel itself comes later). `NEXT_PUBLIC_MAIN_SITE_API` is the main site the
browser calls with the visitor's session cookie, and only after the visitor opens the panel (nothing runs at import
time); `NEXT_PUBLIC_SLICER_BACKEND_URL` is where signed download links of a finished generation point;
`NEXT_PUBLIC_AI_PANEL` is the static kill switch: 1 since the launch (11 December 2026), 0 hides the panel (`aiPanelEnabled()` also wants an https main
site, or `http://localhost` in development). Local testing: put `NEXT_PUBLIC_AI_PANEL=1` and
`NEXT_PUBLIC_MAIN_SITE_API=http://localhost:3001` in `apps/web/.env.development.local` (git-ignored). The tool list Claude
works with is built by `npm run guide` into `apps/web/public/ai/` (git-ignored, `scripts/fork-ai-toolset.mjs`).

---

<div align="center">
  <table>
    <tr>
      <td width="145" align="center">
        <img src="apps/web/public/assets/layerling/layerling-logo.svg" width="110" alt="layerling logo">
      </td>
      <td>
        <h1 align="right">layerling</h1>
        <h3 align="right">Easy 3D CAD for 3D printing</h3>
        <p align="right">
          Drop a shape, cut a hole, round an edge, print it. In your browser, with no account and no CAD background.
        </p>
      </td>
    </tr>
  </table>

  <p>
    <a href="LICENSE"><img alt="GNU AGPLv3 license" src="https://img.shields.io/badge/license-AGPLv3-663399"></a>
    <img alt="No account needed" src="https://img.shields.io/badge/no%20account-nothing%20to%20sign%20up%20for-dd7906">
    <img alt="Made for 3D printing" src="https://img.shields.io/badge/made%20for-3D%20printing-ff9e2c">
    <a href="#layerling-mcp-skill"><img alt="Drivable by AI" src="https://img.shields.io/badge/AI--drivable-MCP%20server-16c0d4"></a>
  </p>

  <p><strong>English</strong> · <a href="README.de.md">Deutsch</a> · <a href="README.es.md">Español</a> · <a href="README.nl.md">Nederlands</a> · <a href="README.pl.md">Polski</a> · <a href="README.sv.md">Svenska</a> · <a href="README.ar.md">العربية</a> · <a href="README.ko.md">한국어</a> · <a href="README.ja.md">日本語</a> · <a href="README.zh-cn.md">简体中文</a> · <a href="README.zh-tw.md">繁體中文</a></p>
</div>

<p align="center">
  <img src="docs/media/screenshot-en.png" width="763" alt="layerling in the browser">
</p>

<p align="center"><em>layerling in the browser</em></p>

<p align="center"><a href="https://layerling.com/guide/index.html"><strong>User guide</strong></a>, step by step and with pictures</p>

## Who It Is For

You own a 3D printer and want a part that fits, not a career in CAD. layerling works like Tinkercad – shapes on a plate, holes, group, export – and keeps going where Tinkercad stops: fillets, threads, sketches, hollowing, splitting, and exact CAD geometry all the way into a STEP file.

Free, no account, nothing to install: open **https://layerling.com/** and build. Your designs stay in your own browser – or, if you run your own copy, on your own server.

## What You Can Do

- **Build the way you know it** – drag shapes onto the plate, turn them into holes, group, align, snap to other parts, Alt-drag for a copy. Type exact sizes and positions when you need them, put the workplane on any face, set shapes down on sloped faces. Keep a long object list tidy with folders.
- **Finish the edges** – chamfer or fillet any edge, round it out concave, and change or remove it later. The geometry stays exact.
- **Draw and shape** – sketches with exact lengths and angles, extruded, revolved, swept or lofted into bodies; a photo traced into lines. Hollow a body to an even wall, split or stretch it at a plane, offset, punch, hull, intersect.
- **Parts that fit together** – threads (metric, UNC/UNF, G and NPT), screws, nuts and tapped holes, holes for heat-set inserts and magnets, lids that snap, latch or seal with a gasket, print-in-place hinges and cable chains, gears (including worm and throated worm wheel drives), GT2, V-groove and rope pulleys (with optional thrust rings or ball bearing seats), and a clearance check before you print.
- **Ready-made helpers** – over a hundred shapes and tools: Gridfinity bins and baseplates, Raspberry Pi boards and connector cut-outs, fans, springs, vases, hole patterns and surface textures, molds, cookie cutters, flexi figures, name tags, text along a curve.
- **Print it well** – more than 230 printer plates, several plates per design, overhangs marked, a print check that finds thin walls and floating parts, support ribs, and colour painting for multicolour prints.
- **Files in, files out** – import STL, OBJ, 3MF, STEP, SVG and DXF, and turn a downloaded mesh into an exact body. Export STL, 3MF and OBJ with colours, STEP, SVG, DXF, and a 1:1 drawing as PDF.
- **Your way of working** – 27 languages, millimetres or inches, mouse buttons like your slicer or CAD program, 3D mouse, tablet and pen, command search (Ctrl+K), keys and ribbon of your own, and a simple mode for classes.

**[Everything layerling can do](https://layerling.com/guide/features.html)** – the complete list, with every option, in the user guide.

> **An AI can build along with you.** layerling ships an MCP server: Claude, Codex, Antigravity and other AI clients see your open
> editor and build in it while you watch – add shapes, change measurements, round edges, read the scene back. It runs on a copy
> you run yourself; on layerling.com the AI connection is off. Setup: [layerling MCP Skill](#layerling-mcp-skill). The easiest
> way: give your AI assistant the link to this project and ask it to set everything up.

### Coming From Tinkercad?

You will recognise everything: the plate, solids and holes, group and ungroup, bundle (Ctrl+B), Alt-drag for a copy, setting shapes down on faces like Cruise – and one click in the settings makes the work area look like Tinkercad too. What layerling adds is listed above.

It is not a full CAD package: there is no parametric timeline and no assemblies. And you can **run it yourself**: install it as an app (it then starts without internet), or host your own copy on Windows, a NAS or a home server – see [Getting Started](#getting-started).

### Videos

Made by others, not by this project:

<!-- videos:start -->
- [Layerling Tutorials](https://www.youtube.com/playlist?list=PLZ-ZWS0D1JIk) – HL ModTech (English). A playlist by a Tinkercad user, so far with a look at layerling of about 23 minutes (free, browser-based CAD that extends Tinkercad), a deeper dive into its features and a short update on printed threads.
- [Layerling – Playlist](https://www.youtube.com/playlist?list=PLCsBmX2kOGWs) – Making Layers (English). A series about layerling, so far with "Tinkercad alternative / upgrade? Introducing Layerling!", an overview for people coming from Tinkercad, and "Layerling Sketch Tools!" on the sketch tools.
- [Layerling](https://www.youtube.com/playlist?list=PLYqVFeqYBrPE) – TECHNOBENTO (English). A playlist about layerling, so far with “A new way to sketch in Layerling”.
- [Layerling CAD Videos](https://www.youtube.com/playlist?list=PLc09BHr_6nn8) – Printology (English). A playlist about layerling, so far with “I'm 100% In on Layerling - The Next Big Free CAD” and “Layerling Features That Blow Tinkercad Out Of The Water”.
- [I Tried Layerling After Tinkercad… Is It REALLY Better?](https://youtu.be/5DpOxdoNwqs) – Maker Mates Studio 3D Printing (English). Someone coming from Tinkercad tries layerling and compares the two.
- [Print by Layer](https://www.youtube.com/playlist?list=PLejZBz4L7CGQ) – Print N Repeat (English). A playlist about layerling, so far with “The EASIEST Way to Design Hinges in Layerling” and “The EASIEST Way to 3D Model Threads!”.
- [LAYERLING TUTORIAL](https://www.youtube.com/playlist?list=PLeO8WpNAyBw8) – 3D BOE (German). A playlist in German for getting started and for practice: the basics and hollowing, plus step-by-step projects such as boxes with lid, hinge and latch, bottles with screw caps, keychains, chess pieces and cookie cutters.
- [Começando no Layerling](https://www.youtube.com/playlist?list=PLb1yAFnn3_K0) – Oficina 3D Maker (Portuguese). A playlist in Portuguese for getting started, so far with five videos: first steps in 3D modelling, getting to know layerling in the browser, making a vase, hollow walls, lids and chamfers, and Combine and hole patterns.
- [Layerling en español | Del primer contacto al proyecto completo](https://www.youtube.com/playlist?list=PLVWA8wsStnyw) – Random Maker (Spanish). A playlist in Spanish, from a first look at layerling to complete projects: how it differs from Tinkercad, a point-by-point comparison and moving projects over.
- [Proyectos en Layerling](https://www.youtube.com/playlist?list=PLTEdmvVC2bxs) – Fulcro 1900 (Spanish). A playlist of projects in layerling, so far with an introduction to layerling as a free tool more complete than Tinkercad, desk accessories (three models), a phone case, and a threaded rod, nut and screw.
- [Layerling](https://www.youtube.com/playlist?list=PLQuXPoMXTnRQ) – Werkplaats Marc (Dutch). A playlist about layerling, so far with a first look for Tinkercad users (“Layerling - De Gratis Tussenstap van Tinkercad naar Fusion 360”) and a tutorial on sketches: tracing a photo, revolve and sweep along a path (“Schetsen Uitgelegd”).
<!-- videos:end -->

## Getting Started

The shortest way is the hosted version. Nothing to install, nothing to sign up for – open it and build:

**https://layerling.com/**

The rest of this section is about running your own copy: on your computer, or on a machine in the workshop that everyone opens in their browser. Wherever the app is served from, nothing is sent to anyone else: designs stay in the browser they were made in (or in the server folder you set up yourself), and exports download straight to the person's own computer.

### Windows Quickstart

Never used a terminal before? On a Windows 11 (or current Windows 10) machine with nothing installed yet, open
**PowerShell** (search for it in the Start menu, no administrator rights needed) and paste this one line:

```powershell
irm https://raw.githubusercontent.com/henmedia/layerling/main/scripts/windows-quickstart.ps1 | iex
```

It installs Git and Node.js if they are missing, downloads layerling into `%USERPROFILE%\layerling`, and opens it in
your browser at `http://127.0.0.1:3000/`. Leave the PowerShell window open while you use layerling; `Ctrl+C` in that
window stops it.

Run the very same line again whenever you want to **update** layerling – it notices the existing folder and pulls the
latest version instead of downloading it a second time. The script itself lives at
[`scripts/windows-quickstart.ps1`](scripts/windows-quickstart.ps1), so you can read exactly what it does before
running it, or download it and run it locally instead of piping it into PowerShell.

#### Opening It Again Later

The one-liner above also leaves a shortcut named **“Start layerling”** on your desktop. Double-click it whenever you
want to open layerling again – no PowerShell, no re-installing, no re-downloading, just the server starting and your
browser opening on its own. It also **updates layerling first** (when the folder has no changes of your own) and opens the
browser only once the server is really ready. Its window says what the update check found, for example “layerling is up to date - version 1.183.0”. If layerling is already running, it starts no second server and does not
update underneath the running one - it just opens the page. Wanted layerling somewhere else, say on another drive? Run the script with
the folder you want:

```powershell
& ([scriptblock]::Create((irm https://raw.githubusercontent.com/henmedia/layerling/main/scripts/windows-quickstart.ps1))) -InstallPath "D:\3DPrinter\Layerling"
```

If your shortcut was made by an older version of the script, run the one-liner once more; it replaces the shortcut with the new one.

Prefer doing it by hand? Open PowerShell and run:

```powershell
cd $env:USERPROFILE\layerling
npm run dev
```

then open `http://127.0.0.1:3000/` yourself. `Ctrl+C` in that window stops it either way.

### macOS Quickstart

On a Mac, open the **Terminal** app (press Cmd+Space, type `Terminal`, press Enter) and paste this one line:

```bash
curl -fsSL https://raw.githubusercontent.com/henmedia/layerling/main/scripts/mac-quickstart.sh | sh
```

It needs Git and Node.js 22.18 or newer. If one is missing, the script says what to install (macOS offers the developer tools with Git in a window, Node.js comes as an installer from [nodejs.org](https://nodejs.org); with Homebrew it installs them itself) and stops, so you can run the same line again. Then it downloads layerling into `~/layerling`, puts **"Start layerling"** on your desktop and opens layerling in your browser at `http://127.0.0.1:3000/`. Leave the Terminal window open while you use layerling; `Ctrl+C` in that window stops it.

Run the same line again whenever you want to **update**: the existing folder is kept, and starting layerling pulls the latest version first. The script lives at [`scripts/mac-quickstart.sh`](scripts/mac-quickstart.sh), so you can read what it does before you run it. For another folder: `LAYERLING_DIR=~/3D/layerling sh mac-quickstart.sh` (after downloading the script). It has not been tried on a real Mac yet; if something goes wrong, please tell us in the discussions.

### Docker

To run layerling on a computer, NAS (Synology, Unraid, etc.) or home server without installing Node.js, use the ready-made image **`henmedia/layerling`** on Docker Hub (also at **`ghcr.io/henmedia/layerling`**, the same image). Every release publishes it for amd64 and arm64 (Raspberry Pi, ARM NAS) under its version number and as `latest`. The app listens on port **3000**.

New to Docker? [Running layerling in Docker, step by step](docs/docker/en/docker-step-by-step.md) starts from nothing on Windows, macOS or Linux: it installs Docker, starts layerling and saves your designs as files in a folder on your computer.

The quickest way is a single command:

```bash
docker run -d --name layerling -p 3000:3000 -v layerling-thumbnails:/app/.codex/project-thumbnails --restart unless-stopped ghcr.io/henmedia/layerling:latest
```

The `-v` option keeps the preview pictures of the start page in a Docker volume named `layerling-thumbnails`, so they survive an update; without it they are inside the container and gone each time it is created again (the designs themselves are not affected: they live in the browser or in the server folder). On a NAS with a container manager (Synology Container Manager, Unraid, Portainer), search for `henmedia/layerling` in its registry (Docker Hub) or enter `henmedia/layerling:latest`, map port 3000, and add a volume for `/app/.codex/project-thumbnails`. To update, pull the image again and recreate the container (or let Watchtower do it). On **Unraid**, layerling is also in the Community Applications store: search for “Layerling” and install it with a few clicks; the template, maintained by [jbat66](https://github.com/jbat66/unraid-templates), already sets up server storage on an Unraid share.

The image tags are plain version numbers **without a "v"**: `ghcr.io/henmedia/layerling:1.42.0`, while the GitHub release is called `v1.42.0`. A pull only fetches the new image; a container that already exists keeps running the old one until it is removed and created again:

```bash
docker pull ghcr.io/henmedia/layerling:latest
docker stop layerling
docker rm layerling
docker run -d --name layerling -p 3000:3000 -v layerling-thumbnails:/app/.codex/project-thumbnails --restart unless-stopped ghcr.io/henmedia/layerling:latest
```

`docker inspect layerling | grep image.version` shows which version the container really runs. If you mounted a folder for the server storage, add the same `-v` option again.

To build the image yourself instead, use the included [`Dockerfile`](docker/Dockerfile) and [`compose.yml`](docker/compose.yml):

1. **Install Docker.** On Windows or macOS, install and start [Docker Desktop](https://www.docker.com/products/docker-desktop/). On Linux or a NAS you need Docker with Compose (`docker compose` or the standalone `docker-compose`).
2. **Get the files.** Either download the repository as a ZIP ([Code → Download ZIP](https://github.com/henmedia/layerling/archive/refs/heads/main.zip)) and extract it, or clone it:
   ```bash
   git clone https://github.com/henmedia/layerling.git
   cd layerling
   ```
3. **Start it.** In the project folder, open a terminal (e.g. PowerShell on Windows) and run:
   ```bash
   docker compose -f docker/compose.yml up -d --build
   ```
   With the older standalone binary, write `docker-compose` instead of `docker compose`. Docker builds the image and runs the container in the background (`-d`); the first build takes about 2–3 minutes. Without `--build`, the same command pulls the ready-made image instead.
4. **Open it.** On the same computer at **`http://localhost:3000/`**, from other devices on your network at **`http://<YOUR-SERVER-IP>:3000/`**.

Everyday commands:

- **Stop:** `docker compose -f docker/compose.yml down`
- **Restart:** `docker compose -f docker/compose.yml up -d`
- **Update** (after pulling new code or extracting a new ZIP): `docker compose -f docker/compose.yml up -d --build`; with the ready-made image `docker compose -f docker/compose.yml pull` and then `up -d`

**Installing as an app and offline use need https, and the static export.** A browser installs an app and keeps it for offline use only on `https://` or on `localhost`; on a plain `http://192.168.x.x:3000` address it offers neither (layerling hides its install hint there). Even with https, the offline files (`sw.js`) are written only into the static export (see [Static Hosting](#static-hosting-plain-files-on-a-web-server)), not into this image, which runs the server version. For installing and offline use on a network, serve the static export over https; for an https address in front of the container, use a reverse proxy such as Caddy or nginx with a certificate (for example from mkcert).

The image runs `node apps/web/server.js` in production mode, so the MCP bridge is off there unless you switch it on (see [Letting an AI client reach a copy on a NAS or server](#letting-an-ai-client-reach-a-copy-on-a-nas-or-server)). To offer a shared project folder, bind a writable directory and set `LAYERLING_SHARED_PROJECTS_DIR` in `compose.yml` to the path inside the container where it is mounted, for example `./shared-projects:/shared-projects` with `LAYERLING_SHARED_PROJECTS_DIR: "/shared-projects"` (see [Shared Designs on a Network](#shared-designs-on-a-network)). The container runs as the user with the number 999, so that user must be allowed to write to the folder: `sudo chown 999:999 ./shared-projects`, or add `user: "1000:1000"` to the service (your own user and group numbers, `id -u` and `id -g` show them) so that the container runs as you. Without it the folder shows up on the start page but nothing can be saved there. After changing it, run `docker compose up -d`: `docker compose restart` keeps the old setting. `docker exec <container> printenv LAYERLING_SHARED_PROJECTS_DIR` shows the one in use.

To keep every design in that folder and none in the browser, there is a complete guide in English and German with its own compose file and an update script that checks the configuration, backs up the folder and rolls back a failed update: [docs/docker](docs/docker/README.md), written by Jürgen Keller. With `LAYERLING_NEW_DESIGNS_ON_SERVER: "always"`, everything that makes a design goes to the server folder: the tile, opening or importing a file, restoring a backup (with its folders), duplicating and a state taken from the history, and New folder on the start page makes a server folder.

To choose the colour theme people get on their first visit, set `LAYERLING_DEFAULT_THEME` to `system`, `light`, `dark`, `graphite` or `silver` (the same way, in `compose.yml` or in the environment of `npm run start`). Anyone who has opened layerling before keeps the theme their browser already has, and anyone can still change it with the theme switch. Without the setting the theme follows the system. A copy served as plain files has no server to read it, so it does not apply there.

For a class or a workshop with children, `LAYERLING_SIMPLE_MODE` starts layerling in its simple mode: the ribbon keeps the tools a workshop uses, the shape library a short list, the buttons are larger, and the start page shows the designs and no news, no welcome text and no links out of layerling. `true` is the start for people who have not chosen (the settings have a switch, and leaving the mode there takes a press held for two seconds), `always` holds for everyone and takes the switch away. A link ending in `?mode=simple` switches it on for the device that opens it, and `?mode=full` off again. It is set the same way as the others, and a copy served as plain files has no server to read it (the link and the setting still work there).

With the shared folder on, `LAYERLING_NEW_DESIGNS_ON_SERVER` makes new designs start on the server: `true` is the start for people who have not chosen (they can untick **New designs on the server** on the start page), `always` holds for everyone and locks the tick. It is set the same way, and a copy served as plain files has no server to read it.

Behind a reverse proxy with a domain, the proxy has to pass on the original `Host` and `X-Forwarded-Proto` (nginx: `proxy_set_header Host $host;` and `proxy_set_header X-Forwarded-Proto $scheme;`), otherwise saving to the server is refused with "Shared projects only accept requests from this site.". If the proxy rewrites the host and you cannot change that, list the address people use in `LAYERLING_ALLOWED_ORIGINS` (comma-separated, for example `https://layerling.example.com`).

### Static Hosting: Plain Files on a Web Server

Any web server can serve layerling as plain files; no Node.js runs on it. Build the files once on a computer that has Node.js (see [What You Need](#what-you-need)):

```bash
npm install
npm run export
```

The finished site is in **`apps/web/.next-export/`**. Copy the **contents** of that folder (not the folder itself) into the web server's document root, so that `index.html` lies directly in it.

Four things to know:

- **layerling needs an address of its own.** The files refer to each other with paths that start at the root (`/_next/...`), so layerling must be served at the root of an address, such as `https://layerling.example.com/` or `http://192.168.0.5:8080/`. It does not work in a subfolder (`https://example.com/layerling/`) and cannot be opened from disk (`file://`). If you only see a block of plain text without any styling, the script and style files did not load: open the browser's developer tools (F12), look at the Network tab for red `/_next/...` entries and compare their address with where you put the files.
- **Folders that start with an underscore must be served.** Some servers hide them (GitHub Pages does without a `.nojekyll` file, for example), and `_next` holds the whole program.
- **A quick test on your own computer:** `npx serve apps/web/.next-export` and open the address it prints.
- **Installing as an app and offline use need https.** The export holds the offline files (`sw.js`), but a browser uses them only on an `https://` address or on `localhost`, not on a plain `http://` address in your network.

### Editor profiles

An optional editor profile changes the 3D ribbon and selected tool options for this page. To try the [example profile](docs/examples/editor-profile.json) in a local checkout:

```sh
LAYERLING_EDITOR_PROFILE="$(cat docs/examples/editor-profile.json)" npm run dev
```

Open the editor, add a box, and select it. The simple ribbon uses the usual icon size. **Print check** is visible and **Lid** and **Flexi joints** are hidden. Open **Fillet** to see a starting radius of 2 mm on a box large enough for it. The **Only visible edges** option is hidden and on.

- `version` must be `1`. An optional `base` of `simple` or `full` selects that layout for this page, ahead of the browser choice and the Node server default. Omit it to keep the ordinary mode switch.
- Set `enlargeInSimpleMode: false` to use the same toolbar, shape menu and control sizing as in full mode. The browser’s toolbar size choice still applies.
- Under `tools`, `visible: true` or `false` overrides the layout for tools in the clipboard, history, combine, modify and arrange sections of the 3D ribbon, as well as `import`. Use the tool's ID (the `data-layerling-tool` attribute on regular ribbon buttons). The Ribbon settings can still hide or reorder the tools available in the active profile. A visible tool still needs the usual selection. Unknown entries have no effect.
- Under `tools.fillet.options`, `amount.default` is a radius in millimetres. A valid remembered radius takes precedence, and the tool's own starting value is used when neither fits the body. `onlyVisibleEdges` accepts `visible`, a boolean `default`, and `locked`. A lock requires a default and takes precedence over the remembered value.
- Profiles affect the ribbon and the connected dialog options. Context menus, keyboard shortcuts, shapes and the camera retain their normal behavior. Use the host's authorization for access to projects.

`LAYERLING_EDITOR_PROFILE` is read by the layout when the HTML is generated. Set it before starting the development server or building production HTML, including a static export. Hosts that generate HTML themselves may instead provide one `<script type="application/json" id="layerling-editor-profile">…</script>` in the document head before Layerling's scripts. Escape literal `<` in the serialized JSON as `\u003c`. Profiles are independent of project files and browser settings and are read once per page load. For per-account profiles, serve the personalized HTML from a private, uncached page outside the static service worker’s offline cache, such as a PHP entry point.

### Shared Designs on a Network

layerling itself is only files, so the shared folder needs something on the server that can write. There are two ways, and you need just one of them: **Node or Docker** (this section, with `LAYERLING_SHARED_PROJECTS_DIR`), or **a plain web server with PHP** (the `store` folder, further down). A web server that serves the files without either of them – `npx serve`, nginx or Apache without PHP – shows layerling fine, but has no server folder.

If you run layerling with `npm run dev` or `npm run start` on a machine other people open in their browser, it can offer a
shared folder for `.lyl` designs. `npm run start` serves what `npm run build` made, so run that once first. Point `LAYERLING_SHARED_PROJECTS_DIR` at a directory the user who starts layerling may write to (a folder under `/srv` often belongs to root, make one of your own or change its owner) and start:

```bash
LAYERLING_SHARED_PROJECTS_DIR=/srv/layerling-projects npm run start
```

The start page then shows the designs in two tabs, **Server** for the shared folder and **Browser** for the designs of
this browser. With the Server tab open, **Create new 3D design** starts a design in the server folder you are in, **New
folder** makes a subfolder, and a trail under the tabs says where you are and leads back out. Designs move by dragging
them onto a folder or onto a step of the trail – or through **Move to …** in their menu. A design from your browser goes
onto the server by dragging its card onto the Server tab, or with **Put on the server** in its menu; a folder goes the
same way, with everything in it, and stays a folder on the server. The way back is
**Put in this browser** in the menu of a server design, or dragging its card onto the Browser tab: the design then lives
only in this browser and leaves the server folder, also for the others.

Two buttons on the start page save the trouble of moving designs one by one: **Put all on the server** moves every design of this browser into the server folder in one go, in the same folders, and the tick **New designs on the server** makes each new design start in the server folder, so it is saved there from the first change on. A design whose name is already taken on the server stays in the browser.

The search box at the top searches the whole server folder, not just the one you are standing in. Every hit says
which folder holds it, and that folder is a button: one click and you are there, with the search cleared. Folders are
found by name too. While you are searching, the server tile on the start page says how many matches are waiting over
there.

**Duplicate** in a design's menu makes a copy of it. On the server the file itself is copied, next to the original and
under a free name, picture and all – nothing is repacked, so the copy carries exactly the geometry of the original. In
your browser the copy becomes a design of its own, with the same shapes, the same history and its own preview picture,
and it belongs to nobody on the server.

**Open a copy** in the same menu does the same and opens the copy right away, for trying something out: the original
stays as it was, whatever you do in the copy.

A design that lives on the server saves itself back there, five seconds after the last change and when you leave the
editor. Thumbnails land beside the files in `.thumbnails`, and so do the designs' descriptions. Designs that are only in your browser stay there, untouched.

Custom shapes saved to the server go into a folder named `Custom shapes` at the top of the store, one `.lyl` with its
picture each. layerling creates it with the first such shape; it is an ordinary folder, so it shows on the start page and
a shape in it opens and saves like any design. Neither the Node route nor `store.php` needs anything extra for it.

The settings saved with "Save as default for new designs" in the workspace settings are kept in the store too, as `.settings/default.json`
(a hidden folder the start page does not list). A browser that has lost its own, because its data was cleared or it is
another browser, picks them up when the start page loads, so a new design starts with them again. There is one default for
the whole store; the last one saved in any browser wins. Delete the file to go back to each browser's own.

Opening a design from the server gives you a private local working copy. Saving back checks the revision on the server
first; if someone else changed the file in the meantime, layerling refuses to overwrite it and asks you to reload or save
under a different name. This is shared file storage, not simultaneous editing.

Behind an authenticating reverse proxy (such as Authelia, oauth2-proxy, Cloudflare Access, or HTTP Basic Auth), set `LAYERLING_USER_HEADER` to the header your proxy sets (e.g. `LAYERLING_USER_HEADER=X-Forwarded-Email` or in Apache `SetEnv LAYERLING_USER_HEADER Remote-User`) to isolate each user's designs into `.users/<user>/`. This is only safe when layerling can be reached through the proxy alone, so nobody can send arbitrary headers directly to the server.

#### Without Node: the `store` Folder

An installation served as a static export – plain files on a web server – cannot write anything by itself. For that case
`store.php` travels with the export. Create a folder named `store` next to `index.html` that the web server may write to,
and layerling offers the same shared storage as above, folders and all. Without the folder the feature stays invisible,
and the short guide in the editor explains how to switch it on. The web server needs PHP.

PHP limits uploads by default (`upload_max_filesize` and `post_max_size`, a few megabytes), and a large design or a backup of
many designs can be bigger. `store.php` then says which limit it ran into and what it stands at; raise both in `php.ini`, or in the
Docker image with a file such as `uploads.ini` in `/usr/local/etc/php/conf.d/` (`upload_max_filesize = 512M`, `post_max_size = 512M`).

The folder has **no login**: whoever can reach the page can read, write and delete what is in it. On a home network or in
a workshop that is the point; on a publicly reachable site, protect it or leave it out.

Nothing in the folder is meant to be opened by its address: layerling reads and writes it only through `store.php`.
On Apache, `store.php` writes a `.htaccess` into the folder that refuses every direct request. Apache reads it only where
`AllowOverride` lets it (Debian's default for `/var/www` is `None`, which ignores it), and nginx and other servers never
do, so deny access to `store/` there yourself (in Apache: `<Directory /var/www/html/store> Require all denied </Directory>`,
in nginx: `location /store/ { deny all; }`). `store.php` also checks every export it saves, so a file that could run in a
browser is refused either way.

The folder can also live outside the web root, where no address reaches it at all, `.htaccess` or not: set
`LAYERLING_SHARED_PROJECTS_DIR`, the same setting the Node server reads, to its path – in Apache with
`SetEnv LAYERLING_SHARED_PROJECTS_DIR /var/layerling-projects`, in nginx with
`fastcgi_param LAYERLING_SHARED_PROJECTS_DIR /var/layerling-projects;`, in Docker as an environment variable of the
container. That folder then takes the place of `store`; it too has to exist and be writable for the web server.

One thing to remember when deploying: if you mirror the export with an option that removes anything extra – `rsync
--delete`, `robocopy /MIR`, WinSCP `-delete` – exclude `store` explicitly, or every update will wipe the projects.

### Schools and Classrooms

For classes, workshops and makerspaces, the options above combine into a complete self-hosted classroom setup (see also [Using layerling in schools and classes](https://layerling.com/guide/offline-and-install.html#using-layerling-in-schools-and-classes) in the user guide):

- **Focused interface and Tinkercad-style view:** Set `LAYERLING_SIMPLE_MODE=always` (or open `?mode=simple`) for a reduced toolbar with larger buttons and no external links, or use `LAYERLING_EDITOR_PROFILE` ([Editor profiles](#editor-profiles)) to pick exact ribbon tools and defaults per class. In the settings, **Classic look** matches Tinkercad's grid, edge lines and top lighting, and **Select before moving** prevents accidental drags.
- **Central storage instead of local browser data:** Mount `LAYERLING_SHARED_PROJECTS_DIR` and set `LAYERLING_NEW_DESIGNS_ON_SERVER=always` ([`docs/docker`](docs/docker/README.md)) so every design is saved as a `.lyl` file on the school or cloud server rather than in individual lab browsers.
- **Starter lessons and partial designs:** Put a partial `.lyl` file — with pinned **Notes** on the workplane or bodies and worksheet **Attachments** (`.md`, `.txt`, images or PDF) — into a shared folder so students choose **Open a copy**, or hand out the `.lyl` file directly.
- **Per-student folders and teacher access:** On a trusted classroom LAN, subfolders per class or student let the teacher open any design from the start page. For individual student sign-in, place an authenticating reverse proxy (HTTP Basic Auth or school SSO such as Authelia, oauth2-proxy or Cloudflare Access) in front of layerling and set `LAYERLING_USER_HEADER`: each student sees only their own `.users/<user>/` folder, while the teacher can inspect, seed with starter files or open any `.users/<user>/*.lyl` file on the server. Built-in class codes, student accounts inside layerling itself and LMS tutorial checklists are not included.
- **Teacher access:** Set `LAYERLING_TEACHERS` to the signed-in names of the teachers, separated by commas (for example `LAYERLING_TEACHERS=teacher@school.org`). Their server tab then shows a **Students** folder with every student's folder, read only: opening a student's design makes a copy in the teacher's own folder, and the student's file stays as it is.
- **A class tool around layerling:** A page that frames your copy in an `<iframe>` can open a design of the signed-in user and hear when one was saved, if you name its origin in `LAYERLING_EMBED_HOST_ORIGINS` (for example `LAYERLING_EMBED_HOST_ORIGINS=https://class.example.org`, several separated by commas). Off when empty; see [`docs/EMBEDDING.md`](docs/EMBEDDING.md).

## Working on layerling

Take this path if you want to change the code.

### What You Need

- Node.js 22.18 or newer (the guide and font scripts load TypeScript files directly, which older versions cannot); 24 works too, the Docker image uses it
- npm, included with Node.js

Check your versions with `node -v` and `npm -v`. If those commands do not work, install Node.js from the official
Node.js website and reopen your terminal.

### Install and Run

```bash
git clone https://github.com/henmedia/layerling.git
cd layerling
npm install
npm run dev
```

No Git? Press the green **Code** button on the GitHub page, choose **Download ZIP**, extract it, open a terminal in the
extracted folder and start with `npm install`.

Then open `http://127.0.0.1:3000/`. Leave the terminal open while you use the app; `Ctrl+C` stops the development server.

To open the development server from another computer by a name, such as `http://myhost.local:3000/`, list that name in the environment variable `LAYERLING_ALLOWED_DEV_ORIGINS` before you start (several names separated by commas, `*.local` for every name ending in `.local`). Without it, the development server answers only to `localhost` and `127.0.0.1`. The static export and `npm run start` do not need it.

On Linux and macOS, `scripts/start-layerling.sh` does the daily start for you: it updates the checkout first (skipped if you changed files in it), starts the server, waits until it answers and then opens the browser. Run it from anywhere, for example `~/layerling/scripts/start-layerling.sh`. It needs Git and Node.js, as above. If layerling already runs on that port, it only opens the browser instead of starting a second server. Port 3000 taken by something else? Start it with `PORT=3100 scripts/start-layerling.sh`. It has been tried on Debian Linux (without a desktop, so the browser step only prints the address) and in a Windows shell; macOS is untested – if it misbehaves on your system, please tell us in the discussions.

### Developing in a Container

Prefer not to install Node.js? Develop in a container instead. You need a container engine with Compose –
`docker compose` or `podman compose` (rootless Podman on SELinux works too; the `:z` flag in the compose file handles
the file labels):

```bash
docker compose -f docker/compose.dev.yml up
```

Open `http://127.0.0.1:3000/`. The first start installs dependencies; later starts go straight to the dev server with
hot reload. Stop it with `Ctrl+C`. If you update dependencies and something looks stale, delete `node_modules/` in the
project folder and start again.

Running the production container from `docker/compose.yml` at the same time? It uses port 3000 as well – change the
host-side port on one of them (e.g. `"3100:3000"`).

### Useful Commands

| Command | What it does |
| --- | --- |
| `npm run typecheck` | TypeScript checks |
| `npm run test` | Unit tests |
| `npm run test:e2e` | End-to-end tests |
| `npm run build` | Production build (`npm run start` serves it) |
| `npm run export` | Static export for plain web hosting |
| `npm run guide` | Build the user guide pages from `docs/guide` (the export and `npm run dev` do this too) |
| `npm run guide:images` | Retake the guide's pictures from the running program (needs `npm run dev -- -p 3010`; see `docs/guide/README.md`) |
| `npm run printers:update` | Refresh the printer presets from OrcaSlicer's profiles |
| `npm run mcp:layerling` | Start the MCP server for AI clients (see below) |

## layerling MCP Skill

layerling includes a local MCP server for AI clients that support MCP tools. It lets an agent inspect and control a live
editor tab: list open editors, read the scene, create, update and select objects, group, cut and separate parts, list CAD
edge ids, apply chamfer or fillet, hollow a body, inspect errors and capture viewport images.

**The easiest way: ask your AI.** Give your AI assistant the address of this project, `https://github.com/henmedia/layerling`, and write: "I want to build 3D models with you in layerling through its MCP server. Please set everything up on my computer." It downloads and installs layerling, connects itself to the MCP server and tells you when it is ready. This needs an AI that can work on your computer, such as the Code tab of the Claude app, Claude Code, Codex, Antigravity or Grok Build; a chat in the browser cannot install anything. If it does not work, follow the steps below.

It works against a local development server. In production builds and static hosting the MCP route is disabled, unless the
server switches it on with an access token ([see below](#letting-an-ai-client-reach-a-copy-on-a-nas-or-server)); on layerling.com it is always off.

1. Start layerling from the project folder with `npm run dev` (see [Install and Run](#install-and-run)).
2. Open an editor tab, e.g. `http://127.0.0.1:3000/?editor=1` - or leave it out: when no editor is open, the first tool that needs one starts your browser with an editor (not for a copy on a NAS or server; `LAYERLING_MCP_OPEN_EDITOR=0` switches it off).
3. Connect your AI client as described below. It starts the MCP server itself with
   `node scripts/layerling-mcp-server.mjs`.

The main tool names are `layerling_list_editors`, `layerling_read_scene`, `layerling_list_objects`,
`layerling_shape_settings`, `layerling_create_shape`, `layerling_update_object`, `layerling_list_edges`, `layerling_apply_edge_treatment`,
`layerling_hollow_object`, `layerling_make_lid`, `layerling_make_mold`, `layerling_offset_object`, `layerling_cut_out`, `layerling_punch`, `layerling_array_objects`, `layerling_set_section_view` and `layerling_capture_image`.

### Claude Code

Nothing to install: the repo already ships `.mcp.json`, which registers the stdio MCP server project-scoped so Claude Code
starts it automatically, and a copy of the skill at `.claude/skills/layerling-mcp-skill/SKILL.md` (Claude Code looks for
skills under `.claude/skills/<name>/SKILL.md`). Both `.claude/skills/layerling-mcp-skill/SKILL.md` and
`.agents/skills/layerling-mcp-skill/SKILL.md` are real copies of `docs/skills/layerling-mcp-skill/SKILL.md` kept identical
by a unit test, not symlinks — on Windows without Developer Mode a symlink checks out as a text file holding the path. Open
the layerling folder in Claude Code and ask:

```text
Use the layerling MCP tools to list my open layerling editors and inspect the current scene.
```

### Claude Desktop

Claude Desktop does not read a project's `.mcp.json` or skill files, but it can use the same `scripts/layerling-mcp-server.mjs`
MCP server through its own `mcpServers` JSON config. Add the server there, using [`docs/mcp/claude-desktop-config.example.json`](docs/mcp/claude-desktop-config.example.json)
as the template and replacing the script path with the absolute path on your machine. After restarting Claude Desktop, ask:

```text
Use the layerling MCP tools to list open editors, inspect the scene, and modify the selected object.
```

### Codex

Copy the skill from `docs/skills/layerling-mcp-skill` into your Codex skills folder (`~/.codex/skills/layerling-mcp-skill`).

Windows PowerShell:

```powershell
New-Item -ItemType Directory -Force "$env:USERPROFILE\.codex\skills" | Out-Null
Copy-Item -Recurse -Force "docs\skills\layerling-mcp-skill" "$env:USERPROFILE\.codex\skills\layerling-mcp-skill"
```

macOS or Linux:

```bash
mkdir -p ~/.codex/skills
cp -R docs/skills/layerling-mcp-skill ~/.codex/skills/
```

Then add an MCP server entry to your Codex config, using [`docs/mcp/codex-config.example.toml`](docs/mcp/codex-config.example.toml)
as the template and replacing the script path with the absolute path on your machine. Restart Codex and ask:

```text
Use $layerling-mcp-skill to list my open layerling editors and inspect the current scene.
```

### Antigravity

Google Antigravity (the app, and `agy` on the command line) finds the copy of the skill in the repo at `.agents/skills/layerling-mcp-skill` by itself when you work in the layerling folder. To have it in every folder, copy the skill into Antigravity's global skills folder (`~/.gemini/config/skills/layerling-mcp-skill`). Gemini CLI no longer works for personal Google accounts (free, AI Pro and Ultra) since 18 June 2026; Antigravity replaces it.

Windows PowerShell:

```powershell
New-Item -ItemType Directory -Force "$env:USERPROFILE\.gemini\config\skills" | Out-Null
Copy-Item -Recurse -Force "docs\skills\layerling-mcp-skill" "$env:USERPROFILE\.gemini\config\skills\layerling-mcp-skill"
```

macOS or Linux:

```bash
mkdir -p ~/.gemini/config/skills
cp -R docs/skills/layerling-mcp-skill ~/.gemini/config/skills/
```

Then add the server to Antigravity's global configuration `~/.gemini/config/mcp_config.json` (in the app: Customizations › Installed › MCP Servers), using [`docs/mcp/antigravity-config.example.json`](docs/mcp/antigravity-config.example.json) as the template and replacing the script path with the absolute path on your machine. Antigravity does not read a server file from the project folder. Start a new conversation (restart Antigravity if the tools do not show up) and ask:

```text
Use the layerling MCP tools to list my open layerling editors and inspect the current scene.
```

### Grok Build

Grok Build, xAI's command-line tool (`grok`), also reads the project's `.mcp.json`: start it in the layerling folder and the server is there. Anywhere else, add it with `grok mcp add layerling -- node /path/to/layerling/scripts/layerling-mcp-server.mjs`, using the absolute path on your computer. The Grok chat on the website, in its app or on X cannot do this, because it cannot start anything on your computer. We have not tried Grok Build ourselves yet.

### For AI assistants setting this up

If a user gave you this repository and asked you to set up layerling so that they can build with you through MCP:

1. Get layerling into a folder `layerling` in the user's home folder: clone `https://github.com/henmedia/layerling` and run `npm install` there. It needs Git and Node.js 22.18 or newer. On Windows, `scripts/windows-quickstart.ps1 -NoStart` installs both if they are missing, clones, installs and puts a "Start layerling" shortcut on the desktop; on a Mac, `LAYERLING_NO_START=1 sh scripts/mac-quickstart.sh` clones and installs, and names what is missing.
2. Start layerling with `npm run dev` in that folder, as a process that keeps running in the background. It serves `http://127.0.0.1:3000/`, and you can only build while it runs.
3. Register the MCP server in your own client: command `node`, argument the absolute path to `scripts/layerling-mcp-server.mjs`. Claude Code and Grok Build pick up the repo's `.mcp.json` when they work in the layerling folder; for Claude Desktop, Codex and Antigravity use the templates in `docs/mcp/` and the sections above. Antigravity reads MCP servers only from its global `~/.gemini/config/mcp_config.json`, so the path there must be absolute.
4. Install the skill from `docs/skills/layerling-mcp-skill` where your client looks for skills. Claude Code (`.claude/skills`) and Antigravity (`.agents/skills`) find the copies in the repo by themselves.
5. Restart your client if it loads MCP servers only at start, then call `layerling_list_editors`. When no editor is open, the first tool that needs one opens it in the browser.
6. Tell the user that layerling is ready, that layerling has to be running whenever they want to build with you (the desktop shortcut or `npm run dev` starts it), and suggest a first part to build.

### Letting an AI client reach a copy on a NAS or server

A copy you host yourself (the Docker image on a NAS, a home server) can let an AI client drive its open editors over the
network. It is **off by default**, because whoever can drive the bridge can read and change the open designs. Switch it
on with two settings on the server, read when it starts - the ready-made image needs no rebuild:

```yaml
environment:
  LAYERLING_MCP_REMOTE: "true"
  LAYERLING_MCP_TOKEN: "a-long-random-secret-of-at-least-16-characters"
```

Without a token of at least 16 characters the bridge stays closed. Then:

1. Open an editor tab of that copy in a browser, e.g. `http://nas:3000/?editor=1`, and keep it open.
2. Give the MCP client the address and the same token: set `LAYERLING_URL=http://nas:3000` and
   `LAYERLING_MCP_TOKEN=<the token>` in its configuration (see the examples in `docs/mcp`).

The token protects the commands: only a client that sends it can list or drive the editors. The editor pages need none,
but they only count when they are pages of that copy, opened by an address or a name that only someone in your own
network can use (an IP address, a name without a dot, or one ending in `.local` or `.lan`). This keeps a web page on the
internet from reaching your NAS through your browser. If you open the copy under a real domain, for example behind a
reverse proxy, list it in `LAYERLING_MCP_ALLOWED_HOSTS` (comma-separated). Use this on a network you trust, and use HTTPS
for anything beyond it: the token travels in a header.

## Contributing

Contributions are welcome, and you do not have to be a 3D printing person to help – a clearer sentence in this README
counts. Good places to start:

- editor bug fixes
- geometry and boolean test cases
- import and export edge cases (STL, OBJ, 3MF, STEP, SVG, DXF)
- UI polish
- documentation screenshots and videos
- accessibility and performance improvements

Read [.github/CONTRIBUTING.md](.github/CONTRIBUTING.md) before opening a pull request. What changed in each version is in
the [changelog](docs/CHANGELOG.md).

## Security

Please do not open public issues for security-sensitive reports. Read [.github/SECURITY.md](.github/SECURITY.md) for the
reporting process.

## Where This Comes From

layerling is a fork of [SketchForge-3D](https://github.com/Formsmith746/SketchForge-3D) by Formsmith746 and the SketchForge
contributors. The fork started on 16 September 2026 from SketchForge 1.0.9. SketchForge remains an excellent project and
the reason this one exists.

## Trademarks

Tinkercad is a trademark of Autodesk, Inc. layerling is an independent project and is not affiliated with, endorsed or sponsored by Autodesk.

### The name layerling and the official site

The code is free software under the AGPL: you may copy, change and run it, as long as you follow the license. The license
does not give you the right to use the name "layerling", its logo or its look for another product (see section 7e of the
license, which allows this reservation). If you publish a fork or a copy, please give it its own name and logo and say
clearly that it is an independent version, not the official one.

The only official site is **https://layerling.com**. Other sites that use the name or embed the editor are not run by this
project, and we cannot vouch for what they do. layerling needs no account and has no social media accounts: a profile
that calls itself "layerling official" is not us.

## License

Copyright (C) 2026 layerling contributors.
Copyright (C) 2026 SketchForge contributors.

layerling is a modified version of SketchForge-3D and is licensed under the **GNU Affero General Public License v3.0 only**
(`AGPL-3.0-only`) – the same licence as the original. See [LICENSE](LICENSE).

If you modify layerling and let people use the modified version over a network, section 13 of the licence requires you to
offer them the corresponding source code. The dashboard carries a **Source** link for exactly that: set
`NEXT_PUBLIC_SOURCE_CODE_URL` at build time to the public URL of the source your build came from.

Grade 2 English Braille (UEB) translation uses [liblouis](https://github.com/liblouis/liblouis) 3.40.0 (built unchanged to WebAssembly in `apps/web/public/liblouis/`), licensed under the **GNU Lesser General Public License v2.1 or later** (`LGPL-2.1-or-later`; see `apps/web/public/liblouis/COPYING.LESSER`).
