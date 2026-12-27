// Makes README.md and groups/*.md from data/all.json: node pages.mjs. No dependencies.
// Runs every morning after the plugins were looked at. Change the words here, not in the pages: they are written over.
// Names and texts of plugins are strangers' words, so everything that means something in Markdown or HTML is escaped.
import fs from 'node:fs'; import path from 'node:path';
const HERE = import.meta.dirname, SITE = 'https://roam-plugins.opendev.page';
const { updated, tiers, plugins } = JSON.parse(fs.readFileSync(path.join(HERE, 'data/all.json'), 'utf8'));

const MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], now = new Date(updated);
const day = (d) => { if (!d) return ''; const t = new Date(d); return t.getUTCDate() + ' ' + MONTH[t.getUTCMonth()].slice(0, 3) + (t.getUTCFullYear() === now.getUTCFullYear() ? '' : ' ' + t.getUTCFullYear()); };
const stamp = now.getUTCDate() + ' ' + MONTH[now.getUTCMonth()] + ' ' + now.getUTCFullYear() + ', ' + updated.slice(11, 16) + ' UTC';
const text = (s) => String(s ?? '').replace(/\s+/g, ' ').trim().replace(/[&<>|@\\`*_{}[\]#~!$]/g, (c) => ('&<>|@'.includes(c) ? '&#' + c.charCodeAt() + ';' : '\\' + c)).replace(/:\/\//g, ':&#47;&#47;').replace(/www\./gi, (w) => w.slice(0, 3) + '&#46;');
const link = (s, url) => '[' + text(s) + '](' + String(url).replace(/[()|<>\s\\]/g, (c) => '%' + c.charCodeAt().toString(16).padStart(2, '0')) + ')';
const n = (x) => x.toLocaleString('en'), many = (x, one) => n(x) + ' ' + one + (x === 1 ? '' : 's');
const slug = (g) => g.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const site = (p) => SITE + '/?p=' + encodeURIComponent(p.id) + '&utm_source=github';
const cadence = (d) => ({ 1: 'every day', 7: 'every week', 30: 'every month' })[d] || 'every ' + d + ' days';
const table = (head, rows) => '| ' + head.join(' | ') + ' |\n|' + head.map((h) => (h === 'Stars' || h === 'Plugins' ? ' ---: |' : ' --- |')).join('') + '\n' + rows.map((r) => '| ' + r.join(' | ') + ' |').join('\n') + '\n';
// Try it stands under the name: a column of its own is off the screen on a phone.
const name = (p) => '**' + link(p.name, p.url) + '**<br>by ' + text(p.by) + '<br>' + tryIt(p), stars = (p) => (p.stars ? n(p.stars) : '');
const tryIt = (p) => (p.try === 'ready' ? '**[Try&nbsp;it](' + site(p) + ')**' : p.try === 'maybe' ? '[Try&nbsp;it](' + site(p) + ') (untested)' : 'Can’t be tried here');
const read = (p) => (p.read ? '<br><sub>Code read by an AI on ' + day(p.read) + (p.changedSinceRead ? ', changed since' : '') + '</sub>' : '');
const byStars = (a, b) => (b.stars || 0) - (a.stars || 0) || (b.updated || '').localeCompare(a.updated || '') || a.id.localeCompare(b.id);
const oneEach = (list, max) => { const seen = new Set(), out = []; for (const p of list) { const k = p.repo || p.id; if (seen.has(k)) continue; seen.add(k); out.push(p); if (out.length === max) break; } return out; }; // a repository with 20 plugins takes one line

const ready = plugins.filter((p) => p.try === 'ready').sort(byStars), groups = [...new Set(plugins.map((p) => p.group))].sort((a, b) => a.localeCompare(b));
const of = (g) => plugins.filter((p) => p.group === g).sort((a, b) => (b.try === 'ready') - (a.try === 'ready') || byStars(a, b));
const NOTE = '<!-- Made by pages.mjs from data/all.json. Changes here are written over the next morning. -->\n';
const CARE = 'A plugin can read everything in your Roam. Being listed here does not mean that anybody has checked it.';

fs.writeFileSync(path.join(HERE, 'README.md'), NOTE + `# Roam plugins

Every plugin we know for Pi Roam, the app for working with the AI agent Pi. Look through them here, or [search and try them in your browser](${SITE}/?utm_source=github) without installing anything.

**${n(plugins.length)} plugins · ${ready.length} tested and ready to try · last updated ${stamp}**

## Ready to try

These open in your browser with a short tour, with AI and without an account.

${table(['Plugin', 'What it does', 'Stars'], ready.map((p) => [name(p), text(p.text), stars(p)]))}
## All plugins, by group

${table(['Group', 'Plugins', 'For example'], groups.map((g) => { const l = of(g); return ['**[' + text(g) + '](groups/' + slug(g) + '.md)**', n(l.length), oneEach(l, 3).map((p) => text(p.name)).join(', ')]; }))}
## Most stars

One plugin per repository. The stars belong to the whole repository.

${table(['Plugin', 'What it does', 'Stars'], oneEach([...plugins].filter((p) => p.stars).sort(byStars), 15).map((p) => [name(p), text(p.text), stars(p)]))}
## Newest

${table(['Plugin', 'What it does', 'First seen'], oneEach([...plugins].filter((p) => p.added).sort((a, b) => b.added.localeCompare(a.added)), 15).map((p) => [name(p), text(p.text), day(p.added)]))}
## How often we check

We look for new plugins every morning. How often we look again at one we know depends on how much happens there; a plugin that rests is checked less and less. The day of the last check is beside each plugin.

${table(['Checked', 'Which', 'Plugins'], tiers.map((t) => [t.name, text(t.who), n(plugins.filter((p) => p.every === t.days).length)]))}
An AI has read the code of ${plugins.filter((p) => p.read).length} of them before we listed them, and reads it again when it changes. The page of each group says which. That is no guarantee.

**${CARE}**

## The data

[\`data/all.json\`](data/all.json) has everything on these pages, and its history shows what changed each day. \`plugins.json\` and \`fixes.json\` are the parts people can change.

## Add, correct or remove one
<a name="correct-or-remove-one"></a>

Paste a GitHub link at [roam-plugins.opendev.page/add](${SITE}/add?utm_source=github), no account needed. Or see [CONTRIBUTING.md](CONTRIBUTING.md) for issues, pull requests and corrections.

## Where it comes from

Most of the list is [pi-roam-directory](https://github.com/exomoon0/pi-roam-directory) by exomoon0 (MIT); some plugins were first found there or in [followdeKlerk's directory](https://github.com/followdeKlerk/pi-roam-directory). The rest is from our own search and from people who sent a link. Stars, dates and licences are read from GitHub.

Not made by the Roam team. The list is under the [MIT licence](LICENSE); every plugin has its own.
`);

const dir = path.join(HERE, 'groups'); fs.mkdirSync(dir, { recursive: true });
const want = new Set(groups.map((g) => slug(g) + '.md')); for (const f of fs.readdirSync(dir)) if (f.endsWith('.md') && !want.has(f)) fs.rmSync(path.join(dir, f)); // a group that was renamed
for (const g of groups) { const l = of(g), able = l.filter((p) => p.try === 'ready').length;
  fs.writeFileSync(path.join(dir, slug(g) + '.md'), NOTE + `# ${text(g)}

[All groups](../README.md#all-plugins-by-group) · ${many(l.length, 'plugin')}${able ? ' · ' + able + ' ready to try' : ''} · last updated ${stamp}

"Try it" opens the plugin in your browser. Untested ones are installed first, which takes a minute or two and may not work. ${CARE}

${table(['Plugin', 'What it does', 'Stars', 'Changed', 'Checked'], l.map((p) => [name(p), text(p.text) + read(p), stars(p), day(p.updated), p.checked ? day(p.checked) + ',<br>' + cadence(p.every) : '']))}`); }
console.log('README.md and ' + groups.length + ' group pages, ' + plugins.length + ' plugins, ' + stamp);
