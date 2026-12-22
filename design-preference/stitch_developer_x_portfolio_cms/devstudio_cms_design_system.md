---
name: "DevStudio CMS"
description: "A dark-mode-first, high-precision design system for a Software Engineer Portfolio and its integrated Content Management System."
---

## Overview

DevStudio CMS pairs a sharp, editorial dark developer portfolio with a structured, low-friction Content Management System. Inspired by modern technical showcases, the aesthetic balances deep charcoal surfaces, crisp geometric typography, and restrained electric-blue accents. Every public section is treated as a modular, live-editable block—giving recruiters and clients a fast, distraction-free reading experience on the front end while giving the engineer complete control over content, visibility, and layout order in the private Admin Dashboard.

## Colors

The system is built exclusively for dark mode. Deep charcoal surfaces (`surface` and `surface-container-*`) eliminate harsh `#000000` halation while creating clear spatial depth between navigation, cards, and interactive panels. Electric blue (`primary-container` and `primary`) serves as the single high-signal accent for primary actions, active states, and focus rings, paired with muted slate greys for secondary metadata and subtle `outline-variant` borders.

- **Surface Hierarchy:** `surface-container-lowest` (`#0B0E15`) anchors code blocks and preview frames; `surface` (`#10131A`) forms the main canvas; `surface-container-low` (`#191B23`) and `surface-container` (`#1D2027`) elevate cards, sidebars, and CMS section blocks.
- **Accent & Interaction:** `primary-container` (`#4D8EFF`) drives primary CTAs and active toggles; `primary` (`#ADC6FF`) highlights links, active nav items, and technical tags.
- **Status:** `success`, `warning`, and `error` tokens are reserved strictly for availability indicators, draft/published states, and form validation.

```yaml
colors:
  primary: "#ADC6FF"
  on-primary: "#002E6A"
  primary-container: "#4D8EFF"
  on-primary-container: "#001C46"
  secondary: "#B1C6F9"
  on-secondary: "#182F59"
  secondary-container: "#304671"
  on-secondary-container: "#9FB5E7"
  tertiary: "#FFB786"
  on-tertiary: "#502400"
  tertiary-container: "#DF7412"
  on-tertiary-container: "#351600"
  error: "#FFB4AB"
  on-error: "#690005"
  error-container: "#93000A"
  on-error-container: "#FFDAD6"
  success: "#34D399"
  on-success: "#00291B"
  warning: "#FBBF24"
  on-warning: "#332200"
  background: "#10131A"
  on-background: "#E1E2EC"
  surface: "#10131A"
  surface-dim: "#10131A"
  surface-bright: "#363941"
  surface-container-lowest: "#0B0E15"
  surface-container-low: "#191B23"
  surface-container: "#1D2027"
  surface-container-high: "#272A31"
  surface-container-highest: "#32353C"
  on-surface: "#E1E2EC"
  surface-variant: "#424754"
  on-surface-variant: "#C2C6D6"
  outline: "#8C909F"
  outline-variant: "#424754"
  inverse-surface: "#E1E2EC"
  inverse-on-surface: "#2E3038"
  inverse-primary: "#005AC2"
  shadow: "#000000"
  scrim: "#000000"
```

## Typography

A three-family pairing separates editorial authority from UI utility and technical metadata: **Jost** delivers clean geometric structure for display and section headlines; **Instrument Sans** provides high legibility across body copy, CMS forms, and tables; and **Source Code Pro** anchors route slugs, technology tags, timestamps, and tabular metrics. Every level above `32px` includes a `-mobile` counterpart.

```yaml
typography:
  display-lg:
    fontFamily: "Jost"
    fontSize: 56px
    fontWeight: 600
    lineHeight: 64px
    letterSpacing: -1.1px
  display-lg-mobile:
    fontFamily: "Jost"
    fontSize: 32px
    fontWeight: 600
    lineHeight: 38px
    letterSpacing: -0.5px
  display-md:
    fontFamily: "Jost"
    fontSize: 44px
    fontWeight: 600
    lineHeight: 52px
    letterSpacing: -0.8px
  display-md-mobile:
    fontFamily: "Jost"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.4px
  headline-lg:
    fontFamily: "Jost"
    fontSize: 34px
    fontWeight: 600
    lineHeight: 42px
    letterSpacing: -0.5px
  headline-lg-mobile:
    fontFamily: "Jost"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Jost"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.25px
  headline-sm:
    fontFamily: "Jost"
    fontSize: 20px
    fontWeight: 500
    lineHeight: 28px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Instrument Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Source Code Pro"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.3px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
```

## Layout & Spacing

Public pages use a **12-column Fluid-to-Fixed Grid** (`max-w-7xl` / `1280px` container) with generous vertical section breathing room (`section`: `64px`) to let featured project thumbnails and editorial copy stand out. The Admin CMS uses a **persistent left sidebar (`256px`) + fluid workspace grid**, shifting into a split-pane layout (`editor controls` + `live desktop preview`) inside the Page Editor. All spacing follows a strict `4px` base unit.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 64px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy relies on **tonal surface stepping paired with hairline `outline-variant` borders** (`1px solid`), avoiding heavy drop shadows on dark backgrounds. Interactive cards step up one surface tier on hover (`surface-container-low` → `surface-container`) and brighten their border subtly (`outline-variant` → `outline`). Glassmorphism and heavy neon glows are avoided to keep text razor-sharp.

## Shapes

Corners are crisp and architectural: `8px` (`DEFAULT`) for buttons, inputs, and interactive controls; `12px` (`md`) for project cards and CMS section blocks; `16px` (`lg`) for featured showcases and preview frames; and `9999px` (`full`) for availability status pills and technology filter chips.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp, tactile, and strictly limited to `transform`, `opacity`, and color transitions. Interactive buttons and cards respond within `120ms` (`state-change`), while drawers, modals, and section reorder previews settle smoothly in `220ms` (`surface-enter`). No decorative looping animations are used.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Direct, technical, and confident—written like a senior engineer explaining architecture, trade-offs, and outcomes without marketing fluff.
- **Capitalisation:** Sentence case for section headings, form labels, and CMS controls; concise verb-object labels for actions (`Save Draft`, `Publish Changes`, `View Case Study`, `Add Section`).
- **Placeholders vs. Live Data:** Public portfolio copy uses realistic, domain-authentic software engineering projects and metrics; CMS interfaces explicitly indicate draft/published status, section types, and last-saved timestamps.
- **Numbers & Dates:** All analytics figures, timestamps, and version numbers use `tabular-nums` (`Source Code Pro` or `Instrument Sans`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
