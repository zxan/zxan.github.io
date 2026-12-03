# ZXAN — portfolio

A responsive portfolio built with semantic HTML, CSS and vanilla JavaScript.

## Design
- Clean, confident typography with one consistent typeface treatment for the name
- Warm neutral surfaces, restrained blue accent and clear project cards
- Responsive light and dark themes
- GSAP entrance and scroll reveals, with reduced-motion support
- Abstract CSS artwork in the hero; no WebGL dependency

## Content
- Featured work: Faculty Allocator, SyscallGuard, Black Box, dawes and void-society Server
- Live public GitHub profile statistics and recent repository activity
- Experience, open-source contributions, leadership and education
- Personal quote: “Subtleness in simplicity is unique.”
- Resume link: `Azaan_Husain_Resume.pdf`
- Canonical and Open Graph metadata prepared for `https://zxan.xyz/`

## Preview
Run `python3 -m http.server 8000` in the repository root and open `http://localhost:8000`.

## Motion
GSAP 3.13.0 and ScrollTrigger are loaded from jsDelivr. Motion is intentionally subtle and disabled when the visitor prefers reduced motion. The page remains usable if the animation CDN is unavailable.

## Domain / hosting
DNS, GitHub Pages custom-domain settings and the `CNAME` file remain intentionally untouched until final approval.

## Before publishing
1. Replace the existing `Azaan_Husain_Resume.pdf` with the updated PDF supplied earlier.
2. Verify project descriptions, contribution counts and external profile links.
3. After approval, merge the redesign and configure GitHub Pages and DNS for `zxan.xyz`.
