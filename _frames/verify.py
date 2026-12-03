import asyncio, sys
from playwright.async_api import async_playwright

ROOT = '/Users/zuyifan/ComateProjects/Default Project/Yifan.Zu_Website/index.html'
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, args=['--allow-file-access-from-files'])
        pg = await b.new_page(viewport={'width': 1440, 'height': 900})
        errs = []
        pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://' + ROOT)
        await pg.evaluate("document.getElementById('about').scrollIntoView()")
        await pg.wait_for_function("document.getElementById('aboutFigure').classList.contains('is-ready')", timeout=10000)
        await pg.wait_for_timeout(400)
        await pg.screenshot(path='shot_desktop.png')
        box = await pg.locator('.ac-sprite').bounding_box()
        print('sprite box', box)

        async def click(fx, fy, name, waits):
            await pg.mouse.click(box['x'] + box['width'] * fx, box['y'] + box['height'] * fy)
            for k, ms in enumerate(waits):
                await pg.wait_for_timeout(ms)
                clip = await pg.evaluate("document.querySelector('.ac-overlay').dataset.clip")
                pos = await pg.evaluate("document.querySelector('.ac-overlay').style.backgroundPosition")
                print(name, k, clip, pos)
                await pg.locator('.ac-stage').screenshot(path=f'shot_{name}_{k}.png')
            await pg.wait_for_function("!document.getElementById('aboutFigure').classList.contains('is-playing')", timeout=15000)

        await click(.55, .35, 'eyes', [450])
        await click(.58, .45, 'mouth', [1400])
        await click(.50, .75, 'body', [900, 1300, 1700])
        # hover hint
        await pg.mouse.move(box['x'] + box['width'] * .55, box['y'] + box['height'] * .35)
        await pg.wait_for_timeout(300)
        print('hint', await pg.evaluate("document.querySelector('.ac-hint').textContent"))
        # zh switch
        await pg.locator('.nav [data-i18n=nav-lang]').first.click()
        print('tip zh', await pg.evaluate("document.querySelector('.ac-tip').textContent"))
        await pg.set_viewport_size({'width': 390, 'height': 844})
        await pg.evaluate("document.getElementById('about').scrollIntoView()")
        await pg.wait_for_timeout(300)
        await pg.screenshot(path='shot_mobile.png')
        print('errors', errs)
        await b.close()

asyncio.run(main())
