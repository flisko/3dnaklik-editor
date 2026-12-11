# Build with AI: UX polish, implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task by task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** AI becomes the editor's front door: an empty design asks "What do you want to make?", signing in happens inside the editor (an OAuth popup, or a 6-digit email code), and a build runs as a recordable conversation in a docked panel that ends with "Order a print".

**Architecture:** the work spans two repos.
- **Main site.** Gets one small sign-in path: an email code stored in Redis next to Auth.js's own magic link. A `verify` route completes the Auth.js email callback in-process and hands its session cookie to the editor over credentialed CORS. A popup page starts Google or Apple sign-in through the existing server action.
- **Editor.** Replaces the floating AI panel with a docked conversation (`ForkAiDock`) in the panel's lazy chunk. It also adds a tiny front-door overlay on the empty canvas and a composer in the landing hero. Both hand their prompt to the dock through an in-memory event or `sessionStorage`, and neither touches the network.

**Tech stack:**
- **Main site:** Next 15 (app router), Auth.js v5 (database sessions in Upstash/SRH Redis), `@upstash/redis`, vitest.
- **Editor:** Next static export, React 19, vitest with jsdom (`createRoot` + `act`, as in `tests/unit/forkAiPanel.test.ts`).

**Spec:** `docs/superpowers/specs/2026-12-11-ai-ux-polish-design.md`, with its mockup `2026-12-11-ai-ux-polish-mockup.html` next to it. Read the spec's "Decisions from the builder check" section: it overrides earlier lines of the spec.

**Repos** (both on branch `ai-ux`):

| Short name | Path |
|---|---|
| **E** (editor) | `/Users/flisko/Documents/GitHub/3dnaklik-editor-ux` |
| **M** (main site) | `/Users/flisko/Documents/GitHub/3dprint-slicer-quote-ux` |

Paths below are relative to the repo named in each task.

**Commands:**
- Node: `export PATH="$HOME/.nvm/versions/node/v22.22.2/bin:$PATH"`.
- E: `npm test -- <files>`, `npm run typecheck`.
- M: `npx vitest run <files>`, `npm run typecheck`.

## Global Constraints

- **Fork rule (E).** New editor code lives in `Fork*` / `fork*` files. Changes to upstream layerling files are the smallest possible slot, each marked `// 3DnaKlik fork:` (or `{/* 3DnaKlik fork: … */}` in JSX).
- **Spending.** Prices, the price book, the charging rule, the backend build logic, Claude's toolset and its system prompt stay unchanged. Nothing is spent without a click whose label names the price. After sign-in, a pending prompt goes to the priced confirm step and never starts by itself.
- **No early contact.** No request to 3dnaklik.si happens before the visitor presses Build, opens the dock, or picks a sign-in method. The front door and the landing composer make no network request.
- **Kill switch.** `NEXT_PUBLIC_AI_PANEL` (`aiPanelEnabled()`) hides the dock, the front door, the landing composer and the toolbar pill. The new main-site routes and page answer 404 when `getFeatures().accounts` is off.
- **CORS.** The new main-site routes use `lib/editor-api/cors.ts`:
  - `checkEditorOrigin`, then `forbiddenOrigin()` when it fails;
  - `withEditorCors` on **every** response, errors included;
  - `editorPreflight` for OPTIONS.
- **Code security:**
  - Code: 6 digits from `crypto.randomInt(0, 1_000_000)`, zero-padded.
  - Storage: as `HMAC-SHA256(AUTH_SECRET, email + ":" + code)`, keyed by `sha256(email)`, for 900 s, with at most 5 attempts per code. Only one code is live per email; a new code replaces the old one and resets its attempts.
  - Matching: timing-safe compare.
  - Logs and answers never carry the code or the stored URL in production.
  - No answer reveals whether an account exists.
  - No route accepts a URL from the caller.
- **Strings:**
  - Every new string exists in English and Slovenian, the Slovenian informal ("ti") and gender-neutral. Slovenian counts use one/two/few/other, like `credits()` in `lib/forkAiStrings.ts`.
  - All AI strings in the editor become informal (spec decision 8).
  - Copy quoted in this plan is exact.
- **Accessibility:**
  - visible keyboard focus;
  - `aria-live="polite"` on the conversation;
  - the dock is `<aside role="complementary" aria-label=…>`;
  - `prefers-reduced-motion` respected (no animation besides the existing spinner rule);
  - the code input has `inputmode="numeric"` and `autocomplete="one-time-code"`;
  - no autofocus on the front door.
- **Bundle (E).** The dock and sign-in code load only in the existing lazy `ForkAiPanel` chunk (`forkDynamic`). The front door is its own small lazy chunk. The landing composer must not import any `ForkAi*` component or `forkAiClient`.
- **Commits** end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Never commit `GEO-ANALYSIS.md`. E's `apps/web/.env.production` and `.env.development` are not touched.

## Review Focus

1. **A code pasted or autofilled with spaces, dashes or extra characters** ("482 913", "482-913", "Code: 482913") keeps its digits, takes the first 6, and submits exactly once. Owner: Task 5.
2. **The same email typed differently** at request and at verify ("Ana@Example.com " vs "ana@example.com") finds the same code. Owner: Task 1.
3. **A blocked popup** (`window.open` returns null) opens a new tab instead and still waits. A visitor who closes the popup without signing in keeps "Use email instead"; waiting stops after 10 minutes with a message, and no timer outlives the dock. Owner: Task 4.
4. **Enter during IME composition** (`isComposing`) in any composer (front door, dock, landing) does not send. Owner: Tasks 6 and 9.
5. **A pending prompt from the landing** is taken once. It is ignored when it is older than 10 minutes or malformed, and a remounted dock does not take it twice. Owner: Task 6.

---

### Task 1 (M): Editor sign-in codes and the code email

**Files:**
- Create: `lib/account/editor-code.ts`
- Create: `lib/account/editor-code.test.ts`
- Modify: `lib/email/mails/leads.tsx` (add `editorCodeEmail` beside `magicLinkEmail`), plus the same export and preview registration `magicLinkEmail` has (`grep -rn magicLinkEmail lib/email`)
- Modify: `lib/account/magic-link.ts` (branch for editor sign-ins)
- Modify: `lib/account/magic-link.test.ts`, `lib/email/templates.leads.test.ts`

**Interfaces:**
- Produces, from `lib/account/editor-code.ts`:
  - `EDITOR_CODE_TTL_SEC = 900`, `EDITOR_CODE_MAX_ATTEMPTS = 5`
  - `editorCodeCallbackPath(locale: 'sl' | 'en'): string` returns `/${locale}/app/editor?code=1`.
  - `isEditorCodeSignIn(magicLinkUrl: string): boolean` reads the link's `callbackUrl` parameter. It answers true only when that parameter resolves (against the site origin) to the same origin with pathname `/sl/app/editor` or `/en/app/editor` and search exactly `?code=1`.
  - `normalizeEmail(email: string): string` trims and lowercases.
  - `generateEditorCode(): string` returns 6 digits.
  - `storeEditorCode(email: string, code: string, url: string): Promise<void>`
  - `verifyEditorCode(email: string, code: string): Promise<{ ok: true; url: string } | { ok: false; reason: 'invalid'; attemptsLeft: number } | { ok: false; reason: 'expired' }>`
  - Redis keys: `k('auth', 'editor-code', sha256hex(normalizedEmail))` holds JSON `{ codeHash, url }` with `ex: 900`. `k('auth', 'editor-code-tries', sameHash)` is an INCR counter with `expire 900`. `storeEditorCode` deletes the counter.
  - `verifyEditorCode` steps, in order:
    1. Load the record; if there is none, `expired`.
    2. `INCR` the counter; if the result is above 5, delete both keys and answer `expired`.
    3. Compare the HMAC timing-safe. On a mismatch, answer `invalid` with `attemptsLeft = 5 - tries`.
    4. On a match, delete both keys and answer `ok` with the url.
- Produces, from `lib/email/mails/leads.tsx`: `editorCodeEmail(d: { code: string; url: string; locale: Locale }): Promise<{ subject: string; html: string }>`.
- Consumes: `getRedis`, `k` (`lib/redis.ts`); `process.env.AUTH_SECRET`.

- [ ] **Step 1: Write the failing tests** in `lib/account/editor-code.test.ts`. Mock `@/lib/redis` with an in-memory map that implements `get`, `set(key, value, { ex })`, `del`, `incr` and `expire`. Set `AUTH_SECRET` in `beforeEach`.

