# UK Legal Skills website

Run from this directory with Python 3.9+ and Node 22.13 or later. The build reads the repository three directories up. It generates static HTML with local fonts and icons, a Three.js balance and an illustrated Westminster skyline. The original documentation remains separate.

    npm ci
    npm run dev

Open http://localhost:4173/ and run `npm test` in another terminal with Chrome installed. Rebuild with `npm run build` after edits. The preview server reads the rebuilt files. Use `node poster.mjs` against the local server to regenerate the WebGL fallback after changing the model, then rebuild.

The registry supplies the 48 entries. Keep example prompts in examples.json keyed by command. The example findings are editorial illustrations from the two fictional IT agreements. The site does not execute AI requests.

The generated dist directory is disposable. Deploy only that directory. Canonical links and the sitemap use https://uklegalskills.dev by default. Set SITE_URL at build time for another host. Keep all project keys and local evaluation logs outside the site.

Scroll Craft engine and style sheet from nateherkai/scroll-craft under the included MIT licence. Font, icon and Three.js notices are copied at build time.

## Teaching material

The eight browsing groups in library.mjs are editorial. The category filter uses the original project registry. Each command must appear in exactly one group. The build compares the role files and weights against the three review skills. The routing examples in routes.mjs are fictional. Change them independently of the test corpus.

Run node inspect.mjs against the preview for desktop and phone screenshots of the four illustrated sections. npm test exercises the tabs, skill groups, diagram nodes, downloads and internal links, including the reduced-motion view.

The site build calls scripts/package_plugin.py to generate the three ZIPs and their SHA-256 checksums. Bump the package version before publishing a changed archive. Local plugin installations and uploaded copies need updating separately.
