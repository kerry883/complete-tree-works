# Complete Tree Works — website

Single-page marketing site for Complete Tree Works (family-owned tree services,
Sydney Metropolitan Region & Central Coast).

## Stack

| Concern        | Choice                                                                 |
| -------------- | ---------------------------------------------------------------------- |
| Framework      | [Astro 6](https://astro.build) — static HTML, near-zero JS by default |
| Styling        | Tailwind CSS v4 (design tokens in `src/styles/global.css`)              |
| Motion         | GSAP + ScrollTrigger, Lenis smooth scroll (respects reduced motion)     |
| Icons          | Streamline (via `@iconify-json/streamline` + `astro-icon`, inlined SVG) |
| Fonts          | Familjen Grotesk (headings) + Public Sans (body), self-hosted           |
| Contact form   | Opens the visitor's email app pre-filled (no server, no accounts)      |
| Hosting        | Vercel (fully static output)                                           |

## Develop

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # production build (outputs dist/)
```

Requires Node 22.12+.

## Project layout

```
src/
  assets/images/     Cropped, renamed WebP masters (Astro makes responsive sizes)
  components/        One component per page section
  data/site.ts       All business details, services, reviews, hours — edit content here
  pages/index.astro  The landing page
  scripts/motion.ts  Smooth scroll + scroll/entrance animations
  scripts/interactions.ts  Menu, scroll-spy, sliders, reviews, form
scripts/process-images.mjs  Re-crops the client's original photos into src/assets/images
```

To regenerate images from the client's original photo folder:
`npm run images -- ../Images`

## How the contact form works

No email service or account is needed. When a visitor presses **Send Enquiry**:

1. The form is validated (name, email, message).
2. Their default email app (Outlook, Apple Mail, Gmail app, …) opens a new
   email to `Completetreeworks@mail.com` with the subject and all their details
   already filled in — they just press Send.
3. A panel also appears with fallbacks in case no email app is set up on that
   device: **Open in Gmail**, **Open in Outlook.com**, **Open email app again**
   and **Copy message**.

The destination address lives in `src/data/site.ts` (`business.email`).

## Deploy to Vercel

1. Push this folder to a Git repository (GitHub/GitLab/Bitbucket).
2. In Vercel → *Add New Project* → import the repo. The framework preset is
   detected as **Astro**; no build settings need changing.
3. Deploy — no environment variables are needed.
4. When a custom domain is connected, update `site` in `astro.config.mjs`
   (used for canonical URLs and social preview images).