```ts
it('builds the fixed callback path', () => {
  expect(editorCodeCallbackPath('sl')).toBe('/sl/app/editor?code=1');
});
it('recognises only the editor code callback', () => {
  const link = (cb: string) => `https://3dnaklik.si/api/auth/callback/resend?token=t&email=a%40b.si&callbackUrl=${encodeURIComponent(cb)}`;
  expect(isEditorCodeSignIn(link('https://3dnaklik.si/en/app/editor?code=1'))).toBe(true);
  expect(isEditorCodeSignIn(link('/sl/app/editor?code=1'))).toBe(true);
  expect(isEditorCodeSignIn(link('https://3dnaklik.si/sl/app/editor'))).toBe(false);
  expect(isEditorCodeSignIn(link('https://3dnaklik.si/sl/app'))).toBe(false);
  expect(isEditorCodeSignIn(link('https://evil.example/sl/app/editor?code=1'))).toBe(false);
  expect(isEditorCodeSignIn(link('https://3dnaklik.si/sl/app/editor?code=1&x=1'))).toBe(false);
});
it('generates six digits', () => {
  for (let i = 0; i < 50; i++) expect(generateEditorCode()).toMatch(/^\d{6}$/);
});
it('verifies a stored code once, whatever the email case', async () => {
  await storeEditorCode('ana@example.com', '482913', 'https://3dnaklik.si/api/auth/callback/resend?token=t');
  expect(await verifyEditorCode(' Ana@Example.com ', '482913')).toEqual({ ok: true, url: 'https://3dnaklik.si/api/auth/callback/resend?token=t' });
  expect(await verifyEditorCode('ana@example.com', '482913')).toEqual({ ok: false, reason: 'expired' });
});
it('counts wrong codes and expires the code after five', async () => {
  await storeEditorCode('ana@example.com', '482913', 'u');
  expect(await verifyEditorCode('ana@example.com', '000000')).toEqual({ ok: false, reason: 'invalid', attemptsLeft: 4 });
  for (let i = 0; i < 4; i++) await verifyEditorCode('ana@example.com', '000000');
  expect(await verifyEditorCode('ana@example.com', '482913')).toEqual({ ok: false, reason: 'expired' });
});
it('a new code replaces the old one and resets the attempts', async () => {
  await storeEditorCode('ana@example.com', '111111', 'u1');
  await verifyEditorCode('ana@example.com', '000000');
  await storeEditorCode('ana@example.com', '222222', 'u2');
  expect(await verifyEditorCode('ana@example.com', '111111')).toEqual({ ok: false, reason: 'invalid', attemptsLeft: 4 });
  expect(await verifyEditorCode('ana@example.com', '222222')).toEqual({ ok: true, url: 'u2' });
});
it('never stores the code in plain text', async () => {
  await storeEditorCode('ana@example.com', '482913', 'u');
  expect(JSON.stringify([...memory.values()])).not.toContain('482913');
});
```

In `lib/account/magic-link.test.ts`, following its existing mocks:
- add `sends the code email for an editor code sign-in`: the link's callbackUrl is `/en/app/editor?code=1`, so `storeEditorCode` is called with the email and that url, and `sendEmail` gets a subject matching `/^Your 3DnaKlik code: \d{3} \d{3}$/`;
- add `keeps the normal email for every other sign-in`: callbackUrl `/en/app/editor`, so `magicLinkEmail` is used and `storeEditorCode` is not called.

In `lib/email/templates.leads.test.ts`, add `editorCodeEmail`:
- en subject `Your 3DnaKlik code: 482 913`; sl subject `Tvoja koda za 3DnaKlik: 482 913`;
- the html contains `482 913` and the url (escaped `&amp;`);
- the html does not contain "AI Studio".

- [ ] **Step 2: Run the tests and check that they fail.**
Run: `npx vitest run lib/account/editor-code.test.ts lib/account/magic-link.test.ts lib/email/templates.leads.test.ts`
Expected: FAIL (module not found, missing export).

- [ ] **Step 3: Implement `lib/account/editor-code.ts`** as specified in Interfaces. Use `node:crypto` (`createHash`, `createHmac`, `randomInt`, `timingSafeEqual`).

- [ ] **Step 4: Implement `editorCodeEmail`** in the plain style of `magicLinkEmail` (`EmailLayout`, `Hero`, `Block`, `P`, `Button`, `FallbackUrl`). The copy is exact. The code is shown as `482 913`, large (a `P` with a size of about 32 and letter spacing), and the subject and preheader use the spaced form too.

| Part | en | sl |
|---|---|---|
| Subject | `Your 3DnaKlik code: {code}` | `Tvoja koda za 3DnaKlik: {code}` |
| Preheader | `Your code is {code}. It works for 15 minutes.` | `Tvoja koda je {code}. Velja 15 minut.` |
| Hero | `Your sign-in code` | `Tvoja koda za prijavo` |
| Under the code | `Type it in the 3D editor. It works for 15 minutes.` | `Vpiši jo v 3D urejevalnik. Velja 15 minut.` |
| Before the button | `Or sign in with this button:` | `Lahko se prijaviš tudi s tem gumbom:` |
| Button | `Sign in` | `Prijavi se` |

The fallback URL block and the "Did not request this?" line are the same as in `magicLinkEmail`. Register the template wherever `magicLinkEmail` is registered (exports, previews).

- [ ] **Step 5: Branch in `sendMagicLink`.** After both rate-limit checks, when `isEditorCodeSignIn(params.url)` is true:
  1. `generateEditorCode()`;
  2. `await storeEditorCode(email, code, params.url)`;
  3. build the mail with `editorCodeEmail({ code, url: params.url, locale })`.

  Otherwise keep `magicLinkEmail`. The existing dev-only log line also prints `[auth] EDITOR_CODE <identifier> <code>` for an editor sign-in, under the same `AUTH_MAGIC_LINK_LOG === '1' && NODE_ENV !== 'production'` guard.

- [ ] **Step 6: Run the tests and check that they pass.**
Run: `npx vitest run lib/account/editor-code.test.ts lib/account/magic-link.test.ts lib/email/templates.leads.test.ts lib/email/previews.test.tsx && npm run typecheck`
Expected: PASS, and the typecheck is clean.

- [ ] **Step 7: Commit.** Message: `Editor sign-in: a 6-digit code next to the magic link, for sign-ins started in the editor`.

---

### Task 2 (M): The `email` and `verify` routes for the editor

**Files:**
- Create: `app/api/editor/auth/email/route.ts`, `app/api/editor/auth/email/route.test.ts`
- Create: `app/api/editor/auth/verify/route.ts`, `app/api/editor/auth/verify/route.test.ts`
- Modify: `lib/ratelimit.ts` (bucket `'auth-code': { limit: 10, window: '15 m' }`, with a comment)

**Interfaces:**
- Consumes: Task 1's `editorCodeCallbackPath`, `normalizeEmail`, `verifyEditorCode`; `signIn` and `handlers` from `@/auth`; `RateLimitError` from `lib/account/magic-link.ts`; `getFeatures` from `@/lib/features`; the cors helpers; `checkRateLimit`.
- Produces: `POST /api/editor/auth/email` with body `{ email: string; locale: 'sl' | 'en' }`:

| Answer | When |
|---|---|
| 200 `{ ok: true }` | Always for a valid request, whether or not an account exists |
| 400 `{ error: 'invalid_email' }` | No `@`, more than 254 characters, or not a string |
| 429 `{ error: 'rate_limited' }` | `signIn` throws a `RateLimitError` |
| 502 `{ error: 'send_failed' }` | Any other throw |
| 403 | The origin check fails |
| 404 | Accounts are off |

  The route calls `signIn('resend', { email: normalizeEmail(email), redirect: false, redirectTo: editorCodeCallbackPath(locale) })`. An unknown locale reads as `sl`.

- Produces: `POST /api/editor/auth/verify` with body `{ email: string; code: string }`:

| Answer | When |
|---|---|
| 429 `{ error: 'rate_limited' }` | The `auth-code` bucket by IP is spent; this is checked first |
| 400 `{ error: 'invalid_request' }` | The code is not exactly 6 digits after removing non-digits, or the email is invalid |
| 400 `{ error: 'code_invalid', attemptsLeft }` | Wrong code |
| 400 `{ error: 'code_expired' }` | No code, or the code is used up |
| 200 `{ ok: true }` | Match: the answer carries only the `Set-Cookie` headers of the Auth.js callback |
| 502 `{ error: 'sign_in_failed' }` | The callback answers without a session cookie, or with a `Location` that contains `error=` |

  On a match the route calls `handlers.GET(new NextRequest(url))` on the stored url, copying the incoming `user-agent` and the forwarded-for headers. It then copies each value of `response.headers.getSetCookie()` onto the 200 answer.

- [ ] **Step 1: Write the failing tests.** Mock `@/auth` (`signIn`, `handlers.GET`), `@/lib/account/editor-code`, `@/lib/ratelimit` and `@/lib/features`, as `app/api/editor/upload/route.test.ts` mocks its own dependencies. Define `ORIGIN = 'https://tools.3dnaklik.si'` and pass it as the request's `origin` header. Assertions:

```ts
// email/route.test.ts
it('asks Auth.js for a link to the fixed editor callback', async () => {
  const res = await POST(req({ email: ' Ana@Example.com ', locale: 'en' }));
  expect(res.status).toBe(200);
  expect(await res.json()).toEqual({ ok: true });
  expect(signIn).toHaveBeenCalledWith('resend', { email: 'ana@example.com', redirect: false, redirectTo: '/en/app/editor?code=1' });
  expect(res.headers.get('access-control-allow-origin')).toBe(ORIGIN);
});
it('answers rate_limited with CORS when the magic-link bucket is spent', async () => {
  vi.mocked(signIn).mockRejectedValueOnce(new RateLimitError());
  const res = await POST(req({ email: 'a@b.si', locale: 'sl' }));
  expect(res.status).toBe(429);
  expect((await res.json()).error).toBe('rate_limited');
  expect(res.headers.get('access-control-allow-credentials')).toBe('true');
});
it('refuses a foreign origin', async () => { expect((await POST(req({ email: 'a@b.si' }, 'https://evil.example'))).status).toBe(403); });
it('rejects a malformed email without calling Auth.js', async () => { expect((await POST(req({ email: 'nope' }))).status).toBe(400); expect(signIn).not.toHaveBeenCalled(); });
it('is not found while accounts are off', async () => { features.accounts = false; expect((await POST(req({ email: 'a@b.si' }))).status).toBe(404); });

