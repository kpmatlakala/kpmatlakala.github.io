# Header and Hero/About UI review

## Behaviour

Both header templates are fixed above the portfolio. Floating keeps the existing
detached logo, centered pill and circular menu, including its scroll styling.
Standard uses an opaque theme-aware full-width surface, a bottom border, centered
links and a 72px to 56px compact state. Long Standard navigation can scroll within
its centered column without widening the page. Both use the same CMS copy,
active-section state, menu, keyboard trap and saved template ID; Floating remains
the fallback. No database schema changes are needed.

The client composition is in `src/components/portfolio/PortfolioLanding.tsx`.
Only visible, adjacent Hero then About sections are grouped. Hidden intervening
sections do not interrupt adjacency; visible intervening or reversed sections do.
The server route, public-data projection and storage behaviour are unchanged.

`HeroAboutTransition` keeps a sticky stage inside the Hero/About group and transforms
only its child visual. About's incoming background is theme-solid behind the copy
and fades toward transparency on the right, revealing the hero banner. Its top
area is blurred. A curved SVG edge slopes progressively downward toward the right
to preserve the banner in view longer as About rises. The hero's diagonal accent
uses a curved sweep to complement that edge, and its bottom fade is masked away
on the right so it doesn't hide the banner.
About copy is left-aligned in a 60%-width
desktop column and full-width on smaller screens.
Progress is clamped from the cover's actual viewport position: scale 1 to 0.94,
translation 0 to -12vh and opacity 1 to 0.75. Reverse scrolling uses the same geometry.
A ResizeObserver accounts for viewport and CMS content changes. Tall Hero content
scrolls completely before its bottom pins. Neither scrolling nor transforms use
React state. Hero subtrees retain their identities during scrolling.

The Home anchor is outside the transformed visual. Section anchors reserve 7rem
for either header. If the first visible CMS section is not Hero, the page also
reserves header clearance before that section. While a Hero control has keyboard
focus, its stage uses normal flow so that controls deep in long content remain
visible beneath the header. Turning off the local reduced-motion override uses
normal flow and full opacity when the browser requests reduced motion. Native
instant anchors and reduced entrance/bounce animation remain in place. The
Settings tab inside the public quick-access drawer controls both local motion
options; they
default on and save immediately in browser localStorage. Legacy CMS motion
fields are retained for compatibility but are not read by the transition.
Hero content and portrait are separate components for readability, composed in
one responsive DOM layout rather than switching subtrees after hydration.
Desktop selects the banner image and uses a two-column layout; mobile and
tablet select the profile image above centered content. The About cover is
solid and unblurred on mobile and tablet; the curved edge and translucent,
blurred reveal remain desktop-only. Other sticky section headings are unchanged.

## Verification

Use `npm run dev` for interactive local work. When using `npm run start`, stop
the production server before rebuilding and restart it afterward. Rebuilding
its `.next` output while it remains running can mix stale server markup with
new browser assets, including missing motion-override attributes.

Run the normal repository checks:

```powershell
npm.cmd test
node node_modules/typescript/bin/tsc --noEmit --incremental false
npm.cmd run lint
npm.cmd run build
git diff --check
```

The browser regression runner requires an installed Playwright with Chromium.
Use `PLAYWRIGHT_MODULE_PATH` if Playwright is supplied from a separate local tooling
installation. No dependency installation or database connection is required.

```powershell
$env:PLAYWRIGHT_MODULE_PATH = '<path-to-installed-playwright>'
$env:UI_ARTIFACT_DIR = '<output-directory>'
npm.cmd run test:ui
```

The runner renders the production landing components, ThemeProvider, committed
portfolio data and compiled project CSS on an ephemeral loopback server. Its
Next Link and Image adapters replace routing and image optimization only; this
is a client UI regression harness, not a test of Next server rendering, live CMS
writes, or database persistence. Existing unit/public-projection and guarded
database persistence tests continue to cover their respective boundaries.
External resources are blocked, so screenshots use locally available font fallbacks.

The matrix covers Floating/Standard, light/dark, desktop 1440x900, tablet 820x1180,
mobile 390x844, short desktop 1280x420, forward/reverse scrolling, stable image DOM,
opaque overlap, fixed headers, anchor offsets, drawer keyboard entry/trapping/Escape,
hidden and reordered sections, live reorder, long Hero/About/navigation content,
and reduced-motion preference changes. Screenshots capture start, midpoint and
covered states for both templates/themes, plus long-content and reduced-motion views.

The PostgreSQL integration test remains opt-in against its guarded disposable
local database. This UI task must not enable it against a live content database.

The browser harness also verifies the Settings drawer tab for both headers,
no URL or scroll changes, arrow-key tab switching, checkbox focus trapping,
Escape/return focus, defaults, reload and fresh-tab persistence, live storage synchronization,
independent browser contexts, blocked storage, mobile layout, and the absence
of content API writes from preference changes. Admin content saving continues
to use a mocked API in the harness; no live database writes are performed.
