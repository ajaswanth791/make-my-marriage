# Product design

## Public home page

The public route (`/`) introduces Make My Marriage using the
[Stitch desktop and mobile designs](https://stitch.google.com/projects/16901783997165206942)
as the visual reference. The [public shell](../apps/web/src/components/layouts/public-shell.tsx)
owns navigation, theme, language and the footer. The
[home page component](../apps/web/src/components/layouts/public-home.tsx)
renders the page sections with copy from the
[English and Telugu dictionary](../apps/web/src/i18n/messages.ts).

- **Layout.** The photo hero leads into separate wedding management and digital
  invitation sections, feature cards, Telugu traditions, product previews, the
  three planning steps and a closing call to action. Desktop uses columns where
  space allows. The sections stack on phones, where the header menu holds the
  section links.
- **Appearance.** The light page alternates white and pale gray surfaces with
  charcoal headings, emerald accents, burgundy actions and a burgundy closing
  section. The midnight footer has a monogram and section links on desktop and
  a centered wordmark and subtitle on mobile. The app retains its existing
  font stack and supports light and dark appearance. The wedding images come
  from the Stitch export and are served as local assets.
- **Language.** The header switches the page, footer and image descriptions
  between English and Telugu. The Telugu wordmark is `మేక్ మై మ్యారేజ్`.
- **Product previews.** The manager ceremony table and guest invitation use
  sample data. The guest attendance button is disabled. Log in opens the
  manager sign-in screen.
- **QR photo concept.** “Find my photos by QR” expands to describe scanning
  an event code, verifying guest access and viewing shared photos. The preview
  does not scan codes or collect photos. The [PRD](../docs/PRD.md) specifies QR
  check-in and authorized private galleries. Guest photo discovery and any
  selfie matching need a separate scope decision.

For a web-only preview, follow [Run locally](../README.md#run-locally).

## Manager sign-in

The Stitch sign-in design uses a split layout with wedding imagery on desktop
and a focused form on phones. The form supports English and Telugu copy, the
existing appearance switch, and password visibility. Successful sign-in opens
the manager session page. The rest of the manager dashboard and recovery are
planned separately.
