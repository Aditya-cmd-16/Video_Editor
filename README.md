# Aditya Sehgal – independent Vercel portfolio

This is the standalone version of your cinematic video editing portfolio. It uses React/Vite, Vercel Functions and a Neon PostgreSQL database. No ChatGPT Sites hosting or sign-in dependency remains. The old website is unchanged. The original site had no configured admin, saved contact details or saved projects, so the six labeled sample concepts and demo showreel are preserved.

## First deployment
1. Create/sign in to your own Vercel account at https://vercel.com. Vercel Hobby is for personal, non-commercial use; use an appropriate plan if hosting a commercial freelance business.
2. Create a free-tier Neon PostgreSQL project at https://neon.tech. Open its SQL Editor and execute the contents of schema.sql. Use a password-authenticated Neon PostgreSQL connection URL (the HTTP driver needs a complete connection string; a passwordless Marketplace integration is not interchangeable with this setup).
3. Unzip this project. In its folder, run `npm ci`, then `npm run check` and `npm run build`.
4. Generate a strong random setup token locally: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`. Save it in your password manager briefly; never put it in Git, a public URL or a chat.
5. Use `npx vercel login` then `npx vercel link` to create or connect a project, or import the project from your own Git repository in the Vercel dashboard.
6. In your project's Vercel Environment Variables, add server-only `DATABASE_URL` (the password-authenticated Neon connection URL) and `STUDIO_SETUP_TOKEN` (your random setup token). Do not use a VITE_ prefix; never expose these values to the browser bundle. Set the production environment, and create a separate database if enabling previews.
7. Deploy with `npx vercel --prod`. Vercel prints the real .vercel.app URL. No guessed domain is required.
8. Open /admin and enter the one-time setup token, your chosen email and a password of at least 12 characters. Then log in and replace demo projects and contact details. Once setup succeeds, remove STUDIO_SETUP_TOKEN from Vercel and redeploy. The database rejects repeat setup regardless, so visitors cannot register as admins.
9. Verify anonymous access in a private/incognito browser, log in, add/edit/delete a test project, and verify logout blocks protected writes. Keep your admin password safe; self-service password recovery is not configured.

## Development
`npm run build` builds the frontend. Use `npx vercel dev` for frontend plus API routes after providing your own development database variables. For UI-only development use `npm run dev` (backend routes need Vercel dev). `schema.sql` is idempotent for a fresh database and should be run once before deployment. Do not include private database credentials, session cookies, tokens, node_modules or .vercel in a repository.

## Notes
The gallery supports YouTube, Vimeo and direct HTTPS MP4/WebM links; the included demo clip is silent and explicitly illustrative. Database-backed editing, session expiration, password hashing, setup token, login throttling, logout and change-password support are implemented. Production integration and sign-in require your database and Vercel account; no live deployment was made by preparing this package.
