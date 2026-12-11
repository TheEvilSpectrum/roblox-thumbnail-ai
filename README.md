# Roblox Thumbnail AI

Cloudflare Pages application. Deploy from the repository root with `npx wrangler pages deploy public --project-name roblox-thumbnail-ai --branch main`. Wrangler compiles the root `functions/` directory alongside static assets. Do not deploy from inside public. No advanced-mode _worker.js is needed.

Configure the production Workers AI binding `AI` in the Pages dashboard. Temporary unlimited test mode skips the application quota; Cloudflare quotas still apply. Keep the free plan. Before public launch set UNLIMITED_TEST_MODE=false in functions/api/quota.js, create a D1 database using quota-schema.sql, bind it as DB and set QUOTA_SECRET as a secret. Do not publish API keys.

Separate Workers configuration is in wrangler.worker.jsonc, only for explicit Workers deployments. Pages uses dashboard bindings. Personal API providers are independent of free mode. Run npm test before deployment.

FLUX.2 Klein 4B and 9B are selectable. 9B may consume more Workers AI allocation. Both automatically send only approved, authorized reference images from references.json when available, with up to four total inputs. The library starts empty; publicly visible preview thumbnails are not automatically authorized for external inference. User-owned style references can be uploaded. Visual improvement must be tested with actual generation.
