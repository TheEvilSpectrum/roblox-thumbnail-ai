# Roblox thumbnail AI
Prototype BYOK, sans nom commercial. Interface statique et Cloudflare Pages Functions. Aucun serveur Node permanent requis.

## Déploiement gratuit
Cloudflare dashboard > Workers & Pages > Create application > Pages > Connect to Git. Choisir ce dépôt et main. Framework None, commande de build vide (ou exit 0), dossier de sortie public, racine du dépôt. Déployer sur le forfait gratuit. Aucun secret serveur requis pour cette V0.1. Les utilisateurs fournissent leur propre clé en session; les API peuvent facturer. Ne jamais committer de clé. Respecter les conditions d'âge des fournisseurs.

## Tests
Node 20+ : npm test. Les appels réels des fournisseurs et le déploiement doivent être testés avant ouverture publique. Le serveur ne journalise pas volontairement les clés, mais les transmet au fournisseur; les administrateurs du déploiement restent une partie de confiance. Ajouter des limites de requêtes et protections anti-abus avant lancement public.

## Bibliothèque
references.json est initialement vide. Entrées: style, firstSeen (date de première observation, pas date de création), quality (0-1), performance (0-1), approved, usageAllowed, notes, imageUrl (optionnel, CDN Roblox autorisé). Seules les références approuvées et autorisées de moins de 90 jours sont utilisées. Pour l'instant seuls les descripteurs textuels sont transmis à l'IA. Les images du jeu utilisateur sont envoyées aux fournisseurs. La collecte automatique, la classification, l'historique persistant, les statistiques longitudinales et l'envoi d'images de style restent à développer. Aucun chiffre inventé. Les sorties OpenAI paysage sont recadrées en 16:9; export 1920x1080 ou 512x512 par canvas, non résolution native garantie.

## Free online generation (Cloudflare Pages)
In Cloudflare Dashboard > Workers & Pages > roblox-thumbnail-ai > Settings > Bindings, add a Workers AI binding named `AI`, then redeploy. Keep the Workers Free plan to enforce Cloudflare's shared daily free allocation; paid plans may charge for excess usage. FLUX Schnell is text-to-image only. The site does not yet enforce a separate per-user or per-site daily cap. Do not enable public paid usage without a server-side abuse control and budget. The separate Worker config also includes the AI binding.

## Free mode setup (Pages)
Create D1 database thumbnail-quota, execute quota-schema.sql, bind as DB, add Workers AI binding AI and a random secret QUOTA_SECRET. Free generation fails closed without all three. Keep Workers Free plan. Daily UTC attempt caps: 3 per network IP, 50 global, reduced to 1 per IP at 40 global attempts. IPs are HMAC hashed per day; shared networks share a quota. Failed reservations count to bound upstream spending. These are conservative attempt caps, not an exact neuron meter. Mistral uses a personal key and image-generation conversations, not the free quota.

## Temporary unlimited test mode
`UNLIMITED_TEST_MODE` in `functions/api/quota.js` disables the application daily caps and skips D1 reservations. Workers AI binding `AI` is still required. Cloudflare account quotas and billing still apply. Keep the account on the free plan, and restore the flag to false before opening the site to public traffic. No usage reservations are recorded during test mode.
