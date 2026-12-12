# Abdelhady Gabriel — Portfolio

> Full-Stack Developer & Product Engineer · Egypt 🇪🇬 · EN / AR

Live site: **[abdelhadygabriel.me](https://www.abdelhadygabriel.me/)**

A bilingual, responsive portfolio for developer roles and freelance clients. It presents selected projects, client work, services, process, and direct contact options.

## Highlights

- Business and Developer views with English/Arabic support.
- Project filtering, project briefs, screenshots, and deep links.
- Client case studies, services, process, pricing, and FAQs.
- Direct contact through email and WhatsApp.
- Live GitHub project data with caching and fallback behavior.
- Motion effects with reduced-motion support.
- No visitor accounts, admin dashboard, admin password, private inbox, or database requirement.

## Stack

- Next.js 16 (App Router), React 19, TypeScript
- Tailwind CSS 4, shadcn/ui, Framer Motion
- GitHub API integration and Google Tag Manager event forwarding

## Develop

```bash
bun install
bun run dev
```

Optional environment variables:

```bash
GITHUB_TOKEN=""
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
NEXT_PUBLIC_GTM_ID=""
```

## Deploy

Pushes to `main` deploy through Vercel. Contact messages are sent through the configured email delivery provider, with WhatsApp offered as a fallback. No database is required.

## License

MIT — the code is yours to learn from. The portfolio content and case-study copy are authored content.
