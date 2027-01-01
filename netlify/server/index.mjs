// Runs the existing Express app (server.js) on Netlify. It listens on
// process.env.PORT, which Netlify sets. Files in public/ are served directly
// by Netlify, so only page, sitemap, robots and API requests reach the app.
//
// Load it with createRequire, not `import`: an import gets inlined into this
// file when Netlify bundles it, which drops express and dotenv from the bundle
// and breaks the __dirname paths in server.js.
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

require('../../server.js');
