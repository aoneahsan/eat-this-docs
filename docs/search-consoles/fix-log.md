# Search-console fix log: eat-this-docs (eatthis-docs.aoneahsan.com)

Newest entry first. One section per issue. Not a page: `docusaurus.config.ts` excludes `search-consoles/**`.
`live-verified` is ours; `indexed` belongs to Google.

## Lighter first load · 2026-12-23

Status: live, gh-pages 2f98e210 (main a686ba7); 4 files on the live site equal the build.

SEO-33 and SEO-34, the speed checks. The home page's start-up script goes from 498,774 to 386,826 bytes: React sits in its own file, the code highlighter loads with the first code block, and links on screen are fetched one at a time. Long pages lay out their lower blocks as they come near, and a section link lays out the whole page first so it lands on its heading. Text links are underlined and the light code colours reach 4.5:1.

## 2026-12-19 — "More from Zaions" in the owner's order

The vendored roster follows the owner's order of 2026-12-19 (`projects-finalization-record` commit `18807c9`). The band before the footer shows every product with a `mainOrder`, lowest number first, without this host's own product. `/ecosystem` shows every product, main ones first, then the rest by id. aoneahsan.com (button "Visit aoneahsan.com") and SlackVault joined the list, each with a line written for this site.

The build's contract counts the band's followed product links, so a short or missing band stops the build. Retest: open the home page without scripts and compare the band with the roster's `mainOrder`.

## 2026-12-19 — aoneahsan/eat-this-docs#1 (raise indexing odds, part 3): link to the aoneahsan.com project page

**Why.** The search audit's "raise indexing odds" box asks that product, docs and the aoneahsan.com project page link each other both ways with descriptive anchors. The project page (`https://aoneahsan.com/projects/com.aoneahsan.eatthis`, 200) had no link back from the docs.

**Fix.** Footer column "App": "The Eat This project page" (`docusaurus.config.ts:122`), so every page carries it, do-follow.

**Contract.** `plugins/seo-contract.mts:23`, `:106-109` (chained after the build) requires the link on every page and refuses nofollow/ugc/sponsored. Removing it from `build/index.html` fails ("index.html: no link to the Eat This project page", exit 1); restored, "seo-contract: the build passes".

**Live proof.** live 2026-12-20 (gh-pages).

## projects-finalization-record#2 (docs home, B) for eatthis-docs · 2026-12-18 · commit: (filled by the commit that ships this entry)

Status: live-verified 2026-12-18 (commit `4151f22`, gh-pages `ed27aa1`). `/`, `/ecosystem/` and `sitemap.xml` byte-identical to `build/`; build has zero warnings and no local paths in client JS; rendered live at 1440 and 390, no overflow, no errors; IndexNow 200 (47 URLs).

Status: **built, live 2026-12-20**. `eat-this-docs#1` has no open boxes; this entry answers the docs-home standard and
cross-linking of `aoneahsan/projects-finalization-record#2` (the docs home is indexed; it was 135 words in `<main>`).

