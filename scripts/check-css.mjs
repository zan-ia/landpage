#!/usr/bin/env node
// Guarda pós-build (#88): o Lightning CSS colapsa o par prefixado/padrão de
// backdrop-filter mantendo a última declaração. Cada ocorrência prefixada no
// CSS emitido precisa ter a equivalente sem prefixo no mesmo arquivo, e deve
// existir pelo menos uma declaração sem prefixo no build.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const assetsDir = join(process.cwd(), 'build', '_app', 'immutable', 'assets');
if (!existsSync(assetsDir)) {
	console.error('❌ build/_app/immutable/assets não encontrado — rode `npm run build` antes.');
	process.exit(1);
}

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const cssFiles = readdirSync(assetsDir).filter((file) => file.endsWith('.css'));

let prefixed = 0;
let paired = 0;
const missing = [];

for (const file of cssFiles) {
	const css = readFileSync(join(assetsDir, file), 'utf8');
	for (const match of css.matchAll(/-webkit-backdrop-filter:([^;}]+)/g)) {
		prefixed += 1;
		const unprefixed = new RegExp(`(?<!-webkit-)backdrop-filter:${escapeRegExp(match[1])}`);
		if (unprefixed.test(css)) paired += 1;
		else missing.push(`${file}: -webkit-backdrop-filter:${match[1]}`);
	}
}

if (missing.length > 0 || prefixed === 0 || paired === 0) {
	console.error('❌ Contrato de prefixos de backdrop-filter quebrado no build:');
	for (const item of missing) console.error(`   - sem par padrão → ${item}`);
	if (prefixed === 0)
		console.error('   - nenhuma declaração -webkit-backdrop-filter (Safari < 18 sem blur)');
	if (paired === 0) console.error('   - nenhuma declaração backdrop-filter sem prefixo');
	process.exit(1);
}

console.log(`✅ backdrop-filter: ${paired}/${prefixed} par(es) prefixado + padrão no build.`);
