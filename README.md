# Abhivocopedia — Professional Edition

This branch contains a separate, professional edition of the Abhivocopedia portfolio.

The existing creative portfolio remains unchanged on the main branch. This edition is a focused engineering profile with a monochrome visual system, restrained editorial typography, one electric-lime engineering-focus section, a simple portrait, selected project case studies, technical capabilities, education, team recognition and contact links.

## Branch

professional-master

## Stack

- React 18
- TypeScript
- Vite
- CSS
- Manrope, Instrument Serif and IBM Plex Mono

## Local development

Install dependencies with pnpm, then run the Vite development server.

Build the production site with the existing pnpm build command.

## Structure

- src/professional/App.tsx — page composition and navigation
- src/professional/data.ts — profile, project, skills, education and contact content
- src/professional/BrandIcon.tsx — brand-coloured contact icons
- src/professional/styles.css — responsive visual system
- src/professional/main.tsx — application entry point

## Profile photo

Upload the portrait image to:

`public/images/profile/image.jpeg`

The site references this exact path. Keep the filename and extension unchanged, or update `profile.photo` in `src/professional/data.ts`.

## Contact Card

The Contact section opens the shared Developer Connect card using the same embed script and selector pattern used by the Yaksha Lokada Masada Banna site. The source is tagged as `abhivocopedia`.

## Content integrity

Project implementation details are based on the existing portfolio source and the current resume information. Learning priorities are labelled as areas in progress, not completed qualifications. The DSU DevHack 2.0 VULTR BEST BUILD recognition is credited to team TheAPIcalypse.
