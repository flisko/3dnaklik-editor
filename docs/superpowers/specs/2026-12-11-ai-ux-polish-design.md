# Build with AI: the UX polish, design

- Date: 11 December 2026
- Status: approved by the owner. They chose "AI as the front door", accepted the mockups, and asked for the work to continue autonomously.
- Mockup: [2026-12-11-ai-ux-polish-mockup.html](2026-12-11-ai-ux-polish-mockup.html), four screens: the front door, signing in, building, and the result.
- Repos:
  - **Editor:** tools.3dnaklik.si (this repo, branch `ai-ux`).
  - **Main site:** 3dnaklik.si (`3dprint-slicer-quote`, branch `ai-ux`).

## Intent

AI builds in the editor went live on 11 December 2026. The build itself works well: Claude places, hollows and cuts real shapes step by step in the open design. The owner wants to record it as a sped-up video tutorial. Everything around the build gets in the way:

- **Finding it.** The only way in is a small wand icon in the title bar and an entry in the command search. Neither the empty canvas nor the landing page mentions AI.
- **Signing in takes three tabs and feels finicky:**
  1. The panel opens the 3dnaklik.si login page in a new tab.
  2. The email talks about "your AI Studio", and its link opens a third tab.
  3. That tab says "go back to your editor tab", and the visitor has to find it.

  It fails outright when the email opens in another browser or on the phone. Google and Apple sign-in are live on 3dnaklik.si, but the panel doesn't offer them.
- **The panel.** It's a small floating box over the properties panel. A large "Signed in as … Balance … 1 credit free, 6 credits bought" block takes the space, and the steps read as a plain list. The canvas is cluttered with selection handles and dimension labels while Claude works.

Success means a first-time visitor gets from "what's this?" to watching their part being built without hunting for anything or switching tabs, and the whole run looks good enough to record.

## Goals

1. **AI is the front door.** An empty design greets the visitor with "What do you want to make?", a prompt box, the engine switch, a photo button and example chips. The landing page hero carries the same prompt.
2. **A labelled "Build with AI" button** replaces the wand icon in the title row and in the focus-mode bar.
3. **Signing in never leaves the editor:**
   - Google and Apple open a small popup that closes itself; the panel notices the sign-in within seconds.
   - Email: the visitor types their address in the panel and gets a 6-digit code to type in. The email also keeps a link.
   - The visitor's prompt survives sign-in.
4. **The panel becomes a docked, full-height conversation on the right:**
   - the request, then Claude's short plan text;
   - the steps, with icons, older ones folding away;
   - the pictures Claude takes;
   - a thinking indicator with elapsed time;
   - a quiet Stop.
5. **The result is one clear card:**
   - a summary, the final picture and the print-check badge;
   - **Order a print** as the main action;
   - credits used and left;
   - a follow-up box, "Ask for a change", with the price on its send button.
6. **The canvas stays recordable during a build.** There are no selection handles, and the model stays in view.
7. **Sculpted-shape and photo flows** (Meshy) use the same conversation look.

## Non-goals

- No change to prices, the price book, the charging rule, the backend build logic, Claude's toolset or its system prompt.
- The main site's own login page and its own magic-link email stay as they are. Only sign-ins started from the editor get the code email.
- Producing the video itself.
- Real multi-turn memory. A follow-up "Ask for a change" is a new build: the backend gets the new request plus the current scene, which already holds the earlier result.

## Anti-goals (failure even if it works)

- **Spending without a click that names the price.** After sign-in, the pending prompt waits for the priced Build click. It never starts by itself.
- **Contacting 3dnaklik.si before the visitor uses AI.** The front door is local UI only. The first request goes out when they press Build, open the panel, or choose a sign-in method.
- **Getting in the way of manual CAD:**
  - the front door must never block a ribbon tool;
  - it must never steal keyboard shortcuts (no autofocus);
  - it must never reappear once a shape exists;
  - it can be turned off for good.