// verify/route.test.ts
it('signs in on a matching code and copies only the session cookie', async () => {
  vi.mocked(verifyEditorCode).mockResolvedValue({ ok: true, url: 'https://3dnaklik.si/api/auth/callback/resend?token=t' });
  const authRes = new Response(null, { status: 302, headers: { location: 'https://3dnaklik.si/en/app/editor?code=1' } });
  authRes.headers.append('set-cookie', '__Secure-authjs.session-token=abc; Path=/; HttpOnly; Secure; SameSite=Lax');
  vi.mocked(handlers.GET).mockResolvedValue(authRes);
  const res = await POST(req({ email: 'ana@example.com', code: '482 913' }));
  expect(verifyEditorCode).toHaveBeenCalledWith('ana@example.com', '482913');
  expect(res.status).toBe(200);
  expect(res.headers.getSetCookie()).toEqual(['__Secure-authjs.session-token=abc; Path=/; HttpOnly; Secure; SameSite=Lax']);
  expect(res.headers.get('location')).toBeNull();
  expect(await res.json()).toEqual({ ok: true });
});
it('answers code_invalid with the attempts left', async () => {
  vi.mocked(verifyEditorCode).mockResolvedValue({ ok: false, reason: 'invalid', attemptsLeft: 3 });
  const res = await POST(req({ email: 'a@b.si', code: '000000' }));
  expect(res.status).toBe(400);
  expect(await res.json()).toEqual({ error: 'code_invalid', attemptsLeft: 3 });
});
it('answers code_expired', async () => { /* reason 'expired' → 400 { error: 'code_expired' } */ });
it('fails closed when Auth.js answers with an error', async () => {
  vi.mocked(verifyEditorCode).mockResolvedValue({ ok: true, url: 'u' });
  vi.mocked(handlers.GET).mockResolvedValue(new Response(null, { status: 302, headers: { location: 'https://3dnaklik.si/sl/login?error=Verification' } }));
  const res = await POST(req({ email: 'a@b.si', code: '482913' }));
  expect(res.status).toBe(502);
  expect(res.headers.getSetCookie()).toEqual([]);
});
it('checks the IP bucket before reading the code', async () => { /* checkRateLimit → { ok:false } ⇒ 429 rate_limited, verifyEditorCode not called */ });
it('refuses a code that is not six digits', async () => { /* '12345' ⇒ 400 invalid_request */ });
it('answers the preflight for the editor origin', async () => { expect((await OPTIONS(preflight(ORIGIN))).status).toBe(204); });
```

- [ ] **Step 2: Run the tests and check that they fail.**
Run: `npx vitest run app/api/editor/auth`
Expected: FAIL (module not found).

- [ ] **Step 3: Implement both routes and the bucket.**
  - Both routes use `runtime = 'nodejs'` and `dynamic = 'force-dynamic'`.
  - They wrap every answer with `withEditorCors`, export `OPTIONS = editorPreflight`, and never log the code, the url or the email.
  - Recognize `RateLimitError` by `code === 'RateLimit'` while walking `cause`, as `components/auth/sign-in-action.ts` `isRateLimited` does; reuse it if importable.

- [ ] **Step 4: Run the tests and check that they pass.**
Run: `npx vitest run app/api/editor/auth lib/ratelimit && npm run typecheck`
Expected: PASS.

- [ ] **Step 5: Prove the in-process callback on localhost (the spike).**
  1. Start the main site in this worktree: `PORT=3001 AUTH_MAGIC_LINK_LOG=1 npm run dev` in the background. It uses its existing `.env.local`; don't print or copy it.
  2. Request a code:
     ```
     curl -s -X POST localhost:3001/api/editor/auth/email -H 'origin: http://localhost:3000' -H 'content-type: application/json' -d '{"email":"e2e@example.test","locale":"en"}'
     ```
     Expect `{"ok":true}`.
  3. Read `[auth] EDITOR_CODE e2e@example.test <code>` from the dev log.
  4. Verify the code with the same headers and `-c jar -D -`:
     ```
     curl -s -c jar -D - -X POST localhost:3001/api/editor/auth/verify -H 'origin: http://localhost:3000' -H 'content-type: application/json' -d '{"email":"e2e@example.test","code":"<code>"}'
     ```
     Expect 200 and a `set-cookie: authjs.session-token=…` header.
  5. Check the session: `curl -s -b jar localhost:3001/api/editor/me -H 'origin: http://localhost:3000'` answers 200 with `user.email` equal to `e2e@example.test`.

  If step 4 shows no session cookie:
  - first check the url and the headers passed to `handlers.GET`, such as the host and `x-forwarded-proto`;
  - if it still fails, switch `verify` to the spec's fallback, a `303` with `Location` set to the stored url. Rewrite the success test to match. Record the switch in the report.

  Do not create sessions through the adapter. Stop the dev server you started.

- [ ] **Step 6: Commit.** Message: `Editor sign-in: email-a-code and verify routes, CORS for the editor only`.

---

### Task 3 (M): The sign-in popup page and the return page's popup mode

**Files:**
- Create: `app/[locale]/login/editor/page.tsx`
- Create: `components/auth/AutoSubmit.tsx` (client: submits its parent form once on mount)
- Create: `app/[locale]/login/editor/page.test.tsx`
- Modify: `app/[locale]/(member)/app/editor/page.tsx` and its `page.test.tsx` (popup mode)
- Modify: `messages/en.json`, `messages/sl.json` (`account.editor_popup`, `account.editor_return.popup_*`)

**Interfaces:**
- Produces: the page `/{locale}/login/editor?provider=google|apple`.
  - When accounts are off, it answers `notFound()`.
  - It redirects to `/{locale}/login?next=/{locale}/app/editor%3Fpopup%3D1` when the provider is unknown or not enabled. Enabled means the same env test `login/page.tsx` uses: `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET`, or `AUTH_APPLE_ID` and `AUTH_APPLE_SECRET`.
  - It redirects to `/{locale}/app/editor?popup=1` when a session already exists.
  - Otherwise it renders a form whose server action runs `runSignIn(locale, redirectTo, 'OAuthSignin', () => signIn(provider, { redirectTo }))`, with `redirectTo = /{locale}/app/editor?popup=1`, plus `<AutoSubmit />` and a visible submit button with the provider label. This is the same action as `components/auth/ProviderButton.tsx`.
  - The page reads nothing else from the query.
- Produces: `/{locale}/app/editor?popup=1` renders the popup copy and a "Close this window" button that calls `window.close()`. The existing `CloseOpenedTab` stays. Without `popup=1`, ruling 22's copy is unchanged.

Exact copy:

| Key | en | sl |
|---|---|---|
| `editor_popup.opening` | `Opening {provider}…` | `Odpiram {provider}…` |
| `editor_popup.continue` | `Continue with {provider}` | `Nadaljuj z {provider}` |
| `editor_return.popup_title` | `You're signed in. This window closes by itself.` | `Prijava je uspela. To okno se zapre samo.` |
| `editor_return.popup_close` | `Close this window` | `Zapri to okno` |

