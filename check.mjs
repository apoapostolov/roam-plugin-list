// Checks plugins.json and fixes.json: node check.mjs. No dependencies. Also runs on every pull request.
import fs from 'node:fs';
export const CATS = [
  "Approvals, Secrets & Sign-in",
  "Automation & Scheduling",
  "Chat Editing, Branching & Quotes",
  "Cloud & Subscription Providers",
  "Context, Compaction & Memory",
  "Editors, Terminals & Dev Tools",
  "Fun & Games",
  "Git, PRs & Code Review",
  "Inbox, Boards & Notifications",
  "Inline Widgets, Visuals & Canvas",
  "Local Models, Routers & Model Pickers",
  "Messaging & Collaboration",
  "Multi-Agent, Swarms & Orchestration",
  "Notes, Learning & Onboarding",
  "Plans, Tasks, Skills & MCP",
  "Quotas, Limits & Cost",
  "Remote Access & Host Utilities",
  "Sandboxes & Machines",
  "Search, Web & Browsing",
  "Session Sidebar, Projects & Naming",
  "Telemetry, Speed & Host Monitors",
  "Themes & Appearance",
  "UI Layout, Input & Accessibility",
  "Voice, Dictation & Media"
];
const bad = [], say = (where, what) => bad.push(where + ': ' + what);
const text = (v, max) => typeof v === 'string' && v.trim() === v && v.length > 0 && v.length <= max && !/[\u0000-\u001f\u007f-\u009f\u200b\u202a-\u202e\u2066-\u2069]/.test(v);
const fields = (where, p, allowed) => {
  for (const k of Object.keys(p)) if (!allowed.includes(k)) say(where, 'unknown field "' + k + '"');
  for (const [k, max] of [['name', 60], ['text', 260], ['by', 50]]) if (k in p && !text(p[k], max)) say(where, k + ' must be plain text, at most ' + max + ' characters');
  if ('cat' in p && !CATS.includes(p.cat)) say(where, 'cat must be one of the groups in the README');
};
const read = (f) => { try { return JSON.parse(fs.readFileSync(new URL(f, import.meta.url), 'utf8')); } catch (e) { say(f, e.message); return null; } };

const list = read('plugins.json'), seen = new Set();
if (list && !Array.isArray(list)) say('plugins.json', 'must be a list');
for (const [i, p] of (Array.isArray(list) ? list : []).entries()) {
  const where = 'plugins.json, entry ' + (i + 1) + ' (' + (p?.id || 'no id') + ')'; if (!p || typeof p !== 'object') { say(where, 'must be an object'); continue; }
  for (const k of ['id', 'name', 'cat', 'text', 'by']) if (!p[k]) say(where, k + ' is missing');
  fields(where, p, ['id', 'name', 'cat', 'text', 'by', 'repo', 'path', 'url']);
  if (!/^[\w.@/-]{1,100}$/.test(p.id || '')) say(where, 'id must be the "name" in its plugin.json');
  if (p.repo ? !/^[\w.-]+\/[\w.-]+$/.test(p.repo) : !/^https:\/\/[^\s"'<>]+$/.test(p.url || '')) say(where, 'needs a repo ("owner/name") or, when it is not on GitHub, a url');
  if (p.path && (!/^[\w.@-]+(\/[\w.@-]+)*$/.test(p.path) || p.path.split('/').includes('..'))) say(where, 'path must be a folder in the repository, without / at the start or end');
  const place = p.repo ? (p.repo + '/' + (p.path || '')).toLowerCase() : p.url; if (seen.has(place)) say(where, 'is in the list twice'); seen.add(place);
}
const fixes = read('fixes.json');
if (fixes && (typeof fixes !== 'object' || Array.isArray(fixes))) say('fixes.json', 'must be an object');
else for (const [id, p] of Object.entries(fixes || {})) { const where = 'fixes.json, ' + id; if (!p || typeof p !== 'object') { say(where, 'must be an object'); continue; } fields(where, p, ['name', 'cat', 'text', 'by', 'hide']); if ('hide' in p && !text(p.hide, 200)) say(where, 'hide must be the reason, in words'); }

if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log(list.length + ' plugins, ' + Object.keys(fixes).length + ' fixes: all fine');
