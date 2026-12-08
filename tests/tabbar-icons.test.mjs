import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../pages/index/components/tabbar.vue', import.meta.url), 'utf8');

test('four entry navigation uses the Figma icon for each selection state', () => {
	assert.match(source, /<image\s+:src="item.icon"/);
	assert.match(source, /chime-\$\{page\}\$\{active \? "-active" : ""\}\.svg/);
	assert.match(source, /repeat\(4,\s*1fr\)/);
	assert.doesNotMatch(source, /quick-trigger|cashier|booking/);
	for (const page of ['home', 'member', 'workbench', 'my']) {
		for (const suffix of ['', '-active']) {
			const path = new URL(`../static/icon/tabbar/chime-${page}${suffix}.svg`, import.meta.url);
			const svg = readFileSync(path, 'utf8');
			assert.match(svg, /<svg[^>]*viewBox="0 0 26 26"/);
			assert.match(svg, suffix ? /fill="#b272ff"/ : /fill="#dbdbdc"/);
		}
	}
});

test('navigation updates active state when the page is shown', () => {
	assert.match(source, /onShow\(/);
	assert.match(source, /path.value\s*=\s*router.path/);
	assert.match(source, /:aria-current=/);
	assert.match(source, /router.switchTab/);
});