For Slovenian, `{provider}` is `Googlom` or `Applom` in "Nadaljuj z …", and `Google` or `Apple` in "Odpiram …". Use two message keys per provider if ICU select is awkward.

- [ ] **Step 1: Write the failing tests.** Follow `app/[locale]/(member)/app/editor/page.test.tsx` for mocking `requireUser`, `getTranslations` and `redirect`:
  - `redirects an unknown provider to the login page`: `provider=github` redirects to `/en/login?next=%2Fen%2Fapp%2Feditor%3Fpopup%3D1`;
  - `redirects a disabled provider to the login page`: provider `apple` with no Apple env;
  - `sends a signed-in visitor straight to the popup return`;
  - `renders the auto-submitting form for google`: the markup contains the provider button text, and the action's redirectTo is `/sl/app/editor?popup=1`. Test the action by extracting it into an exported `startProviderSignIn(provider, locale)` and asserting `signIn` is called with `('google', { redirectTo: '/sl/app/editor?popup=1' })`;
  - `the return page shows the popup copy with popup=1`, and the ruling 22 copy without it.
- [ ] **Step 2: Run the tests and check that they fail.** Run: `npx vitest run "app/[locale]/login/editor" "app/[locale]/(member)/app/editor"`. Expected: FAIL.
- [ ] **Step 3: Implement the page, `AutoSubmit` and the return-page branch.** `AutoSubmit` uses a ref and `requestSubmit()` once, guarded against React StrictMode's double effect. Set `robots: noindex` on the popup page, as the login layout already does.
- [ ] **Step 4: Run the tests and check that they pass.** Then run `npm run typecheck` and `npx vitest run messages` (the message parity test, if one exists; `grep -rln "messages/en.json" --include=*.test.ts .`).
- [ ] **Step 5: Commit.** Message: `Editor sign-in: a popup page for Google and Apple, and a return page that closes the popup`.

---

### Task 4 (E): Sign-in calls and waiting for the session

**Files:**
- Create: `apps/web/src/lib/forkAiSignIn.ts`
- Create: `tests/unit/forkAiSignIn.test.ts`
- Modify: `apps/web/src/lib/forkAiClient.ts` (two calls)
- Modify: `apps/web/src/lib/forkAccount.ts` (`popupSignInUrl`; remove `signInUrl` once Task 6 drops its last use; Task 6 owns the removal)

**Interfaces:**
- Produces, in `forkAiClient.ts`:
  - `requestEmailCode(email: string, locale: AiLang): Promise<{ ok: true }>`, a POST to `auth/email`;
  - `verifyEmailCode(email: string, code: string): Promise<{ ok: true }>`, a POST to `auth/verify`. Both throw `AiApiError`. For `code_invalid`, `error.body.attemptsLeft` is a number.
- Produces, in `forkAccount.ts`: `popupSignInUrl(provider: 'google' | 'apple', lang: AiLang): string` returns `${MAIN_SITE_API}/${lang}/login/editor?provider=${provider}`.
- Produces, in `forkAiSignIn.ts`:
  - `SESSION_POLL_MS = 2500`, `SESSION_WAIT_MAX_MS = 10 * 60 * 1000`.
  - `codeDigits(input: string): string` keeps the digits and takes the first 6.
  - `openSignInPopup(provider, lang, win = window): { popup: Window | null; tab: boolean }`:
    - calls `win.open(url, 'dnk-signin', 'popup,width=480,height=640,left=…,top=…')`, centred on `win.screenX/screenY/outerWidth/outerHeight`;
    - when that returns null, calls `win.open(url, '_blank', 'noopener')` and answers `{ popup: null, tab: true }`.
  - `waitForSession(options: { load?: () => Promise<Session | null>; onSignedIn: (s: Session) => void; onTimeout: () => void; intervalMs?: number; maxMs?: number; win?: Window }): () => void`:
    - polls `load` every `intervalMs`, and also 300 ms after window `focus` or `visibilitychange` to visible;
    - calls `onSignedIn` once at the first non-null session, then stops;
    - calls `onTimeout` once at `maxMs` and stops;
    - a failed load is ignored;
    - the returned function stops every timer and listener.

- [ ] **Step 1: Write the failing tests** (`vi.useFakeTimers()`):

```ts
it('keeps the digits of a pasted code', () => {
  expect(codeDigits('482 913')).toBe('482913');
  expect(codeDigits('Code: 482-913')).toBe('482913');
  expect(codeDigits('48291377')).toBe('482913');
});
it('opens a centred popup, or a tab when popups are blocked', () => {
  const open = vi.fn().mockReturnValueOnce(null).mockReturnValueOnce(null);
  const win = { open, screenX: 0, screenY: 0, outerWidth: 1440, outerHeight: 900 } as unknown as Window;
  expect(openSignInPopup('google', 'en', win)).toEqual({ popup: null, tab: true });
  expect(open.mock.calls[0][0]).toBe('https://3dnaklik.si/en/login/editor?provider=google');
  expect(open.mock.calls[0][2]).toMatch(/^popup,width=480,height=640,left=480,top=130$/);
  expect(open.mock.calls[1]).toEqual(['https://3dnaklik.si/en/login/editor?provider=google', '_blank', 'noopener']);
});
it('reports the session once and stops polling', async () => {
  const load = vi.fn().mockResolvedValueOnce(null).mockResolvedValue(SESSION);
  const onSignedIn = vi.fn();
  waitForSession({ load, onSignedIn, onTimeout: vi.fn() });
  await vi.advanceTimersByTimeAsync(2500 * 4);
  expect(onSignedIn).toHaveBeenCalledTimes(1);
  expect(load).toHaveBeenCalledTimes(2);
});
it('gives up after ten minutes', async () => { /* load always null ⇒ onTimeout once at 600_000 ms, no calls after */ });
it('stops every timer when cancelled', async () => { /* cancel() then advance 60 s ⇒ load not called again; focus event ⇒ nothing */ });
it('checks again soon after focus', async () => { /* dispatch focus ⇒ load within 300 ms */ });
it('posts the code request and the verify', async () => { /* fetch mock: auth/email gets { email, locale }, credentials include; auth/verify 400 { error:'code_invalid', attemptsLeft: 2 } ⇒ AiApiError code 'code_invalid', body.attemptsLeft 2 */ });
```

  Set `MAIN_SITE_API` the way `tests/unit/forkAiClient.test.ts` does.