- **A heavier editor.** The front door is a small chunk. The dock and sign-in code load on demand, and the panel stays out of the main bundle.
- **A weaker login:**
  - no way to brute-force codes;
  - no way to tell whether an email has an account;
  - no redirect that the caller controls;
  - no session cookie for an origin other than 3dnaklik.si.

## Constraints

- **The fork rule.** New code goes in `Fork*` / `fork*` files. Changes to upstream layerling files are minimal and marked with `// 3DnaKlik fork:`.
- **Two kill switches.** `NEXT_PUBLIC_AI_PANEL` (editor) hides the panel, the front door and the landing prompt. `EDITOR_AI_ENABLED` (backend) stops builds.
- **Sessions.** The session is the main site's Auth.js database session (`__Secure-authjs.session-token`, host-only on 3dnaklik.si, SameSite=Lax). tools.3dnaklik.si is the same site, so a credentialed fetch carries the cookie, and a credentialed CORS response can set it.
- **CORS.** The `/api/editor/*` proxy answers only `EDITOR_ORIGIN`, plus localhost:3000 outside production.
- **Strings** are in English and Slovenian. The Slovenian is informal and gender-neutral, in the site's voice.
- **Accessibility:**
  - visible keyboard focus;
  - `aria-live` on the conversation;
  - `prefers-reduced-motion` respected;
  - the dock is a labelled complementary region;
  - the code field uses `inputmode="numeric"` and `autocomplete="one-time-code"`.

## Approaches considered

**Where AI lives:**
1. **The front door (picked by the owner).** A prompt on an empty design, a labelled button, and a docked conversation panel. This is the best option for discovery and for the video. Visitors who only want manual CAD see one dismissible overlay on an empty canvas.
2. **A prominent tool.** A labelled button and a better panel, with the empty canvas unchanged. Quieter, but easy to miss, which was the owner's first complaint.

**How to sign in (my call):**
1. **In place (picked).** Google and Apple in a popup, plus an email code typed into the panel.
   - Removes every tab switch, and works when the email opens on the phone.
   - Costs two small, security-sensitive main-site endpoints.
2. **Keep the link in a new tab, and have the editor poll for the session.** Cheaper, but the visitor still switches tabs, and it still fails when the email opens in another browser.
3. **Frame the login page inside the editor.** Ruled out: the login page can't be framed, and OAuth providers refuse framing.

## The design

### 1. Entry points (editor)

**Front door.** `ForkAiFrontDoor` is drawn over the canvas when all of these hold:
- the AI panel flag is on;
- the active design has no objects;
- the dock is closed;
- it hasn't been dismissed for this design in this session;
- the visitor hasn't turned it off for good (localStorage, fork-prefixed key).

It disappears the moment any object exists.

Contents:
- **Heading:** "What do you want to make?" / sl "Kaj bi rad naredil?" (gender-neutral variant for the builder to settle, e.g. "Kaj želiš narediti?"). Below it, a one-line subtitle.
- **The composer:**
  - a textarea (Enter sends, Shift+Enter adds a line);
  - the Auto / Editable part / Sculpted shape switch, which shares the dock's stored choice;
  - a Photo button that opens the file picker and then the photo flow;
  - **Build**.
- **Four localized example chips.** A chip fills the textarea and focuses it; it doesn't send.
- **A "start with an empty design" link**, which dismisses the front door for this design. After the first dismissal, a small "Don't show this again" link appears.
- **No autofocus.** The editor's own empty-scene hint stays under the canvas.

Pressing Build opens the dock with the prompt, and the dock takes it from there (section 3).

**Labelled button.** `ForkAiToolbarButton` becomes a pill reading "✦ Build with AI", or "✦ AI" when the title row is narrow, in the AI accent colour. It sits in the title row and in the focus-mode bar. The command-search entry stays.

**Landing.** The `ForkLanding` hero gets a compact composer: "Describe a part, AI builds it in the editor."
- **Build** creates a new design the way the landing's own "new design" action does.
- The prompt is carried in `sessionStorage` (fork-prefixed key), never in the URL.
- The editor opens with the dock open and the prompt filled in.
- Landing SEO content and structure stay as they are.
- The landing page makes no request to 3dnaklik.si.

