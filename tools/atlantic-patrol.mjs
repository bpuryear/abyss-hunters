// After npm run build: OUT=/tmp/fleet-play CHROME=/usr/bin/chromium node tools/atlantic-patrol.mjs
import {chromium} from 'playwright-core'
import {mkdir, readFile} from 'node:fs/promises'
import {join} from 'node:path'
import assert from 'node:assert/strict'

const out = process.env.OUT || 'results/atlantic-patrol'
const build = await readFile(new URL('../dist/Abyss.html', import.meta.url))
const scenarios = [
  ['1', [['Victor III', 'Petrel'], ['Boris Chilikin', 'Kelda'], ['Fort Grange', 'Transit']]],
  ['53', [['Oberon', 'Transit']]]
]
await mkdir(out, {recursive:true})
const browser = await chromium.launch({
  executablePath:process.env.CHROME || '/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader', '--use-angle=swiftshader']
})
const errors = []
try {
  for (const [id, views] of scenarios) {
    const page = await browser.newPage({viewport:{width:1440,height:900}, offline:true})
    page.on('pageerror', error => errors.push(error.message))
    page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()) })
    const label = text => page.getByText(text, {exact:true})
    // Serve the single offline file from memory, without relying on file URL permissions.
    const url = 'http://localhost/Abyss.html'
    await page.route('**/*', route => route.request().url() === url
      ? route.fulfill({body:build, contentType:'text/html'}) : route.abort())
    await page.goto(url)
    await label('Scenario setup').click()
    await label('Coastal drill').last().click()
    const input = page.getByLabel('Scenario ID', {exact:true})
    await input.fill(id)
    await input.press('Tab')
    await label('Begin battle').click()
    await page.keyboard.press('Space')
    await page.locator('#hintText').filter({hasText:/paused/i}).waitFor()
    assert.equal(await page.locator('#weather').innerText(), 'Calm')
    for (const [type, name] of views) {
      await label(type).click()
      await page.mouse.move(2, 2)
      const hud = page.locator('#watch').filter({hasText:new RegExp('Observing AI · '+name, 'i')})
      await hud.waitFor()
      // Allow the exterior to paint after the roster changes, with simulation paused.
      await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))))
      const path = join(out, type.toLowerCase().replaceAll(' ', '-')+'.png')
      await page.screenshot({path})
      console.log(path, await hud.innerText())
    }
    await page.close()
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