- [ ] **Step 2: Run the tests and check that they fail.** Run: `npm test -- tests/unit/forkAiSignIn.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement the module and the two client calls.**
- [ ] **Step 4: Run the tests and check that they pass,** with `tests/unit/forkAiClient.test.ts tests/unit/forkAiAccount.test.ts`, then `npm run typecheck`.
- [ ] **Step 5: Commit.** Message: `AI panel: sign-in calls, a popup with a tab fallback, and waiting for the session`.

---

### Task 5 (E): The sign-in view, and every AI string in the informal voice

**Files:**
- Create: `apps/web/src/components/ForkAiSignIn.tsx`
- Create: `tests/unit/forkAiSignIn.view.test.ts`
- Modify: `apps/web/src/lib/forkAiStrings.ts` (new strings under `signIn`; every existing Slovenian string informal)
- Modify: `tests/unit/forkAiStrings.test.ts`

**Interfaces:**
- Consumes: Task 4's `openSignInPopup`, `waitForSession`, `codeDigits`, `requestEmailCode`, `verifyEmailCode`.
- Produces: `ForkAiSignIn({ lang, onSignedIn }: { lang: AiLang; onSignedIn: (session: Session) => void })`. It is a self-contained item for the conversation stream, with these states:

| State | Shown |
|---|---|
| `choose` | intro line, Google, Apple, the "or with email" email field with "Email me a code", the kept-request hint, `PrivacyLine` |
| `popup` | "Finish signing in in the window that opened." with a spinner, "Use email instead" |
| `code` | sent line, 6-box code field, link hint, "Use a different email" |
| `timeout` | the timeout line and "Try again" |

  Waiting for the session (`waitForSession`) runs in `popup` and in `code` (a clicked email link also signs in). It stops on unmount and on every state change. The code field is one `<input>` that `codeDigits` its value, drawn as 6 boxes with CSS. At the 6th digit it calls `verifyEmailCode` exactly once per distinct 6-digit value. A successful verify loads the session (`fetchSession`) and calls `onSignedIn`. When the session arrives while a popup is open, the view calls `popup.close()` on the handle `openSignInPopup` returned (that fails silently when the browser severed it).
- Produces, strings under `aiText(lang).signIn`. These are exact:

| Key | en | sl |
|---|---|---|
| `intro` | `Sign in to build it. New accounts get 15 free credits.` | `Za gradnjo se prijavi. Nov račun dobi 15 brezplačnih kreditov.` |
| `google` | `Continue with Google` | `Nadaljuj z Googlom` |
| `apple` | `Continue with Apple` | `Nadaljuj z Applom` |
| `orEmail` | `or with email` | `ali z e-pošto` |
| `emailLabel` | `Email` | `E-pošta` |
| `emailPlaceholder` | `you@example.com` | `ti@primer.si` |
| `sendCode` | `Email me a code` | `Pošlji mi kodo` |
| `sent` | `(email) => We sent a 6-digit code to ${email}.` | `Na ${email} smo poslali 6-mestno kodo.` |
| `codeLabel` | `6-digit code` | `6-mestna koda` |
| `linkHint` | `The email also has a link, if you'd rather click.` | `V sporočilu je tudi povezava, če raje klikneš.` |
| `otherEmail` | `Use a different email` | `Uporabi drug e-naslov` |
| `popupWaiting` | `Finish signing in in the window that opened.` | `Prijavo dokončaj v oknu, ki se je odprlo.` |
| `useEmail` | `Use email instead` | `Raje uporabi e-pošto` |
| `kept` | `Your request is kept. After you sign in, you confirm the price with one click.` | `Tvoja zahteva ostane. Po prijavi ceno potrdiš z enim klikom.` |
| `timeout` | `You're not signed in yet. Try again.` | `Prijava še ni uspela. Poskusi znova.` |
| `wrongCode` | `(n) => Wrong code. ${n} ${n===1?'try':'tries'} left.` | `Koda ni prava. Še ${n} poskus/poskusa/poskusi/poskusov.` (one/two/few/other) |
| `expired` | `This code has expired. Send a new one.` | `Koda je potekla. Pošlji novo.` |
| `resend` | `Send a new code` | `Pošlji novo kodo` |

  `rate_limited` from `auth/email` adds an entry to `ERRORS`:
  - en `Too many codes asked for. Try again in 15 minutes.`
  - sl `Preveč zahtev za kodo. Poskusi znova čez 15 minut.`

  It applies only in the sign-in context, so give it the key `code_rate_limited` and map it there. `invalid_email` adds:
  - en `Check the email address.`
  - sl `Preveri e-naslov.`
- **The informal rewrite.** Every Slovenian string in `forkAiStrings.ts` (`TEXT.sl`, `ERRORS.sl`, `SIMPLE.sl`) uses "ti" forms ("dobiš", "Izberi", "Poskusi") and avoids gendered past participles. Rephrase to the present tense or the noun form, as in "Prijava je uspela", not "Prijavil si se".

- [ ] **Step 1: Write the failing tests.**

  In `tests/unit/forkAiStrings.test.ts`:
  - `every sl string is informal`: no `TEXT.sl` / `ERRORS.sl` / `SIMPLE.sl` value matches `/\b(dobite|izberite|poskusite|prijavite|kliknite|kupite|lahko greste|ste)\b/i`, and en and sl have the same keys (extend the existing parity test);
  - `wrongCode plural`: sl `wrongCode(1)` ends with `Še 1 poskus.`, (2) `Še 2 poskusa.`, (3) `Še 3 poskusi.`, (5) `Še 5 poskusov.`; en (1) `Wrong code. 1 try left.`

  In `tests/unit/forkAiSignIn.view.test.ts` (jsdom; mock `@/lib/forkAiSignIn` partially to keep `codeDigits`, plus `@/lib/forkAiClient` and `@/lib/forkAccount`):
  - `Google opens the popup and waits`: clicking `Continue with Google` calls `openSignInPopup('google','en')`, shows the waiting line, and `waitForSession` is called; clicking `Use email instead` cancels the wait (the cancel mock is called) and shows the email field;
  - `email sends a code and the sixth digit verifies once`:
    1. type `ana@example.com`, click `Email me a code`: `requestEmailCode('ana@example.com','en')`;
    2. paste `482 913` into the code field: `verifyEmailCode('ana@example.com','482913')` once;
    3. after it resolves, `onSignedIn(SESSION)` is called;
    4. paste the same value again: no second verify;
  - `a wrong code shows the attempts left and keeps the field`: verify rejects with `code_invalid` and attemptsLeft 2, so `Wrong code. 2 tries left.` shows and the field is cleared and enabled;
  - `an expired code offers a new one`: `code_expired`, so `Send a new code` calls `requestEmailCode` again;
  - `unmount stops waiting`: unmount in the `code` state calls the cancel function;
  - `the code field is set up for one-time codes`: `inputmode=numeric`, `autocomplete=one-time-code`.
