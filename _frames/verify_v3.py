import asyncio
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
        print('sprite box', await pg.locator('.ac-sprite').bounding_box())
        for k, ms in enumerate([0, 1200, 2000, 1000, 1700]):
            await pg.wait_for_timeout(ms)
            st = await pg.evaluate("[document.querySelector('.ac-sprite').style.backgroundImage, document.querySelector('.ac-sprite').style.backgroundPosition]")
            print(k, st)
            await pg.locator('.ac-stage').screenshot(path=f'v3_{k}.png')
        await pg.screenshot(path='shot_desktop.png')
        await pg.set_viewport_size({'width': 390, 'height': 844})
        await pg.evaluate("document.getElementById('about').scrollIntoView()")
        await pg.wait_for_timeout(300)
        await pg.screenshot(path='shot_mobile.png')
        print('errors', errs)
        await b.close()

asyncio.run(main())
