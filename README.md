# ZXAN — portfolio

An editorial, responsive portfolio with a restrained Three.js hero study. Built with HTML, CSS and vanilla JavaScript; no bundler or build step.

## Preview
Run `python3 -m http.server 8000` in the repository root and open `http://localhost:8000`.

## Design direction
- Warm paper / ink palette, strong typography, fine rules and editorial project rows
- A small interactive Three.js metallic torus-knot study in the hero, with pointer interaction
- Light and dark themes, reduced-motion handling and a static visual fallback if WebGL / CDN loading is unavailable
- Responsive layout and scroll reveals
- Personal quote: “Subtleness in simplicity is unique.”

## Content
- Featured work: Faculty Allocator, SyscallGuard, Black Box, dawes and void-society Server
- Live public GitHub profile statistics and recent repository activity
- Experience, open-source contributions, leadership and education
- Resume link: `Azaan_Husain_Resume.pdf`
- Canonical and Open Graph metadata prepared for `https://zxan.xyz/`

## Three.js
The hero dynamically imports Three.js `0.180.0` from jsDelivr. If WebGL or the CDN is unavailable, the page keeps a CSS fallback visual. Animation pauses when the hero is off-screen; reduced-motion preferences render a still frame.

## Domain / hosting
The page metadata is prepared for `zxan.xyz`. DNS, GitHub Pages custom-domain settings and the `CNAME` file are intentionally not changed yet. Complete these after reviewing and merging the redesign.

## Before publishing
1. Replace the existing `Azaan_Husain_Resume.pdf` in the repository root with the newly supplied PDF.
2. Check all project descriptions, contribution counts and external profile links.
3. After approval, merge the redesign and configure GitHub Pages and DNS for `zxan.xyz`.
