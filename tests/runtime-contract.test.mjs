import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
test('uses the real Engine runtime, not the editor',()=>{const source=readFileSync('experience/main.mjs','utf8');assert.match(source,/runtime\/bootstrap/);assert.match(source,/startPlayer\(data\)/);assert.doesNotMatch(source,/editor\.js/);});
