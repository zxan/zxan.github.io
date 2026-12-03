# ZXAN — portfolio

A static, responsive portfolio built with HTML, CSS and vanilla JavaScript. No build step is required.

## Preview
Run `python3 -m http.server 8000` in the repository root and open `http://localhost:8000`.

## Site contents
- Responsive layout with light and dark themes
- Featured work: Faculty Allocator, SyscallGuard, Black Box, dawes and void-society Server
- Live public GitHub profile statistics and recent repository activity
- Updated experience, open-source contributions, leadership and education
- Resume link: `Azaan_Husain_Resume.pdf`
- Canonical URL and Open Graph metadata prepared for `https://zxan.xyz/`

## GitHub API
The browser requests public data from `api.github.com/users/zxan` and `api.github.com/users/zxan/repos`. No token is embedded. GitHub's unauthenticated rate limit applies; a fallback link is shown if the API is unavailable.

## Domain / hosting
The page metadata is prepared for `zxan.xyz`. DNS, the repository's GitHub Pages custom-domain setting, and the `CNAME` file are intentionally not changed yet. Complete those only after reviewing and merging the redesign.

## Before publishing
1. Replace the existing `Azaan_Husain_Resume.pdf` in the repository root with the newly supplied resume.
2. Check all project descriptions, contribution counts and external profile links.
3. After approval, merge the redesign and then configure GitHub Pages and DNS for `zxan.xyz`.
