# Carbon Neutrality demo

On Vercel select the frontend-demo branch, repository root, Vite, npm run build and dist.
No variables are required. For a local preview run npm ci, npm run build and npm run preview.
This build uses local charts, illustrative city samples and simulated readings. The six-month scenario
ramps from annual footprint divided by 12 to the selected reduction. Trip estimates are separate
to avoid double counting. Theme, target and lifestyle inputs persist in this browser. Trips reset on reload.

Optional Firebase sign-in uses all six VITE_FIREBASE_* fields from .env.example (measurement ID optional).
Enable email/password and authorize the deployment domain in Firebase before enabling it.
With incomplete configuration the demo is public. Never add database credentials or private keys.
Full-stack deployment instructions in README.md apply to the original branch.
