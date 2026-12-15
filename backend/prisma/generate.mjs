// Client generation uses bundled WASM and needs no native migration engine.
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

execFileSync(process.execPath, ['node_modules/prisma/build/index.js', 'generate'], {
	stdio: 'inherit',
	env: {
		...process.env,
		PRISMA_SCHEMA_ENGINE_BINARY: resolve('node_modules/prisma/build/schema_engine_bg.wasm'),
	},
});
