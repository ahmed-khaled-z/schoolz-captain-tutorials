---
name: Schoolz Captain Tutorials
colors:
  yellow: "#FED813"
  black: "#000000"
  slate: "#0A2533"
  background: "#F9F9F9"
  surface: "#F5F5F5"
  teal: "#00C8B6"
  teal-pressed: "#00A89A"
  border: "#E6EBF2"
  ink: "#303030"
  muted: "#4B5B68"
  white: "#FFFFFF"
typography:
  display:
    fontFamily: IBM Plex Sans Arabic
    fontWeight: 700
    fontSize: clamp(2.125rem, 9vw, 3.75rem)
    lineHeight: 1.25
  title:
    fontFamily: IBM Plex Sans Arabic
    fontWeight: 700
    fontSize: 1.5rem
    lineHeight: 1.35
  body:
    fontFamily: IBM Plex Sans Arabic
    fontWeight: 400
    fontSize: 1.0625rem
    lineHeight: 1.75
  numeral:
    fontFamily: Poppins
    fontWeight: 700
rounded:
  card: 12px
  pill: 999px
spacing:
  unit: 0.5rem
---

# Design System: Schoolz Captain Tutorials

## Overview

A daylight page for a captain standing beside his bus, phone in one hand, squinting at the sun. Light theme, black ink, large type, thumb-sized targets. Colour strategy: restrained neutrals with the Schoolz brand carried by the videos themselves; yellow is a signal and appears only where the captain is (current episode). Identity is committed by the brand (palette and fonts are not up for redesign here), so IBM Plex Sans Arabic and Poppins stay.

## Colors

- **Signal yellow #FED813**: the current episode's number circle and strip chip. Text on it is always black. Never a section background.
- **Ink black #000**: headlines, the main CTA, outlines of every circle.
- **Action teal #00C8B6** (pressed #00A89A): the share button, with black text (teal fails as text or with white text).
- **Slate #0A2533**: the "في التحديث الجاي" label and footer emphasis.
- **Background #F9F9F9 / surface #F5F5F5 / white / border #E6EBF2**: page, video well, list panels, hairlines.
- **Body #303030**, secondary **#4B5B68** (a slate-tinted grey, ≥ 6.9:1). Hint grey #97A2B0 is never used for text.

## Typography

IBM Plex Sans Arabic 400 for reading, 700 for titles and buttons; Poppins 700 for the episode numerals so digits read as in the video badges. Self-hosted woff2, `font-display: swap`, only 400/700 loaded. Body 17px / 1.75, lead 19px, episode titles 24px (28px on desktop). Line length capped at about 34rem.

## Layout

Mobile first. A sticky strip of numbered circles (the route) stays at the top; below it the feed runs one episode at a time: number + title + duration, the 9:16 player as wide as the viewport and height allow, one line of description, share button. A "by name" list under the hero covers finding a task by its title. At 960px+ the strip becomes a sticky left-hand list of titles and each episode puts the player beside its text. No cards, no side stripes, no eyebrows; numbering is real sequence information, not scaffolding.

## Components

- **Episode number**: 52px circle, white fill, 2px black ring, Poppins 700; yellow fill when current.
- **Route chip / list row**: same circle language at 44px / 32px, `aria-current` on the active one.
- **Buttons**: pill, 52px high, 2px black border. Primary black/white, share teal/black, ghost white/black. Focus ring 3px slate with 3px offset.
- **Label «في التحديث الجاي»**: outlined pill, slate on white, plus one plain sentence under the description.
- **Next panel**: appears under a finished video: next title and a black «شغّل الحلقة N» button.
- **Toast**: black pill, bottom of the screen, announces «تم نسخ الرابط».

## Motion

Short colour transitions (150–200ms, ease-out) and one 350ms rise for the next-episode panel. Smooth scroll to deep links. All of it removed under `prefers-reduced-motion`; nothing hides content until an animation runs.

## Do's and Don'ts

- Do keep text on yellow black. Don't use yellow as a fill for sections or buttons.
- Do keep body contrast ≥ 4.5:1. Don't use #97A2B0 for text.
- Do keep the player the largest thing on screen. Don't autoplay or preload video.
- Don't add prices, safety or coverage claims, or internal-approval wording.