- [ ] **Step 2: Run the tests and check that they fail.** Run: `npm test -- tests/unit/forkAiSignIn.view.test.ts tests/unit/forkAiStrings.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement `ForkAiSignIn` and the strings.** Rewrite the Slovenian strings. Style it with classes in `components/forkAiPanel.css` (`fork-ai-signin*`), following the mockup's screen 2.
- [ ] **Step 4: Run the tests and check that they pass,** with all `tests/unit/forkAi*.test.ts`, then `npm run typecheck`. Update any existing panel test expectation that quoted a formal Slovenian string.
- [ ] **Step 5: Commit.** Message: `AI panel: sign in without leaving the editor (Google/Apple popup, email code); informal Slovenian throughout`.

---

### Task 6 (E): The dock, the composer, and a request that waits through sign-in

**Files:**
- Create: `apps/web/src/components/ForkAiDock.tsx` (layout: header, chip and popover, collapse tab, body, footer)
- Create: `apps/web/src/components/ForkAiComposer.tsx` (textarea, compact engine switch, photo button, send button with an optional price)
- Create: `apps/web/src/lib/forkAiHandoff.ts` (open-with-request event, pending prompt in `sessionStorage`, dock-state store)
- Create: `tests/unit/forkAiHandoff.test.ts`, `tests/unit/forkAiDock.test.ts`
- Modify: `apps/web/src/components/ForkAiPanel.tsx` (uses the dock; conversation state; drops `MovableToolPanel`, `ForkAiAccount`, `ForkAiSignedOut`, `markSignInStarted`)
- Modify: `apps/web/src/components/ForkAiRequest.tsx` (keep `ForkAiChoiceView` and `PrivacyLine`; remove what the composer and sign-in replace)
- Modify: `apps/web/src/components/forkAiPanel.css`
- Modify: `apps/web/src/components/LayerlingEditor.tsx`, fork slot only: the dock collapses rather than closes when `topPanel` opens; keep the prop `otherPanelOpen`
- Modify: `tests/unit/forkAiPanel.test.ts`
- Modify: `apps/web/src/lib/forkAccount.ts` (remove `signInUrl` if unused); `apps/web/src/lib/forkAiResume.ts` stays, since the old sign-in tab may still return

**Interfaces:**
- Consumes: Task 5's `ForkAiSignIn`; the existing `useAiBuild`, `useAiMesh`, `ForkAiChoiceView`, `choiceCard`, `needsRouting`, `routePrompt` and `getPricing`.
- Produces, in `forkAiHandoff.ts`:
  - `type AiRequest = { prompt: string; engine: Engine; photo?: File | null }`.
  - `openAiPanel(request?: AiRequest): void` dispatches `new CustomEvent(OPEN_AI_EVENT, { detail: request ?? null })`. A plain `Event` still opens the dock empty.
  - `PENDING_KEY = "3dnaklik.ai.pendingRequest"`, `PENDING_MAX_AGE_MS = 10 * 60 * 1000`.
  - `storePendingRequest(storage: Pick<Storage,'setItem'> | null, request: { prompt: string; engine: Engine }, now = Date.now()): void`. It stores the JSON `{ prompt, engine, at: now }`.
  - `takePendingRequest(storage: Pick<Storage,'getItem'|'removeItem'> | null, now = Date.now()): { prompt: string; engine: Engine } | null` removes the key first. It returns null when the value is malformed, older than the limit, from the future, has an unknown engine, or has a prompt outside `PROMPT_MIN..PROMPT_MAX`.
  - `aiDockStore`: `subscribe(fn): () => void`, `get(): { open: boolean; building: boolean }`, `set(partial)`. Used with `useSyncExternalStore` by the front door (Task 9).
- Produces, in `ForkAiDock.tsx`:
  - `ForkAiDock({ lang, session, collapsed, onCollapse, onClose, closeDisabled, tabLabel, footer, children }: { lang: AiLang; session: Session | null; collapsed: boolean; onCollapse: (collapsed: boolean) => void; onClose: () => void; closeDisabled: boolean; tabLabel: string; footer: React.ReactNode; children: React.ReactNode })`. The credits chip shows only when `session` is set. It renders `<aside className="fork-ai-dock" role="complementary" aria-label={text.title}>`.
  - The header holds:
    - `✦ {title}`;
    - the credits chip (`credits(free + paid, lang)`), a button that opens a popover with the email, `balanceDetail`, the "free credits are for editable parts" note (the existing `meshPaidOnly` sentence) and `BuyCreditsLink`;
    - Collapse;
    - Close.
  - Collapsed, it renders only a vertical tab button labelled `tabLabel` that expands it.
  - Layout (CSS):
    - wide screens: `position: fixed`, right 0, from the ribbon's bottom to above the status bar (measure the editor's own elements' heights in the CSS, or use the same top as `.top-action-panel`), width `380px`;
    - at most 900 px wide: a bottom sheet with `max-height: 70vh`.
- Produces, in `ForkAiPanel` behaviour:
  - **Opening.** `OPEN_AI_EVENT` with a detail fills the composer. If the account isn't loaded yet, it loads first; then it **submits** the request as if Send was pressed. On mount it calls `takePendingRequest(sessionStorage)`: when it finds one, it opens and fills the composer, and does not submit (the landing hand-off: the visitor sees the prompt and presses Build).
  - **Send.** Appends the request bubble.
    - Signed out: the stream shows `ForkAiSignIn`, and the request is kept.
    - Signed in: the existing `proceed()` runs, giving the route card or the priced confirm. A routing call is free.
    - `ForkAiSignIn.onSignedIn` sets the account and then runs `proceed()` for the kept request. The result is the priced confirm card, never a build.
  - **Esc** closes the dock when no build or mesh is running; while one runs, it does nothing.
  - **Another title-row window.** When one opens (`otherPanelOpen`), the dock collapses instead of closing.
  - **Store.** `aiDockStore.set({ open, building })` on every change.
- Copy (exact):

| Key | en | sl |
|---|---|---|
| `collapse` | `Collapse` | `Skrči` |
| `expand` | `Open Build with AI` | `Odpri Gradnjo z AI` |
| `tabIdle` | `AI` | `AI` |
| `tabBuilding` | `AI · Building…` | `AI · Gradim…` |
| `composerPlaceholderFirst` | `What do you want to make?` | `Kaj želiš narediti?` |
| `send` | `Build` | `Zgradi` |
| `photo` | `Photo` | `Fotografija` |

  The engine labels reuse `text.engines`.

- [ ] **Step 1: Write the failing tests.**

  `tests/unit/forkAiHandoff.test.ts`:
  - `takes a pending request once`: store, take, then take again gives null;
  - `ignores a stale, future, malformed or out-of-range request`: 10 min + 1 ms old gives null; `now - 1` before the stored time gives null; `"{"` gives null; engine `"gpu"` gives null; prompt `"ab"` gives null; in every case the key is removed;
  - `openAiPanel sends the request as the event detail`;
  - `the dock store notifies subscribers`.

  `tests/unit/forkAiDock.test.ts` (jsdom):
  - `the chip opens the balance popover`;
  - `collapsed shows only the tab, and the tab expands`;
  - `is a labelled complementary region`.

  `tests/unit/forkAiPanel.test.ts`: update the existing cases to the new structure, and add:
  - `a request sent while signed out waits through sign-in to the priced confirm`:
    1. `fetchSession` gives null;
    2. dispatch `openAiPanel({ prompt: 'wall hook for a 2 kg bag', engine: 'cad' })`;
    3. the bubble shows the prompt and the sign-in item is shown;
    4. call the captured `onSignedIn(SESSION)` (mock `ForkAiSignIn`), with `getPricing` resolving PRICES;
    5. the confirm button reads `Build an editable part · 3 credits` (use the actual `text.confirm.cad` value) and `runBuild` has NOT been called.
  - `Enter sends, Shift+Enter and IME composition do not`: keydown Enter with `isComposing: true` does not send; Shift+Enter does not send; Enter sends.
  - `a landing hand-off fills the composer without sending`: sessionStorage holds a fresh pending request; mount; the composer value equals the prompt; `routePrompt` and `runBuild` are not called; the key is gone.
  - `Esc does not close the dock while a build runs`.
  - `another title-row window collapses the dock instead of closing it`.
- [ ] **Step 2: Run the tests and check that they fail.** Run: `npm test -- tests/unit/forkAiHandoff.test.ts tests/unit/forkAiDock.test.ts tests/unit/forkAiPanel.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement `forkAiHandoff.ts`, `ForkAiDock`, `ForkAiComposer`, the panel restructure, CSS and the LayerlingEditor slot.** Composer keys:
  - Enter sends;
  - Shift+Enter adds a new line;
  - nothing sends while `event.nativeEvent.isComposing`;
  - Ctrl or Cmd+Enter also sends.

  The engine switch is a compact segmented radio group, and the photo is a button that opens the file picker. A dropped image still works on the composer.
- [ ] **Step 4: Run the tests and check that they pass:** the three files plus all `tests/unit/forkAi*.test.ts`, then `npm run typecheck`.
- [ ] **Step 5: Commit.** Message: `AI panel: a docked conversation; a request waits through sign-in to the priced confirm`.

---

### Task 7 (E): The build as a conversation, and the result card

**Files:**
- Modify: `apps/web/src/components/ForkAiBuildView.tsx`
- Create: `apps/web/src/lib/forkAiStream.ts` (pure: step kinds, folding, print-check badge)
- Create: `tests/unit/forkAiStream.test.ts`
- Modify: `apps/web/src/components/ForkAiMeshView.tsx` (conversation item styling only, logic unchanged)
- Modify: `apps/web/src/components/ForkAiPanel.tsx` (earlier runs folded; follow-up composer)
- Modify: `apps/web/src/lib/forkAiStrings.ts`, `components/forkAiPanel.css`, `tests/unit/forkAiPanel.test.ts`

**Interfaces:**
- Produces, in `forkAiStream.ts`:
  - `type StepKind = 'shape' | 'hole' | 'walls' | 'edges' | 'repeat' | 'combine' | 'look' | 'check' | 'other'`
  - `stepKind(call: ToolCall): StepKind`:
    - `create_shape` and similar creators give `shape`, except `create_shape` with `input.hole === true`, which gives `hole`;
    - `hollow_object`, `make_lid` → `walls`;
    - `apply_edge_treatment`, `change_edge_treatment` → `edges`;
    - `array_objects` → `repeat`;
    - `group_objects`, `boolean_cut`, `intersect_objects`, `hull_objects` → `combine`;
    - `capture_image` → `look`;
    - `check_print`, `check_clearance`, `check_layers` → `check`;
    - everything else → `other`.
  - `VISIBLE_STEPS = 6`
  - `foldSteps<T>(lines: T[], visible = VISIBLE_STEPS, expanded = false): { hidden: number; shown: T[] }` keeps the last `visible` lines unless expanded.
  - `printBadge(results: { call: ToolCall; result?: ToolOutcome }[]): { ok: true } | { ok: false; count: number; names: string[] } | null` reads the **last** successful `check_print` result. `printCheckLines` is the existing parser to reuse for the names. It answers null when the build ran no check.
- Produces, in the build view:
  - **The stream.** Text items stay plain paragraphs. A step shows an icon per `stepKind` (lucide icons, `aria-hidden`) and `describeStep`.
    - A `look` step with an image shows the image as a thumbnail, with the step's `describeStep` text as its caption. Every picture is shown, not only the last.
    - Folding uses `foldSteps`, and the expander reads `+ N earlier steps`.
    - While running and the last step is not running, it shows `Thinking · {s} s`, ticking every second (`elapsed` from the last event).
  - **The result card**, on `done`:
    - the summary;
    - the last picture;
    - the `printBadge` line; when there is none, the existing "Check print" button stays;
    - `Order a print` (primary);
    - `Download STL`, which dispatches `OPEN_EXPORT_EVENT` like `orderCadPrint` does;
    - `Undo the build` is NOT added (Ctrl+Z covers it; leave it out, it would need a history range API);
    - the used line `Used {credits} · {left} left`, with left from the balances after the build.
  - **Earlier runs.** When a new request is sent after a finished run, the finished run folds into one line: `{first 60 characters of the prompt} · {N} steps · {credits used}`. It can be expanded back.
