# Emmanuel Pam Portfolio

A production-oriented personal portfolio and CMS built with Next.js, TypeScript, Tailwind CSS, Prisma, PostgreSQL, Better Auth, and Cloudinary.

## Features

- Responsive editorial public portfolio
- Projects, experiences, photography, and About pages
- Published-only database content and private drafts
- Light, dark, and system themes
- Global keyboard command menu
- Secure Better Auth administrator login
- CMS for projects, experiences, photography, and profile settings
- TipTap rich-text articles
- Cloudinary image uploads
- Zod validation and sanitized rich-text HTML
- Dynamic metadata, robots rules, and sitemap

## Requirements

- Node.js 20 or later
- npm
- PostgreSQL
- A Cloudinary account for photography uploads

## Local setup

```bash
npm install
cp .env.example .env
```

Configure `.env` before starting.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Neon pooled PostgreSQL connection string for application runtime |
| `DIRECT_URL` | Neon direct (non-pooled) PostgreSQL connection string for Prisma migrations |
| `BETTER_AUTH_SECRET` | Long random Better Auth secret |
| `BETTER_AUTH_URL` | Local or production application URL |
| `NEXT_PUBLIC_APP_URL` | Public application URL used by the auth client |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |

Generate an auth secret with `openssl rand -base64 32`.

## Database setup

For Neon, use the pooled connection string as `DATABASE_URL` and the direct, non-pooled connection string as `DIRECT_URL`. Keep both URLs in your local environment or secret manager; do not commit them.

```bash
npm run prisma:generate
npm run prisma:migrate
```

For production:

```bash
npx prisma migrate deploy
```

## Create the first administrator

```bash
ADMIN_EMAIL="owner@example.com" \
ADMIN_PASSWORD="a-strong-password" \
ADMIN_NAME="Emmanuel Pam" \
npm run admin:create
```

The script creates a Better Auth user and assigns the `admin` role. Remove temporary credentials from the shell or secret manager after use.

## Development

```bash
npm run dev
```

Open `http://localhost:3000`. Open `http://localhost:3000/admin/login` to sign in.

## CMS usage

- Create projects under `/admin/projects`; leave Published unchecked for drafts.
- Publish or unpublish projects and experiences from their edit forms.
- Add event articles under `/admin/experiences`.
- Upload genuine photographs under `/admin/photos` with meaningful alternative text.
- Update profile, social links, availability, and homepage interests under `/admin/profile`.

Draft and unpublished content is excluded from public queries.

## Testing

```bash
npm run lint
npm run test
npm run build
npx playwright install chromium
npm run test:e2e
```

Database-backed workflows require `DATABASE_URL` and administrator credentials.

## Deployment

1. Provision PostgreSQL and Cloudinary.
2. Set all environment variables in the production environment. In Vercel, set `sslmode=verify-full` in both `DATABASE_URL` (pooled) and `DIRECT_URL` (direct), preserving the other URL parameters. Apply the same settings to Preview if it uses PostgreSQL.
3. Set `BETTER_AUTH_URL` and `NEXT_PUBLIC_APP_URL` to the HTTPS production origin.
4. Apply migrations with `npx prisma migrate deploy`.
5. Deploy with `npm run build`.
6. Create the administrator securely outside source control.
7. Configure a custom domain and HTTPS only after approval.

Do not deploy publicly or connect production credentials until Emmanuel explicitly approves deployment.
