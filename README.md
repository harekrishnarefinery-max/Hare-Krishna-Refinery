# Hare Krishna Refinery

Complete website export of the published Hare Krishna Refinery site (version 13, source commit `be1ca3f`).

## Included

- All 19 HTML pages, styling, scripts, images and videos in `dist/client/`.
- The original enquiries and inbox Worker in `dist/server/index.js`.
- An optional standalone Cloudflare Worker entry point and configuration, with password-protected inbox APIs.
- Vercel static hosting configuration.

The About Us page records that Hare Krishna Refinery was established in 2010, and that Deepak Dubey has 20 years of industry experience. The website design and visible page content are unchanged. Public pages have canonical URLs, search metadata, social sharing metadata and Organization structured data; robots.txt and a sitemap are included.

## Upload to a new GitHub repository

1. Create a repository in the GitHub account that should own this website. Use a private repository unless source-code publication is intentional.
2. Extract the ZIP. Upload the extracted files and folders, not the ZIP itself, into the root of that repository. Preserve the directory structure.
3. Commit the files to your default branch.

Alternatively, from the extracted folder:

```sh
git init -b main
git add .
git commit -m "Import Hare Krishna Refinery website"
git remote add origin https://github.com/YOUR-ACCOUNT/YOUR-REPOSITORY.git
git push -u origin main
```

If the destination already contains work, use an ordinary clone/branch/merge workflow rather than replacing its history or force-pushing.

## Deploy the public website on Vercel

Import the new GitHub repository in Vercel. Select the **Other** framework preset, keep the repository root as the project root, leave the build and install commands empty, and use `dist/client` as the output directory (also specified in `vercel.json`). No frontend build is necessary.

This serves the pages, images, videos and browser-side tools, but **does not run the Cloudflare enquiry form or admin inbox backend**. For live enquiry submissions and document attachments, use the full-stack deployment below or commission a Vercel-native backend.

## Full-stack deployment with enquiries and inbox (Cloudflare Workers)

The original backend requires a private Cloudflare R2 bucket. The supplied standalone wrapper replaces the ChatGPT Sites-specific authentication with HTTP Basic authentication on the inbox page and private API endpoints. Public enquiry submission remains available.

1. Use your own Cloudflare account. Enable R2 and create a private bucket named `hare-krishna-refinery-enquiries`, or set your bucket name in `wrangler.toml`.
2. Install or use the current Wrangler CLI. Sign in to your Cloudflare account.
3. From the repository root, set an inbox password of at least 24 characters (generate a unique, random password; never commit it):
   ```sh
   npx wrangler secret put INBOX_PASSWORD
   ```
   The default inbox username is `info@harekrishnarefinery.com`. Change `INBOX_EMAIL` in `wrangler.toml` if necessary.
4. Deploy:
   ```sh
   npx wrangler deploy
   ```
5. Open `/inbox.html` on the Worker HTTPS URL to access the enquiry inbox. Use the configured inbox email and password. Submit a test consultation and verify it appears in the inbox, including any permitted attachment, before sharing the site with visitors.

For production, configure the domain, spam/rate-limit rules and operational access appropriately. Do not use the unwrapped original Worker as a standalone public server: its authenticated-user header is intended only for the original ChatGPT Sites host.

## Data and credentials

No passwords, tokens, old Git repository metadata, ChatGPT Sites project identity, deployed runtime storage, prior enquiry records or attachment data are packaged. The new deployment starts with its own storage. Existing records must be migrated separately if required.

The original live ChatGPT Site is not modified by this export. The new GitHub repository and new hosting deployment are independent.
