// Builds an object, saves the world, reloads the page and checks the object and the traveller's place come back.
// Needs `npm run build`, `npm start` in another terminal and Playwright (`npm install --no-save playwright`).
import {chromium} from 'playwright';
const url = process.env.EXPERIENCE_URL || 'http://127.0.0.1:4173/';
const browser = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader']});
const page = await browser.newPage({viewport: {width: 1100, height: 650}});
const errors = [];
page.on('pageerror', error => errors.push(error.message));
page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
page.on('dialog', dialog => dialog.accept());
const fail = async message => { console.error('FAIL: ' + message); await browser.close(); process.exit(1); };
const world = () => page.evaluate(async () => {
  const {state} = await import('./js/core/state.js');
  const actor = state.entities.find(entity => entity.experiencePlayer);
  return {playing: state.playing, x: Math.round(actor.x), y: Math.round(actor.y), built: state.entities.filter(entity => entity.experienceBuild).map(entity => entity.experienceBuild)};
});
const start = async () => { await page.getByRole('button', {name: 'Jouer', exact: true}).click({timeout: 20000}); await page.waitForTimeout(2500); };
const wheel = async label => { await page.keyboard.press('b'); await page.waitForTimeout(300); await page.locator('#experience-hud .xp-wheel button', {hasText: label}).click(); await page.waitForTimeout(400); };

await page.goto(url); await start();
await page.keyboard.down('z'); await page.waitForTimeout(1500); await page.keyboard.up('z');
await wheel('Construire');
const inventory = page.locator('section[aria-label="Inventaire de construction"]');
const buildButtons = await inventory.locator('button').allTextContents();
await inventory.locator('button').first().click(); await page.waitForTimeout(600);
const afterBuild = await world();
if (!afterBuild.built.length) await fail('nothing was built (buttons seen: ' + buildButtons.join(' | ') + ')');
await wheel('Sauvegarder');
await page.getByRole('button', {name: 'Sauvegarder ce monde'}).click(); await page.waitForTimeout(500);
const stored = await page.evaluate(() => Object.keys(localStorage).filter(key => /world|monde/i.test(key)));
if (!stored.length) await fail('nothing was written to the browser storage');

await page.reload(); await page.waitForTimeout(3000);
const resume = page.getByRole('button', {name: /Continuer la sauvegarde/});
if (await resume.isEnabled().catch(() => false)) { await resume.click(); await page.waitForTimeout(2500); } else await start();
const afterReload = await world();
await browser.close();
if (errors.length) { console.error('FAIL: page errors: ' + errors.slice(0, 3).join(' | ')); process.exit(1); }
if (afterReload.built.join() !== afterBuild.built.join()) { console.error('FAIL: built objects not restored: ' + JSON.stringify(afterReload)); process.exit(1); }
if (Math.hypot(afterReload.x - afterBuild.x, afterReload.y - afterBuild.y) > 30) { console.error('FAIL: the traveller did not come back where the world was saved: ' + JSON.stringify({afterBuild, afterReload})); process.exit(1); }
console.log('PASS: built ' + afterBuild.built.join(', ') + ', saved (' + stored.join(', ') + '), reloaded: object and position restored');
