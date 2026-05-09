# Vercel Deployment

## First deploy

1. Initialize git in this folder if you have not already:
   `git init -b main`
2. Create a GitHub repository and push this project:
   `git remote add origin <your-repo-url>`
   `git add .`
   `git commit -m "Initial deploy setup"`
   `git push -u origin main`
3. In Vercel, import the GitHub repository.
4. Add these environment variables in Vercel Project Settings:
   `NEXT_PUBLIC_SUPABASE_URL`
   `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   `NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL`
5. Set `NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL` to:
   `https://<your-production-domain>/auth/callback`
6. Trigger the first production deploy by importing the repo or pushing to `main`.

## Regular update process

1. Create a branch for changes:
   `git checkout -b feature/<name>`
2. Install dependencies locally:
   `corepack enable`
   `pnpm install`
3. Verify before push:
   `pnpm build`
4. Push the branch:
   `git push -u origin feature/<name>`
5. Vercel creates a preview deployment for the branch automatically.
6. Merge into `main` when the preview is correct.
7. Vercel deploys `main` to production automatically.

## Notes

- The GitHub Actions workflow in `.github/workflows/ci.yml` runs a production build on pushes and pull requests so broken changes are caught before merge.
- This repo uses `pnpm-lock.yaml` as the source of truth. Use `pnpm`, not `npm`, for future installs and CI.
