// The policy written by the build: scripts come from the site, and a script written in the page is allowed by its hash only.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {contentSecurityPolicy, headersFile, inlineScriptHashes} from '../tools/policy.mjs';

const page = '<script type="importmap">{"imports":{}}</script><script>globalThis.flag=true;</script><script type="module" src="./experience/main.mjs"></script>';
const directive = (policy, name) => policy.match(new RegExp(`(?:^|; )${name} ([^;]+)`))?.[1] ?? null;

test('each script written in the page is allowed by its own hash, a script with src is not hashed', () => {
  const hashes = inlineScriptHashes(page);
  assert.equal(hashes.length, 2);
  assert.equal(hashes[1], `'sha256-${createHash('sha256').update('globalThis.flag=true;').digest('base64')}'`);
  for (const hash of hashes) assert.ok(directive(contentSecurityPolicy(page), 'script-src').includes(hash));
});

test('the policy never allows inline scripts, eval or another site', () => {
  const policy = contentSecurityPolicy(page);
  assert.equal(directive(policy, 'default-src'), "'self'");
  assert.doesNotMatch(directive(policy, 'script-src'), /'unsafe-inline'|'unsafe-eval'|https?:|\*/);
  assert.doesNotMatch(directive(policy, 'connect-src'), /https?:|\*/);
  assert.equal(directive(policy, 'object-src'), "'none'");
});

test('a page that changes gets a different policy', () => {
  assert.notEqual(contentSecurityPolicy(page), contentSecurityPolicy(page.replace('flag=true', 'flag=false')));
});

test('the build writes the headers file and the local server sends the same policy', () => {
  assert.match(headersFile(page), /^\/\*\n  Content-Security-Policy: default-src 'self'/m);
  assert.match(readFileSync('tools/build.mjs', 'utf8'), /'_headers'\),headersFile\(page\)/);
  assert.match(readFileSync('tools/serve.mjs', 'utf8'), /setHeader\('Content-Security-Policy',policy\)/);
});

test('the Engine revision is pinned and the version is declared', () => {
  assert.match(readFileSync('tools/build.mjs', 'utf8'), /const pin='[0-9a-f]{40}'/);
  assert.match(JSON.parse(readFileSync('package.json', 'utf8')).version, /^\d+\.\d+\.\d+$/);
});
