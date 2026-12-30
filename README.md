# Soma website, BrainHive, and Brainy Worker

This repository contains the static Soma website (`index.html`), the BrainHive game (`brainhive.html` and `assets/`), and the optional Brainy AI backend (`worker/`). The game works offline without the Worker. Player progress is saved in each visitor's browser.

## Put it on GitHub

Create an **empty** GitHub repository, then run these commands from this folder in PowerShell. Replace `USERNAME` and `REPOSITORY` with your own values.

```powershell
git init -b main
git add .
git commit -m "Add Soma website and BrainHive"
git remote add origin https://github.com/USERNAME/REPOSITORY.git
git push -u origin main
```

To publish the static demo, open the repository's **Settings → Pages**. Select **Deploy from a branch**, then `main` and `/(root)`, and save. GitHub will show the site URL, usually `https://USERNAME.github.io/REPOSITORY/`. The `.nojekyll` file keeps the static assets unchanged. All site links use relative paths. [GitHub's Pages instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) describe these settings.

GitHub Pages serves only the website and game. It does not run the Worker.

## Enable the optional AI backend

1. In `worker/wrangler.jsonc`, change `ALLOW_ORIGIN` to the **origin** of your published site, such as `https://USERNAME.github.io` (no repository path or trailing slash). For a custom domain, use that domain's origin instead. The Worker name can also be changed there.
2. From the `worker` folder, run `npx wrangler login` and `npx wrangler deploy`. Save the Worker URL shown by Cloudflare.
3. Run `npx wrangler secret put GEMINI_KEY` and enter the provider key at the prompt. The default provider is Gemini. Never put the key in a tracked file or in `wrangler.jsonc`. Cloudflare documents [secrets](https://developers.cloudflare.com/workers/configuration/secrets/) and [Wrangler deployment](https://developers.cloudflare.com/workers/wrangler/commands/workers/).
4. On the published BrainHive page, open the grown-up settings, select **Soma backend (shared AI)**, paste the complete Worker URL into **Soma backend URL**, test it, and save. The game remains offline by default for every new browser.

For another OpenAI-compatible provider, set `PROVIDER`, `AI_BASE`, and `AI_MODEL` as plain Worker variables and add `AI_KEY` as a Cloudflare secret. The Worker source lists the supported values. Changes to variables in the Cloudflare dashboard may be overwritten by later Wrangler deployments, so keep non-secret variables in `wrangler.jsonc`.

`ALLOW_ORIGIN` is a browser CORS setting, not authentication. The Worker URL is publicly callable, and the optional KV rate counter in the source is approximate under concurrent load. Put effective rate and cost controls in place before enabling a paid provider for a wider audience. Never put a provider key in this repository. Cloudflare's [Workers best practices](https://developers.cloudflare.com/workers/best-practices/) explain how to keep secrets out of source.

## Preview and checks

Serve the site locally from this folder with `python -m http.server 3000`, then open `http://localhost:3000/`. The landing page links to the game. Check JavaScript syntax with:

```powershell
node --check assets/brainhive.js
node --check assets/site.js
node --check assets/coaching.js
node --check worker/brainy-worker.js
node --test worker/worker.test.mjs
```

The first Kampala Club Manager challenge uses the illustrated scouting scene in `assets/coaching.js`, `assets/coaching.css`, `assets/coaching-cast.webp` and `assets/coaching-ground.webp`. The speaking characters share one image sheet, and the comparison board uses shared rows for passing, goals and cost. Reasoning and feedback open in a keyboard-accessible dialog, so the child does not need a long page scroll to finish the decision. Stale status messages are cleared between steps, and the coaching controls use readable labels and touch-friendly targets. The existing scoring and signing costs are unchanged. The later challenges and the Market Day pack retain their current layouts.

For the coaching browser check, install Playwright for Python and Chromium, start the local server above, then run `python tests/coaching-flow.py`. Use `--browser /path/to/chromium` to select a browser and `--artifacts /path/to/screenshots` to save captures. The check covers player selection, dialogue, narration, dialog keyboard behaviour, touch-target sizes, score adjustments, signing both players, budget accounting, late feedback after leaving, and continuation into the existing story.

The current interface review and journey map are in [docs/current-user-journey.md](docs/current-user-journey.md).

## Before a wider launch

The game includes draft learning content: P5 content still needs curriculum review, and some P6/P7 activities are marked “Coming soon.” Review the child-facing privacy information and the Worker's lightweight content filter before inviting learners. AI activities can send typed answers to the selected service; the game removes common email and Uganda phone patterns but cannot guarantee removal of all personal details. Direct provider keys entered in the game are saved in that browser's local storage; use the Worker route for a shared key. Review [GitHub Pages usage limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) if this becomes a commercial service.
