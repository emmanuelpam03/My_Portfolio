# Emmanuel Pam — Portfolio & CMS

My personal portfolio, live at **[emmanuelpam.work](https://emmanuelpam.work)**. It showcases my projects, experiences, and photography while letting me manage content through a private admin dashboard.

## Features
- Responsive Projects, Experiences, Photos, and About pages
- Project details and longer experience articles
- Draft/published content management through an admin dashboard
- TipTap rich-text editing and Cloudinary uploads
- Better Auth administrator login
- Light, dark, and system themes
- Dynamic metadata, sitemap, and robots rules

## Tech stack
Next.js, React, TypeScript, Tailwind CSS, Prisma, PostgreSQL/Neon, Better Auth, Cloudinary, TipTap, Zod, GSAP, Vitest, and Playwright.

## Local setup
Requires Node.js 20+, npm, PostgreSQL, and Cloudinary for uploads.

```bash
git clone https://github.com/emmanuelpam03/My_Portfolio.git
cd My_Portfolio
npm install
cp .env.example .env
```

Configure `.env` with your own `DATABASE_URL`, `DIRECT_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `NEXT_PUBLIC_APP_URL`, and Cloudinary credentials. Never commit secrets.

```bash
npm run prisma:generate
npm run prisma:migrate
npm run dev
```
Open **http://localhost:3000**. Admin login is at `/admin/login`.

To create an administrator after the database is ready:
```bash
ADMIN_EMAIL="owner@example.com" ADMIN_PASSWORD="choose-a-strong-password" ADMIN_NAME="Emmanuel Pam" npm run admin:create
```
Keep administrator credentials out of source control.

## Testing
```bash
npm run lint
npm run test
npm run build
npm run test:e2e
```
Playwright may require browser binaries to be installed first.

## Deployment
For Vercel, configure production environment variables, apply database migrations, and use the HTTPS site origin for `BETTER_AUTH_URL` and `NEXT_PUBLIC_APP_URL`.

[Live website](https://emmanuelpam.work) · [Source code](https://github.com/emmanuelpam03/My_Portfolio)