- Copy (exact):

| Key | en | sl |
|---|---|---|
| `thinking` | `(s) => Thinking · ${s} s` | `Razmišljam · ${s} s` |
| `earlier` | `(n) => + ${n} earlier steps` | `+ še ${n} prejšnjih korakov` (the plural forms: 1 `prejšnji korak`, 2 `prejšnja koraka`, 3–4 `prejšnji koraki`, other `prejšnjih korakov`) |
| `badgeOk` | `Ready to print · no problems found` | `Pripravljeno za tisk · brez težav` |
| `badgeIssues` | `(n) => ${n} things to check` | `Za preverbo: ${n}` |
| `usedLeft` | `(used, left) => Used ${used} · ${left} left` | `Porabljeno: ${used} · na voljo še ${left}` |
| `downloadStl` | `Download STL` | `Prenesi STL` |
| `followUp` | `Ask for a change, e.g. make the walls 3 mm` | `Zahtevaj spremembo, npr. stene naj bodo debele 3 mm` |
| `runLine` | `(prompt, n, used) => ${prompt} · ${n} steps · ${used}` | sl the same, with `korakov` and plurals as above |

- [ ] **Step 1: Write the failing tests.**

  `tests/unit/forkAiStream.test.ts`:
  - `stepKind` for each mapping above, including `create_shape` with `hole: true` giving `hole`;
  - `foldSteps`: 10 lines leave `hidden` 4 and the last 6 shown; expanded shows all; 3 lines leave hidden 0;
  - `printBadge` reads the last successful check: the first check had issues, the last was clean, so `{ ok: true }`; one with 2 findings gives `{ ok:false, count:2 }`; no check gives null.

  `tests/unit/forkAiPanel.test.ts`:
  - `a build shows every picture Claude took`: two capture_image steps with images give two `img` elements in the stream;
  - `the stream folds older steps`: 9 finished steps give `+ 3 earlier steps`, and clicking it shows all 9;
  - `the result card leads with Order a print and the used line`: the done event has charged true, the balances go from 7 to 4, and the text has `Used 3 credits · 4 left`;
  - `a follow-up keeps the earlier run as one line`: after done, send a new prompt; the earlier run's line contains `steps`, and its steps are not in the stream.
- [ ] **Step 2: Run the tests and check that they fail.**
- [ ] **Step 3: Implement.** Style it following the mockup's screens 3 and 4. Keep `aria-live="polite"` on the stream list only, not on the ticking timer: that is `aria-hidden`, or a separate `role="timer"` without live.
- [ ] **Step 4: Run the tests and check that they pass:** all `tests/unit/forkAi*.test.ts`, then `npm run typecheck`.
- [ ] **Step 5: Commit.** Message: `AI panel: the build reads as a conversation, with Claude's pictures and a result card`.

---

### Task 8 (E): A clean canvas during a build

**Files:**
- Modify: `apps/web/src/lib/forkAiConfig.ts` (event names)
- Modify: `apps/web/src/components/ForkAiBuildView.tsx` (`useAiBuild` dispatches after mutating steps)
- Modify: `apps/web/src/components/LayerlingEditor.tsx` (fork slot inside the existing fork `useEffect` at the `OPEN_AI_EVENT` / `OPEN_EXPORT_EVENT` listeners, about line 21623)
- Test: `tests/unit/forkAiPanel.test.ts` (or a new `tests/unit/forkAiCanvas.test.ts`)

**Interfaces:**
- Produces: `CLEAR_SELECTION_EVENT = "fork:clear-selection"` and `FIT_VIEW_EVENT = "fork:fit-view"` in `forkAiConfig.ts`.
- `useAiBuild`: after a `step` end event whose `result.ok && result.mutated`, it dispatches `CLEAR_SELECTION_EVENT`, then `FIT_VIEW_EVENT` unless the visitor moved the camera during this build. On `done` or `error`, it dispatches `CLEAR_SELECTION_EVENT` once more.
  - "Moved the camera" means a `pointerdown` or `wheel` on the canvas element (`.workplane-stage canvas`) after the build started. Listen with `{ passive: true }` and remove the listeners at the end of the build.
- LayerlingEditor:
  - `CLEAR_SELECTION_EVENT` → `selectSetIds([])`.
  - `FIT_VIEW_EVENT` → the editor's existing fit-to-all or home view action. Search the view bar and WorkplaneViewport for the fit or home camera function (`resetCamera` is the home view; the view bar may have a "fit all" button).
  - If no function is reachable from LayerlingEditor without a new prop chain longer than one prop, leave `FIT_VIEW_EVENT` unhandled and say so in the report. Don't add a new camera feature.

- [ ] **Step 1: Write the failing test** `a build clears the selection after each change and stops fitting once the visitor moves the view`:
  1. drive `runBuild`'s `onEvent` with three mutated step ends;
  2. listen for both events on window: 3 clear and 3 fit;
  3. dispatch `pointerdown` on a `.workplane-stage canvas` element placed in the document;
  4. one more mutated step adds a clear but no fit;
  5. `done` adds one more clear.
- [ ] **Step 2: Run the test and check that it fails.**
- [ ] **Step 3: Implement the events and the LayerlingEditor slot.**
- [ ] **Step 4: Run the tests and check that they pass,** then `npm run typecheck`.
- [ ] **Step 5: Commit.** Message: `AI panel: no selection handles while Claude builds, and the model stays in view`.

---

### Task 9 (E): The front door on an empty design, and the labelled AI button