### 2. Signing in without leaving the editor

**Editor side.** When the panel finds no session, the conversation shows the visitor's prompt bubble, then:
- the line "Sign in to build it. New accounts get 15 free credits." No price appears before sign-in: the price book needs a session (`/api/editor/pricing` answers 401 when signed out). The price is shown on the Build button right after sign-in;
- **Continue with Google** and **Continue with Apple**;
- an "or with email" field with an **Email me a code** button.

**Google or Apple:**
1. Open the popup with `window.open(<main>/{lang}/login/editor?provider=google|apple, "dnk-signin", "popup,width=480,height=640,…centred")`. If the browser blocks it, open the same URL in a new tab.
2. The panel switches to "Finish signing in in the window that opened", with "Use email instead" as a way out.
3. While it waits, it polls `GET /api/editor/me` every 2.5 s for up to 10 minutes, and also checks when the window regains focus.
4. Once signed in, it stops polling and tries `popup.close()`.

**Email:**
1. `POST /api/editor/auth/email {email, locale}`.
2. The panel shows "We sent a 6-digit code to …" and a code field: one input styled as six boxes, accepting paste, and sending automatically at the sixth digit.
3. `POST /api/editor/auth/verify {email, code}`. The answer sets the session cookie, and the panel reads `me` again.
4. Errors:
   - `code_invalid` shows "attempts left";
   - `code_expired` offers "Send a new code";
   - `rate_limited` names the wait.

**After sign-in.** The panel goes to the same priced confirm step as a signed-in visitor would ("Build · 3 credits", or the route card in Auto), with the prompt filled in. It never sends by itself.

**Main site.** These are the new pieces. Everything else stays.
1. **The popup page**, `app/[locale]/login/editor/page.tsx`. It is public; `/login` sits outside the member area.
   - For `provider` google or apple, when that provider is enabled, it calls next-auth's client `signIn(provider, { callbackUrl: "/{locale}/app/editor?popup=1" })` on load and shows "Opening Google…".
   - Unknown or disabled providers fall back to the normal login page.
   - The callback is always this fixed path; the page reads nothing else from the query.
2. **The return page**, `/[locale]/app/editor`.
   - With `popup=1` it says "You're signed in. This window closes by itself.", calls `window.close()`, and shows a plain "Close this window" button as a fallback.
   - Without it, the ruling 22 copy stays.
3. **`POST /api/editor/auth/email`.** It uses the editor CORS and origin check, plus the `auth-magic` limit by IP and by email.
   - It validates the email and calls Auth.js `signIn("resend", { email, redirect: false, redirectTo: "/{locale}/app/editor" })` server-side.
   - It always answers `{ok:true}` whether or not an account exists, or 429 when limited.
4. **Codes in `sendMagicLink`.** When the callback URL is the editor return page, it is an editor sign-in.
   - Generate a code with `crypto.randomInt(0, 1e6)`, zero-padded to 6 digits.
   - Store it in Redis, keyed by a hash of the email: `{ codeHash: HMAC-SHA256(AUTH_SECRET, email + ":" + code), url, attempts: 0 }`, TTL 15 minutes. A newer request replaces the older code.
   - Send the editor email: subject "Your 3DnaKlik code: 482 913" / sl "Tvoja koda za 3DnaKlik: 482 913".
   - The body shows the code large, with "Type it in the 3D editor. It works for 15 minutes.", then "Or sign in with this button" and the link.
   - Non-editor sign-ins are unchanged.
5. **`POST /api/editor/auth/verify {email, code}`.** It uses the editor CORS and origin check.
   - Limits: a new `auth-code` bucket of 10 per 15 minutes by IP, and the email key's own attempt count.
   - **No record:** `code_expired`.
   - **Attempts already at 5:** delete the record and answer `code_expired`.
   - **Codes compared timing-safe.** On a mismatch, increment the attempts and answer `code_invalid` with `attemptsLeft`.
   - **On a match:** delete the record, then complete the sign-in by invoking the Auth.js handler in-process on the stored callback URL (the long token Auth.js issued). Copy only its `Set-Cookie` headers onto the 200 `{ok:true}` answer.
   - The caller never supplies a URL.