| Box | SA | What was wrong (evidence) | Root fix (file:line) | Contract test | Live proof (command → result) |
|---|---|---|---|---|---|
| Docs home: 150-250 word unique intro | SA-P34 | `build/index.html` `<main>`: 135 words, the app's lead reworded | `src/pages/index.tsx`: an intro written for guide readers (why per serving, the 5% floor, the B12 line, sources, warning signs, who the guide is for) | `plugins/seo-contract.mts:154` (≥ 500 words in `<main>`) | `<main>` now 831 words |
| Start here (3-5) / Popular guides (8-12) | SA-P34 | one "Start here" button | 4 numbered steps; 11 guides, each with its own front-matter line | as above | — |
| FAQ 4-6 + FAQPage, last-updated | AI-05 | none | 6 questions shown and in FAQPage from one list; BreadcrumbList; `<time datetime="2026-12-18">`; "Built by Ahsan Mahmood at Zaions" (followed) | `seo-contract.mts:154` (4-6, every word on the page) | `curl -s https://eatthis-docs.aoneahsan.com/ \| grep -c FAQPage` → 1 |
| Body links to product home, /pricing, download | SA-P22 | "Open the app" button only | "go to the Eat This web app", "See Eat This plans and prices", "Get Eat This" (`/apps`) in the body; footer App column and sidebar links (`docusaurus.config.ts:122`, `sidebars.ts:9-10`) | `seo-contract.mts:154` | grep the three hrefs on `/` |
| "More from Zaions" on every page + `/ecosystem/` | SA-P22 | 1-2 of our hosts | `src/theme/Footer/index.tsx` (wrapper) renders `src/components/MoreFromZaions.tsx` (12 products, this guide's own lines, `src/data/ecosystem.ts`, roster commit 155f8cf) above the footer on every page but `/ecosystem/`; `src/pages/ecosystem.tsx` lists all 22 with CollectionPage JSON-LD; footer link | `seo-contract.mts:154` (8-12 of our hosts on every page, none `nofollow`, never Eat This, `/ecosystem/` linked) | `curl -s https://eatthis-docs.aoneahsan.com/guide/start/ \| grep -c more-from-zaions` → 1 |
| Owner rule 2026-12-18 · no crawler-only words | — | (prevention) | `hiddenWordProblems` (`seo-contract.mts:40`) | runs on every page; planted `noscript`, `hidden`, `inert`, `aria-hidden`, `display:none` wrappers and a hidden `<p>` inside `<main>` each caught | — |

Prevention gate: `plugins/seo-contract.mts` (`yarn build` → `yarn seo:contract`). On the pre-change build it reported 101 problems; after
this pass: "the build passes".

### Pending

| Box | Why not done | Who | Next action |
|---|---|---|---|
| Publish to gh-pages, live proof, IndexNow | This pass never commits or deploys | main session | README `USE_SSH=true yarn deploy` or the worktree route in the root tracker's `docsDeployHowTo`; Retest below |
| `/ecosystem/<id>` detail pages | Unique-angle copy for 22 products is a content batch | owner | as the app's fix-log |
| Build warning "Cannot infer the update date for some files, as they are not tracked by git" | The new files (`src/pages/ecosystem.tsx` and the rest) are untracked until the main session commits them; it was absent on the clean HEAD build | main session | rebuild after the commit and confirm zero warnings |

### Retest

```
curl -s https://eatthis-docs.aoneahsan.com/ | python3 -c "import re,sys;h=sys.stdin.read();m=re.search(r'<main[\s>][\s\S]*?</main>',h).group(0);print(len(re.sub(r'<[^>]+>',' ',m).split()))"   # ≥ 500
curl -s https://eatthis-docs.aoneahsan.com/ | grep -c '"FAQPage"'
curl -sI https://eatthis-docs.aoneahsan.com/ecosystem/ | head -1   # 200
curl -s https://eatthis-docs.aoneahsan.com/sitemap.xml | grep -c '/ecosystem/<'   # 1
```

## eat-this-docs#1 — eatthis: indexing issues found in Google/Bing/Yandex audit · 2026-11-27 · commit: (filled by the commit that ships this entry)

Live-verified 2026-11-27 (IndexNow 200): Yandex meta present; `/guide/reminders` → 301 → 200; WebSite, Person, Organization and
SoftwareApplication in the home page's raw HTML; og:image set. Yandex Verify is pressed by the daily audit.

Status: **built and contract-verified locally; publish to gh-pages, live proof, Yandex Verify and IndexNow pending**.

The app boxes of this issue (thin home page, publisher and sameAs, og:image on `eatthis.aoneahsan.com`) are fixed in
`aoneahsan/eat-this`; their record is that repo's `docs/search-consoles/fix-log.md`.

| Box | SA | What was wrong (evidence) | Root fix (file:line) | Contract test | Live proof (command → result) |
|---|---|---|---|---|---|
| 1 · Yandex ownership | SA-P23 | No `yandex-verification` meta (HEAD `docusaurus.config.ts:74`, themeConfig had no metadata) | `docusaurus.config.ts:95` `{ name: 'yandex-verification', content: 'bfb02722189028cf' }` on every page | `plugins/seo-contract.mts` (home must carry it) | pending publish: `curl -s https://eatthis-docs.aoneahsan.com/ \| grep -o 'yandex-verification" content="[^"]*'` → `bfb02722189028cf` |
| AEO · no JSON-LD at all | SA-P20/P30 | No `ld+json` in any page (HEAD `docusaurus.config.ts:62`, no headTags) | `src/data/publisher.ts` @graph: Person `https://aoneahsan.com/#person` with sameAs, Organization `https://zaions.com/#organization`, WebSite `#website`, SoftwareApplication `https://eatthis.aoneahsan.com/#app` with Free / Plus $9.99 / Family $8.99 offers; in every page head from `docusaurus.config.ts:70` | `seo-contract.mts` (all four nodes, 3 offers, parses, no SearchAction) | pending publish: `curl -s …/guide/reminders/ \| grep -c 'application/ld+json'` → ≥ 1 |
| AEO · no og:image | SA-P03 | No `image` in themeConfig | `docusaurus.config.ts:92` `image: 'img/eat-this-share-1200x630.png'` (the app's share card, `static/img/`), with width, height and alt at `:96-98` | `seo-contract.mts` (og:image on every page) | `curl -sI https://eatthis-docs.aoneahsan.com/img/eat-this-share-1200x630.png \| head -1` → 200 |
| 1 page discovered, not indexed: `/guide/reminders` | SA-P34 + links | 122 words; linked only from the sidebar | `docs/reminders.md` rewritten from the app's own code: what a reminder says (the real line format and fallback), the seven parts of the day and the nutrient each leads with (`eat-this/src/lib/catalogue.ts` NOW_RULES), plan limits, the default two times, quiet hours, Android/browser/account, why it can be late, news, calendar and keys. Descriptive links to it from `ways-in.md`, `daily-plan.md`, `plans-and-privacy.md`, `account.md`, `developers/calendar-feed.md`, and `static/llms.txt` | `seo-contract.mts` (every sitemap URL linked from ≥ 2 pages) | pending publish: `curl -s -o /dev/null -w '%{http_code}' …/guide/reminders/` → 200; `/guide/reminders` → 301 |
| Slash form (owner decision 2026-11-27) | SA-P26 | `trailingSlash: false` wrote `x.html`; `/guide/reminders/` answered **404** live (probed 2026-11-27) | `docusaurus.config.ts:61` `trailingSlash: true` and `onBrokenAnchors: 'throw'`; switch traps: feed URLs slashed (`docusaurus.config.ts` `guideItems`), relative Markdown links made file links (`ways-in.md`, `faq.md`), `static/llms.txt` and the `static/docs/developers/` redirect stub point at slashed URLs, the stub lost its `noindex` | `seo-contract.mts` (config, every page `<route>/index.html`, slashed canonical and sitemap, redirect stub lands) | pending publish: both forms of 20 sitemap URLs → 200 or 301 → 200 |

Tag and author pages (SA-P32): **NA**. The site has no blog and no tags, so there is nothing to retire.

Also: the footer's Guide column links "What's changed" (`/feed/`), which no page linked before.

### Pending

| Box | Why not done | Who | Next action |
|---|---|---|---|
| Publish + live proof + IndexNow | This pass never commits or publishes | main session | `yarn build` (runs the contract), then `docsDeployHowTo` in the root tracker (worktree in the workspace `temp/`, `git fetch o gh-pages:refs/remotes/o/gh-pages` first); run Retest; IndexNow every sitemap URL (all changed form) |
| 1 · Press Verify in Yandex Webmaster | Console click | the daily audit / owner | After the publish, Yandex Webmaster → eatthis-docs → Verify (meta tag method) |
| Human `/sitemap` page on the docs site | Not in this issue; the fleet standard wants one | main session | Add a `/sitemap` page (the rentparty-docs `site-pages` plugin is the reference) |

### Retest

```bash
D=https://eatthis-docs.aoneahsan.com
curl -s "$D/" | grep -o 'yandex-verification" content="[^"]*'                    # bfb02722189028cf
for p in /guide/reminders/ /guide/start/ /guide/ranking/ /apps/ /feed/; do
  h=$(curl -s "$D$p"); printf '%s %s slashless:%s canon:%s ldjson:%s ogimg:%s\n' "$p" \
    "$(curl -s -o /dev/null -w '%{http_code}' "$D$p")" "$(curl -s -o /dev/null -w '%{http_code}' "$D${p%/}")" \
    "$(grep -o 'rel="canonical" href="[^"]*"' <<<"$h" | cut -d'"' -f4)" "$(grep -c 'application/ld+json' <<<"$h")" \
    "$(grep -c 'og:image" content' <<<"$h")"; sleep 0.3; done
curl -s "$D/sitemap.xml" | grep -o '<loc>[^<]*' | grep -vc '/$'                   # 0 (every URL slashed)
curl -s -o /dev/null -w '%{http_code}\n' "$D/img/eat-this-share-1200x630.png"     # 200
```

Expected: slashed form 200, slashless 301, canonical slashed, `ldjson` 1, `ogimg` 1.

### 2026-12-21 · seo-submit · docs

- IndexNow: 48 addresses, 200
- Google sitemap: sc-domain:aoneahsan.com, 204
- Bing API: not sent, no key (IndexNow covers Bing)
- Yandex API: not sent, no token (IndexNow covers Yandex)

### 2026-12-23 · seo-submit · docs

- IndexNow: 48 new or changed addresses in groups of 100, 200
- Google sitemap: sc-domain:aoneahsan.com, 204
- Bing API: not sent, no key (IndexNow covers Bing)
- Yandex API: not sent, no token (IndexNow covers Yandex)

### 2026-12-24 · seo-submit · docs

- IndexNow: nothing new or changed since the last submission
- Google sitemap: sc-domain:aoneahsan.com, 204
- Bing API: not sent, no key (IndexNow covers Bing)
- Yandex API: not sent, no token (IndexNow covers Yandex)

### 2026-12-24 · seo-submit · docs

- IndexNow: nothing new or changed since the last submission
- Google sitemap: sc-domain:aoneahsan.com, 204
- Bing API: not sent, no key (IndexNow covers Bing)
- Yandex API: not sent, no token (IndexNow covers Yandex)

### 2026-12-24 · seo-submit · docs

- IndexNow: nothing new or changed since the last submission
- Google sitemap: sc-domain:aoneahsan.com, 204
- Bing API: not sent, no key (IndexNow covers Bing)
- Yandex API: not sent, no token (IndexNow covers Yandex)

### 2026-12-24 · seo-submit · docs

- IndexNow: 673 new or changed addresses in groups of 100, 200
- Google sitemap: not sent, no service account
- Bing API: not sent, no key (IndexNow covers Bing)
- Yandex API: not sent, no token (IndexNow covers Yandex)

### 2026-12-25 · seo-submit · docs

- IndexNow: 60 new or changed addresses in groups of 100, 200
- Google sitemap: not sent, no service account
- Bing API: not sent, no key (IndexNow covers Bing)
- Yandex API: not sent, no token (IndexNow covers Yandex)

### 2026-12-25 · seo-submit · docs

- IndexNow: nothing new or changed since the last submission
- Google sitemap: not sent, no service account
- Bing API: not sent, no key (IndexNow covers Bing)
- Yandex API: not sent, no token (IndexNow covers Yandex)

### 2026-12-26 · seo-submit · docs

- IndexNow: nothing new or changed since the last submission
- Google sitemap: not sent, no service account
- Bing API: not sent, no key (IndexNow covers Bing)
- Yandex API: not sent, no token (IndexNow covers Yandex)