**Files:**
- Create: `apps/web/src/components/ForkAiFrontDoor.tsx`, `apps/web/src/components/forkAiFrontDoor.css`
- Create: `apps/web/src/lib/forkAiFrontDoorText.ts` (the front door's strings and examples: no import of `forkAiStrings`, to keep the chunk small)
- Create: `tests/unit/forkAiFrontDoor.test.ts`
- Modify: `apps/web/src/components/WorkplaneViewport.tsx`, fork slot at the empty hint (about line 10782): lazily render `<ForkAiFrontDoor projectId={projectId} />` when `shapes.length === 0 && !pickOnly && aiPanelEnabled()`. Keep the existing hint.
- Modify: `apps/web/src/components/ForkAiToolbarButton.tsx` (a pill with a label), `apps/web/src/app/globals.css` only if the toolbar pill needs a rule that cannot live in a fork CSS file

**Interfaces:**
- Consumes: Task 6's `openAiPanel`, `aiDockStore`, `type AiRequest`; `readEngine`, `storeEngine`, `ENGINES`, `PROMPT_MAX`, `PROMPT_MIN` from `forkAiChoices` (a pure module).
- Produces: `ForkAiFrontDoor({ projectId }: { projectId: string | null })`. It renders nothing when any of these holds:
  - the dock is open (`aiDockStore`);
  - it was dismissed for this `projectId` in this session (`sessionStorage` key `3dnaklik.ai.frontDoor.dismissed.<projectId>`);
  - it is off for good (`localStorage` key `3dnaklik.ai.frontDoor.off` is `"1"`).
- Produces: `dismissFrontDoor(storage, projectId)`, `frontDoorOff(storage)`, `turnFrontDoorOff(storage)`, exported for tests.
- **Contents**, following the mockup's screen 1:
  - the heading;
  - the subtitle;
  - the composer: textarea, the engine segmented control, Photo and Build;
  - four chips;
  - "Or start with an empty design";
  - after the first dismissal in this browser, a "Don't show this again" link (`localStorage` key `3dnaklik.ai.frontDoor.dismissedOnce`).
- **Behaviour:**
  - Build calls `openAiPanel({ prompt, engine, photo })`, and so does a chosen photo, with the prompt as is.
  - A chip fills the textarea with its full prompt and focuses it.
  - Keys: Enter sends; Shift+Enter and composition do not.
  - No autofocus.
  - The overlay is `pointer-events: none` outside its card, so the canvas and the ribbon stay usable.
- **Toolbar button:** `✦ Build with AI` (`aiPanelName`), shortened to `✦ AI` when the title row is narrower than 1100 px (CSS: hide the long label, keep `aria-label` full). It uses the AI accent colour, `#22b8d8` on dark; follow the theme variables if the editor has an accent variable.
- Copy (exact):

| Part | en | sl |
|---|---|---|
| Heading | `What do you want to make?` | `Kaj želiš narediti?` |
| Subtitle | `Describe it and AI builds it right here, as shapes you can change. Or start from a photo.` | `Opiši predmet in AI ga zgradi kar tukaj, iz oblik, ki jih lahko spreminjaš. Lahko pa začneš s fotografijo.` |
| Placeholder | `e.g. a case for a Raspberry Pi 4 with a 30 mm fan and a USB-C opening` | `npr. ohišje za Raspberry Pi 4 s 30 mm ventilatorjem in odprtino za USB-C` |
| Build | `Build` | `Zgradi` |
| Photo | `Photo` | `Fotografija` |
| Empty design | `Or start with an empty design` | `Ali začni s prazno {word}` |
| Off for good | `Don't show this again` | `Tega ne prikazuj več` |

  For `{word}`, use the instrumental of the editor's own Slovenian word for "design" from `messages.sl.ts`. The chips are label → prompt:

| en label | en prompt | sl label | sl prompt |
|---|---|---|---|
| Raspberry Pi 4 case | A case for a Raspberry Pi 4 with openings for every port and a 30 mm fan on top | Ohišje za Raspberry Pi 4 | Ohišje za Raspberry Pi 4 z odprtinami za vse priključke in 30 mm ventilatorjem na vrhu |
| Wall hook for a 2 kg bag | A wall hook that holds a 2 kg bag, with two countersunk screw holes | Kavelj za torbo do 2 kg | Stenski kavelj, ki drži torbo do 2 kg, z dvema ugreznjenima luknjama za vijake |
| Cable clips, 6 mm | A set of four cable clips for 6 mm cables that screw to a desk | Sponke za kable, 6 mm | Štiri sponke za kable s premerom 6 mm, ki se privijejo na mizo |
| Phone stand | A phone stand at a 60° angle with a slot for the charging cable | Stojalo za telefon | Stojalo za telefon pod kotom 60° z režo za polnilni kabel |

- [ ] **Step 1: Write the failing tests** (jsdom; mock `aiPanelEnabled` true):
  - `shows on an empty design and hides while the dock is open`;
  - `Build hands the request to the dock`: a spy on `openAiPanel` is called with `{ prompt: 'wall hook', engine: 'auto' }` after typing and clicking Build;
  - `a chip fills the prompt without sending`;
  - `Enter sends, Shift+Enter and composition do not`;
  - `start empty dismisses for this design only`: after the click it is hidden, and it shows for another projectId;
  - `Don't show this again turns it off for good`: it appears only after one earlier dismissal; clicking it sets the localStorage key, and a remount renders nothing;
  - `makes no network request`: a spy on `globalThis.fetch` is never called through render, typing and Build;
  - `does not import the panel chunk`: read `apps/web/src/components/ForkAiFrontDoor.tsx` and `forkAiFrontDoorText.ts` as text and assert no import of `ForkAiPanel`, `forkAiClient`, `forkAccount` or `forkAiStrings`.

  Add to the toolbar button test (`tests/unit/forkAiPanel.test.ts` or a new one): the button has visible text `Build with AI` and an `aria-label` of `Build with AI`.
- [ ] **Step 2: Run the tests and check that they fail.**
- [ ] **Step 3: Implement.** Mount it through `next/dynamic` (`ssr: false`) in WorkplaneViewport, next to the hint, with a `// 3DnaKlik fork:` comment. The front door sits centred over the canvas, as in the mockup.
- [ ] **Step 4: Run the tests and check that they pass:** `tests/unit/forkAiFrontDoor.test.ts` and all `tests/unit/forkAi*.test.ts`, then `npm run typecheck`.
- [ ] **Step 5: Commit.** Message: `Editor: an empty design asks what to make; the AI button gets a label`.

---

### Task 10 (E): The landing's prompt

**Files:**
- Modify: `apps/web/src/components/ForkLanding.tsx` (`ForkLandingHero`: a compact composer under the lead, before the existing actions)
- Modify: `apps/web/src/components/forkLanding.css`
- Modify: `apps/web/src/components/ForkLanding.tsx` copy (`LANDING_COPY` en and sl)
- Modify: `tests/unit/forkLanding.test.ts`

**Interfaces:**
- Consumes: Task 6's `storePendingRequest` and `PENDING_KEY`. `forkAiHandoff.ts` must stay free of React and of any network import, so it can be imported here.
- **Behaviour:**
  - The composer is a single-line input (it grows to 3 lines), plus a **Build** button. There is no engine switch here: the request is stored with `engine: readEngine(localStorage)`.
  - On submit with `PROMPT_MIN..PROMPT_MAX` characters, it calls `storePendingRequest(sessionStorage, …)`, then:
    - in the app (`inApp`), calls `onCreate()`;
    - on the static pages, goes to `/?editor=1` (keep the existing link pattern: a `<form action="/" method="get">` with a hidden `editor=1`, so it also works before hydration; the submit handler stores first).
  - The prompt is never put in the URL.
  - It is shown only when `aiPanelEnabled()`.
  - The H1, the lead, the trust list and every SEO section stay exactly as they are.
- Copy (exact):

| Part | en | sl |
|---|---|---|
| Label | `Describe a part and AI builds it in the editor.` | `Opiši del in AI ga zgradi v urejevalniku.` |
| Placeholder | `e.g. a wall hook for a 2 kg bag` | `npr. stenski kavelj za torbo do 2 kg` |
| Button | `Build` | `Zgradi` |

- [ ] **Step 1: Write the failing tests** in `tests/unit/forkLanding.test.ts`:
  - `the hero composer hands the prompt over and starts a design`: rendered in-app with an `onCreate` spy; type and submit; `sessionStorage[PENDING_KEY]` parses to `{ prompt, engine, at }` and `onCreate` is called;
  - `never puts the prompt in the address`: the form's action has no prompt field (only the hidden `editor=1`), and the input has no `name`;
  - `not shown while the AI panel is off`;
  - `keeps the hero's H1 and lead unchanged` (snapshot of the text content of `h1` and `.fl-hero-lead` for en and sl);
  - `makes no network request and imports no AI panel code` (the same file-text check as Task 9, on `ForkLanding.tsx`).
- [ ] **Step 2: Run the tests and check that they fail.**
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run the tests and check that they pass:** `tests/unit/forkLanding.test.ts`, all `tests/unit/forkAi*.test.ts`, then `npm run typecheck` and `npm run export`. The export must succeed, since the static landing prerenders.
- [ ] **Step 5: Commit.** Message: `Landing: describe a part and the editor opens with it, ready to build`.

---

### Task 11 (both): End-to-end on localhost, and screenshots

This task is the controller's, run after the final review's fixes. No new product code is written unless a defect is found; a defect goes back through a fix task.

- [ ] **Step 1: Start both apps from these worktrees.**
  - M: `PORT=3001 AUTH_MAGIC_LINK_LOG=1 NEXT_PUBLIC_EDITOR_ORIGIN=http://localhost:3000 npm run dev`.
  - E: `NEXT_PUBLIC_MAIN_SITE_API=http://localhost:3001 npm run dev` (port 3000).
  - Backend: as in the earlier launch E2E (the `editor-ai-test-pg` container plus the backend dev server). If the backend is not runnable, test up to the priced confirm and say so.
- [ ] **Step 2: In Chrome (a new tab), at 1440 × 900:**
  1. On the landing, type a prompt and press Build: the editor opens, the dock is open with the prompt filled, and nothing has been sent.
  2. On a new empty design, the front door shows. A chip fills the prompt. Build opens the dock, with the request bubble and the sign-in item.
  3. Email `e2e@example.test`, then **Email me a code**. Read the code from M's log and paste it: you are signed in, and the priced confirm shows. Nothing is spent yet.
  4. Confirm. The build runs: steps with icons, pictures, the thinking timer, no selection handles on the canvas, and the model in view. Then the result card shows the badge, Order a print and the used line.
  5. Send a follow-up: the earlier run folds into one line.
  6. Collapse and expand the dock. Esc during a build does nothing.
  7. At 390 × 844, the dock is a bottom sheet, the front door fits, and the landing composer fits.
- [ ] **Step 3: Screenshots** of every state above at both widths, saved under the scratchpad and named by state.
- [ ] **Step 4: Stop the processes you started.**