6. **The proxy allow-list is unchanged.** These two routes are their own files under `app/api/editor/auth/`.

### 3. The dock (editor)

`ForkAiDock` replaces the floating `MovableToolPanel`.

**Layout and header:**
- **Position:** fixed on the right, from under the ribbon to above the status bar, about 380 px wide. It sits over the editor's properties panel.
- **Collapse:** a collapse control turns it into a slim vertical tab at the right edge ("✦ AI · Building…", or "✦ AI").
- **Narrow screens** (under about 900 px): it becomes a bottom sheet.
- **Header:** "✦ Build with AI", a credits chip ("7 credits"), and Close.
  - Clicking the chip opens a popover with the free/bought breakdown, the signed-in email, the "free credits are for editable parts" note, and Buy credits.
  - The big "Signed in as / Balance" block goes away.
- **Esc** closes the dock when nothing is running, and does nothing during a build. Stop is explicit.

**The stream is one scrolling conversation:**
- the visitor's request as a right-aligned bubble;
- Claude's turn text as plain short paragraphs. It comes from `BuildTurn.text`; no markdown beyond line breaks;
- the steps, from the existing `describeStep`, each with a small icon by kind:
  - new shape
  - hole
  - walls/hollow
  - edges
  - repeat
  - combine/cut
  - look (a picture)
  - check
  - other

  Only the last six steps of a build stay open; the earlier ones fold into "+ N earlier steps", which expands on click;
- after each `capture_image`, the picture Claude took, as a thumbnail with "Claude took a look · <face>". The image is already in the tool result in the browser; nothing new is sent anywhere;
- while waiting, "Thinking · 12 s" with a live elapsed counter;
- the existing route card, mesh preview and errors, restyled as conversation items.

**Footer:**
- during a build: a quiet **Stop** and the line "Every step lands in your design and can be undone with Ctrl+Z";
- when idle or done: the composer ("Ask for a change…", or "What do you want to make?" on a fresh dock), with the engine switch and the price on Send.

**The result card**, when a build ends with `done`:
- Claude's last text as the summary;
- the last picture taken;
- the print-check badge from the last `check_print` result: "Ready to print · no problems found", or "N things to check" with the names;
- **Order a print** (primary, the existing behaviour);
- "Used N credits · M left", from the server's `charged` and balances.

A follow-up request starts a new build. Earlier builds stay in the stream, folded into one line each ("Raspberry Pi 4 case · 14 steps · 3 credits").

