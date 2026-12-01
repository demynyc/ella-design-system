# The editing dashboard

Jessica edits the site at **`/admin/`** (for example
`https://demynyc.github.io/ella-design-system/admin/`, or
`https://ellabienestar.com/admin/` once the domain is connected). She logs in with
GitHub, changes words, photos, sections, colors and fonts in forms, and clicks
**Save**. No code, no AI.

## How it works

1. **Save in the dashboard.** It commits the changed file under `content/` (or a
   photo under `ui_kits/website/assets/uploads/`) straight to `main`.
2. **GitHub Action rebuilds.** `.github/workflows/build.yml` runs `npm run build`
   and commits the rebuilt `docs/`.
3. **GitHub Pages publishes.** It serves the new `docs/`. Expect 2 to 4 minutes from
   Save to live.

Where things live:

| What | Where |
|------|-------|
| Words, lists, sections, settings | `content/**/*.json` (both languages side by side: `{ "en": {...}, "es": {...} }`) |
| Dashboard forms | `admin/schema/*.mjs`, assembled by `scripts/admin.mjs` into `docs/admin/config.yml` |
| Dashboard defaults (repo, branch, media folder) | `admin/base.json` |
| Colors and fonts → CSS | `scripts/theme.mjs` (only values that differ from the original design are written) |
| Content → site | `scripts/content.mjs` bundles `content/` into `window.ELLA_CONTENT`; components read it with `ellaContent(...)` and render markup with `<Rich>` (`ui_kits/website/components/content.jsx`) |
| Homepage sections | `content/pages/home.json`, rendered by `ui_kits/website/components/Blocks.jsx` |

Text fields accept a tiny markup: `*italic*`, `**bold**`, `[link](https://…)`.

## One-time setup (owner of the repo)

These need admin rights on `demynyc/ella-design-system`.

1. **Merge the dashboard branch** into `main`.
   - Pushing a workflow file needs the `workflow` permission on your GitHub login. In the terminal: `gh auth refresh -s workflow`.
2. **Let the build commit.**
   - Go to Settings → Actions → General and allow actions.
   - The workflow already asks for `contents: write` itself.
   - After the first dashboard save, open the **Actions** tab and check that "Build site" and then "pages build and deployment" both ran.
   - If the site didn't update, switch to the fallback: Settings → Pages → Source: **GitHub Actions**. Tell the developer, because the workflow then needs a deploy step instead of a commit.
3. **Add Jessica as a collaborator.**
   - She creates a free GitHub account.
   - Go to Settings → Collaborators → Add people → her username → role **Write**.
   - She accepts the email invite.
4. **Turn on "Sign in with GitHub" (about 15 minutes).**
   - Without this she can still log in by pasting a personal access token. That works, but it is fiddly for a non-technical person.
   1. Create a free Cloudflare account. Deploy https://github.com/sveltia/sveltia-cms-auth with its "Deploy to Cloudflare Workers" button and note the worker URL (`https://sveltia-cms-auth.<you>.workers.dev`).
   2. On GitHub, go to Settings → Developer settings → OAuth Apps → New OAuth App.
      - Homepage URL: the site.
      - Callback URL: `<worker URL>/callback`.
      - Copy the Client ID and generate a Client Secret.
   3. In Cloudflare, open the worker's Settings → Variables and add:
      - `GITHUB_CLIENT_ID`
      - `GITHUB_CLIENT_SECRET` (as a secret)
      - `ALLOWED_DOMAINS` = `demynyc.github.io, ellabienestar.com`
   4. In `admin/base.json`, add `"base_url": "<worker URL>"` inside `backend`, commit and push.

## Checks for developers

- `npm run build` fails if:
  - a content file is invalid JSON
  - a component asks for content that doesn't exist
  - a theme color isn't a `#rrggbb` hex
  - a text value starts or ends with spaces (the dashboard strips those on save, so spacing belongs in code)
- To change a form, edit `admin/schema/*.mjs`. Then build and open `docs/admin/` locally:
  - The dashboard's "Work with Local Repository" button (Chrome) edits your local files without GitHub.
  - Sveltia prints config warnings in the browser console.
