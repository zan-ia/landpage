#!/usr/bin/env node
// Compara todos os ligatures usados em src/ com o subset self-hosted (scripts/material-symbols-icons.txt).
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const walk = (dir) =>
	readdirSync(dir).flatMap((entry) => {
		const p = join(dir, entry);
		return statSync(p).isDirectory() ? walk(p) : p.endsWith('.svelte') ? [p] : [];
	});

const used = new Set();

// 1. Literais e ternários dentro de <span class="...material-symbols-outlined...">
const spanRe = /class="[^"]*material-symbols-outlined[^"]*"[^>]*>([\s\S]*?)<\/span>/g;
for (const file of walk(join(root, 'src'))) {
	const text = readFileSync(file, 'utf8');
	for (const match of text.matchAll(spanRe)) {
		const content = match[1].trim();
		if (/^[a-z0-9_]+$/.test(content)) {
			used.add(content);
			continue;
		}
		for (const name of content.matchAll(/'([a-z0-9_]+)'/g)) used.add(name[1]);
	}
}

// 2. Valores de JSON cujo campo contém "icon"
const walkJson = (value) => {
	if (Array.isArray(value)) return value.forEach(walkJson);
	if (value && typeof value === 'object') {
		for (const [key, val] of Object.entries(value)) {
			if (typeof val === 'string' && /icon/i.test(key)) used.add(val);
			else walkJson(val);
		}
	}
};
const dataDir = join(root, 'src/lib/data');
for (const file of readdirSync(dataDir).filter((f) => f.endsWith('.json'))) {
	walkJson(JSON.parse(readFileSync(join(dataDir, file), 'utf8')));
}

// 3. Defaults de componentes renderizados dinamicamente
for (const icon of [
	'bolt',
	'chat',
	'smart_toy',
	'arrow_forward',
	'keyboard_double_arrow_down',
	'check_circle',
]) {
	used.add(icon);
}

// 4. Lista do subset self-hosted (uma por linha)
const listPath = join(root, 'scripts', 'material-symbols-icons.txt');
if (!existsSync(listPath)) {
	console.error('❌ scripts/material-symbols-icons.txt não encontrado');
	process.exit(1);
}
const declared = new Set(
	readFileSync(listPath, 'utf8')
		.split(/\r?\n/)
		.map((s) => s.trim())
		.filter(Boolean),
);

// 5. Garante que o woff2 self-hosted existe (static/ é copiado para build/)
const fontPath = join(root, 'static', 'assets', 'fonts', 'material-symbols-outlined-subset.woff2');
if (!existsSync(fontPath) || statSync(fontPath).size === 0) {
	console.error('❌ static/assets/fonts/material-symbols-outlined-subset.woff2 ausente ou vazio');
	process.exit(1);
}

const missing = [...used].filter((icon) => !declared.has(icon)).sort();
const unused = [...declared].filter((icon) => !used.has(icon)).sort();

console.log(`Usados: ${used.size} | Declarados: ${declared.size}`);
if (missing.length) console.log('❌ Faltando no subset:', missing.join(', '));
if (unused.length) console.log('ℹ️  Declarados sem uso (ok se intencional):', unused.join(', '));
if (missing.length) process.exit(1);
console.log('✅ Todos os ícones usados estão no subset.');