The mesh and photo flows keep their logic (`ForkAiMeshView`'s hook) and get the same item styling: the preview, then "Add detail · N credits", then the model in the design.

### 4. The canvas during a build (editor)

- **No clutter.** After each successful mutating step, clear the selection, using the editor's own selection command with nothing selected, so handles and dimension labels don't cover the model. At the end, nothing is selected.
- **The model stays in view.** After each geometry step, fit the view to all objects with the editor's existing fit/home view action, if one exists. Stop doing so once the visitor moves the camera during that build. If the editor has no cheap fit action, skip this and note it.
- **No other camera moves.** `capture_image` keeps `clean:true`, which renders off-screen.

### 5. Strings

All new strings go in `forkAiStrings.ts` for the editor, and in `messages/{en,sl}.json` plus the email template for the main site, in both languages. Slovenian plurals use one / two / few / other.

## Security notes (code sign-in)

- **A 6-digit code is safe only behind the attempt cap:** five tries per code, a 15-minute TTL, one live code per email, and the per-IP bucket on top. The code is never the Auth.js token. The link keeps Auth.js's own long random token, so the raw `/api/auth/callback/resend` endpoint stays unguessable.
- **Codes are never stored in plain text:** HMAC with `AUTH_SECRET`. The Redis record holds the Auth.js callback URL for at most 15 minutes, which is equivalent to Auth.js's own verification-token row.
- **No account enumeration.** `email` always answers `{ok:true}` (or 429). `verify` answers the same way whether or not an account exists.
- **The session cookie is set only for 3dnaklik.si.** It is copied from Auth.js's own answer, so its attributes are unchanged, and the response goes only to the exact editor origin with credentials.
- **Logs never include the code or the URL.**

## Decisions from the builder check (my calls)

1. **No price before sign-in.** The price book is behind sign-in, and no backend change is made. The signed-out line names the 15 free credits only, and the priced Build button follows sign-in.
2. **Code emails only for sign-ins from the editor's email form.** `/api/editor/auth/email` passes `redirectTo: "/{locale}/app/editor?code=1"`. `sendMagicLink` sends the code email only when the callback path and query are exactly that. The panel no longer opens the old new-tab login, so every other sign-in, including the main login page with any other callback, keeps the normal email. Someone crafting that callback by hand only gets a code for their own address.
3. **The in-process Auth.js call is the first step of the plan, a spike.**
   - If `handlers.GET` on the stored callback URL doesn't return a usable session `Set-Cookie`, the fallback is: `verify` answers `303 See Other` to the stored Auth.js callback URL, the panel's credentialed fetch follows the redirect, Auth.js sets the cookie on that hop, and the panel then confirms with `me`.
   - Creating sessions directly through the database adapter is not approved: stop and report instead.
4. **CORS for the new routes reuses `lib/editor-api/cors.ts`:** `checkEditorOrigin`, `withEditorCors` (credentials, exact origin) and `editorPreflight` for OPTIONS, the same as `app/api/editor/upload/route.ts`.
5. **"The prompt survives sign-in" means within the editor tab.** It lives in the dock's state, plus `sessionStorage` for the landing hand-off. The popup and the code flow both keep the editor tab, so both keep the prompt. A link clicked on a phone signs in the phone, and that is what the code is for.
6. **Apple and Google are both live in production** (`/api/auth/providers` lists both), so the panel shows both. The popup page falls back to the normal login page if a provider is ever disabled.
7. **The 15 free credits.** The signup grant runs on the first authenticated backend call, whatever created the account (`backend/accounts/middleware.js`). The panel already states 15 (`signUpBonus`), so keep that string.
8. **Slovenian voice.** The editor's own Slovenian is informal ("Izberi obliko…"), but the AI strings from the first launch use the formal voice ("dobite"). Make every AI string informal and gender-neutral, including the existing ones.

## Left to the builder

- The exact component split and file names, within the fork rule.
- How to detect "the design has no objects" and "an object was added", from the editor's existing scene state.
- The selection-clearing and fit-view mechanisms, and whether a fit action exists.
- Wiring the in-process Auth.js call, and proving it in a localhost test: editor on :3000, main site on :3001, the code read from the dev log, and the cookie really set across origins in Chrome.
  - This means `handlers.GET` on a constructed request, or an equivalent documented server API.
  - The dev log is `AUTH_MAGIC_LINK_LOG=1`, which should also print the code outside production.
- Popup sizing and centring, and the gender-neutral sl heading wording.

## Verification

- **Unit tests:**
  - front-door visibility (empty, dismissed, off for good, object added, flag off);
  - the dock's state machine: a prompt pending across sign-in, waiting and polling with its bounds, the priced click still required, follow-up builds;
  - step icons and folding;
  - code input behaviour;
  - the main site's email and verify endpoints with Redis mocked: attempt cap, expiry, no enumeration, only Set-Cookie copied, the origin check;
  - the editor email variant;
  - en/sl parity.
- **Localhost E2E:**
  - sign in with an email code;
  - sign in through the popup page, with a stubbed provider;
  - the prompt survives sign-in;
  - a build with a clean canvas;
  - Order a print;
  - the front door on the landing and in an empty design.
- **Screenshots** of every state at 1440 px and 390 px wide.
