# Deploying Umber Marketplace to Vercel

This is a **Vite + React** single-page app. It builds to static files in `dist/`,
so Vercel needs no special server configuration — its built-in Vite preset handles
everything.

Pick **one** of the two paths below.

---

## Prerequisites

- A [Vercel account](https://vercel.com/signup) (free Hobby tier is fine)
- The project builds locally without errors:
  ```bash
  npm install
  npm run build      # should end with "✓ built in …" and produce dist/
  ```

Build settings Vercel will use (auto-detected — you shouldn't need to change them):

| Setting | Value |
| --- | --- |
| Framework Preset | **Vite** |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Install Command | `npm install` |
| Node.js Version | 18.x or newer |

---

## Path A — Deploy from a Git repo (recommended)

Best for ongoing work: every push auto-deploys, and pull requests get preview URLs.

1. **Push the project to GitHub/GitLab/Bitbucket.** From the project root:
   ```bash
   git init
   git add .
   git commit -m "Umber Marketplace"
   git branch -M main
   git remote add origin <your-repo-url>
   git push -u origin main
   ```
   > `node_modules` and `dist` are already git-ignored — don't commit them.

2. Go to **[vercel.com/new](https://vercel.com/new)** and **Import** the repository.

3. Vercel detects **Vite** and pre-fills the build settings from the table above.
   Leave them as-is and click **Deploy**.

4. Wait ~1 minute. You'll get a live URL like `https://umber-marketplace.vercel.app`.

From now on:
- Push to `main` → production deploy.
- Open a PR / push a branch → unique **preview** deploy URL.

---

## Path B — Deploy from your machine with the Vercel CLI

Best for a quick one-off deploy without a Git remote.

1. Install and log in:
   ```bash
   npm i -g vercel
   vercel login
   ```

2. From the project root, run:
   ```bash
   vercel
   ```
   Answer the prompts (accept the detected **Vite** framework and the default
   build settings). This creates a **preview** deployment and prints its URL.

3. When you're happy, promote it to production:
   ```bash
   vercel --prod
   ```

---

## Routing note

This app has **no client-side router** — all screens (Home, Browse, Product, Cart,
etc.) are driven by React state at the single `/` route. So you do **not** need a
SPA rewrite/`vercel.json`.

If you later add a router (e.g. React Router with real URLs like `/browse`,
`/product/3`), add a `vercel.json` at the project root so deep links resolve to the
app instead of 404ing:

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

---

## Custom domain (optional)

1. In the Vercel dashboard → your project → **Settings → Domains**.
2. Add your domain and follow the DNS instructions (add the shown `A` / `CNAME`
   record at your registrar).
3. Vercel provisions HTTPS automatically once DNS propagates.

---

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| Build fails on Vercel but works locally | Ensure Node version matches — set **Settings → General → Node.js Version** to 18.x+. |
| Blank page after deploy | Confirm **Output Directory** is `dist` and **Framework Preset** is Vite. |
| Fonts not loading | The Google Fonts `<link>` in `index.html` needs outbound network access; it works on Vercel by default. |
| Old version served | Vercel caches builds per commit — trigger a fresh deploy by pushing a new commit or running `vercel --prod`. |
