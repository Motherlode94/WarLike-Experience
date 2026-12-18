// Plays the built site in Chromium, served with its policy: start, walk forward, switch the view.
// Needs `npm run build`, `npm start` in another terminal and Playwright (`npm install --no-save playwright`).
import {chromium} from 'playwright';
const browser = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader']});
const page = await browser.newPage({viewport: {width: 1100, height: 650}});
const errors = [];
page.on('pageerror', error => errors.push(error.message));
page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
await page.goto(process.env.EXPERIENCE_URL || 'http://127.0.0.1:4173/');
await page.getByRole('button', {name: 'Jouer', exact: true}).click({timeout: 20000});
await page.waitForTimeout(2500);
const player = () => page.evaluate(async () => {
  const {state} = await import('./js/core/state.js');
  const actor = state.entities.find(entity => entity.experiencePlayer);
  return {playing: state.playing, x: actor.x, y: actor.y, view: actor.cameraRig.mode};
});
const before = await player();
await page.keyboard.down('z'); await page.waitForTimeout(1500); await page.keyboard.up('z');
const walked = await player();
await page.keyboard.press('v'); await page.waitForTimeout(400);
const switched = await player();
await browser.close();
const fail = message => { console.error('FAIL: ' + message); process.exit(1); };
if (errors.length) fail('page errors: ' + errors.slice(0, 3).join(' | '));
if (!before.playing) fail('the game did not start');
if (Math.hypot(walked.x - before.x, walked.y - before.y) < 20) fail('the traveller did not move');
if (before.view !== 'thirdPerson' || switched.view !== 'firstPerson') fail('V did not switch the view');
console.log('PASS: start, walk, first-person view — no page error under the policy');
