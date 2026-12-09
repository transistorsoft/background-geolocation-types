#!/usr/bin/env bash
# The ES module build, dist/esm/, beside tsc's CommonJS build in dist/. Run by `pnpm run build`.
#
# package.json's "import" condition points here, so bundlers that prefer ES modules (Angular,
# Vite, webpack, Metro with package exports) take this file; everything else keeps dist/index.js.
# Angular warned "is not ESM ... optimization bailouts" on every build while only CommonJS shipped.
#
# The package's only runtime values are the enum objects, so the bundle is one self-contained
# file. With no relative imports in it, there is nothing for Node's ESM loader or webpack to
# demand a file extension on.
set -euo pipefail
cd "$(dirname "$0")/.."

# --minify-whitespace also drops the JSDoc, as removeComments does for the CommonJS build.
node_modules/.bin/esbuild src/index.ts --bundle --format=esm --platform=neutral --target=es2018 \
  --minify-whitespace --log-level=warning --outfile=dist/esm/index.js

# .js under {"type":"module"} rather than .mjs: Metro resolves .mjs only as an "additional" extension.
echo '{"type":"module"}' > dist/esm/package.json

# The declarations are tsc's, in dist/. This re-export gives TypeScript an ESM-format entry for the
# ESM file, so node16/nodenext resolution sees an ES module there, not a CommonJS one.
echo "export * from '../index.js';" > dist/esm/index.d.ts
