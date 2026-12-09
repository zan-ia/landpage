#!/usr/bin/env node
// Compara todos os ligatures usados em src/ com o subset de icon_names em src/app.html.
import { readFileSync, readdirSync, statSync } from 'node:fs';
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
for (const icon of ['bolt', 'chat', 'smart_toy', 'arrow_forward', 'keyboard_double_arrow_down', 'check_circle']) {
	used.add(icon);
}

// 4. Lista declarada no app.html (ou no HTML construído via APP_HTML=...)
const html = readFileSync(process.env.APP_HTML || join(root, 'src/app.html'), 'utf8');
const match = html.match(/icon_names=([^&"']+)/);
if (!match) {
	console.error('❌ icon_names não encontrado em src/app.html');
	process.exit(1);
}
const declared = new Set(match[1].split(',').map((s) => s.trim()).filter(Boolean));

const missing = [...used].filter((icon) => !declared.has(icon)).sort();
const unused = [...declared].filter((icon) => !used.has(icon)).sort();

console.log(`Usados: ${used.size} | Declarados: ${declared.size}`);
if (missing.length) console.log('❌ Faltando no icon_names:', missing.join(', '));
if (unused.length) console.log('ℹ️  Declarados sem uso (ok se intencional):', unused.join(', '));
if (missing.length) process.exit(1);
console.log('✅ Todos os ícones usados estão no subset.');
