"""各案をPC(1280)とiPhone14(WebKit)で撮り、写真ブロックの高さを測る。usage: python3 tools/shot.py"""
import pathlib, json
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent
CASES = [('isaac','s21'),('isaac','s23'),('mary','s9'),('mary','s14')]
JS = """id=>{const s=document.getElementById(id);const b=[...s.querySelectorAll('.phs,.xa,.xb,.xc,.xd,.xe')];
 const h=b.reduce((a,e)=>a+e.getBoundingClientRect().height,0);
 const imgs=[...s.querySelectorAll('img')].filter(i=>i.complete&&i.naturalWidth).map(i=>{const r=i.getBoundingClientRect();return r.width/r.height/(i.naturalWidth/i.naturalHeight)});
 return {h:Math.round(h),scene:Math.round(s.getBoundingClientRect().height),distort:Math.max(0,...imgs.map(x=>Math.abs(1-x)))}}"""
res = {}
with sync_playwright() as p:
    b = p.webkit.launch()
    for dev, ctx in [('pc', dict(viewport={'width':1280,'height':900})), ('sp', p.devices['iPhone 14'])]:
        c = b.new_context(**ctx); pg = c.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        for v in ['now','a','b','c','d','e']:
            for g, sid in CASES:
                pg.goto(f'file://{R}/read/{g}-{v}.html#{sid}'); pg.wait_for_timeout(300)
                el = pg.locator(f'#{sid}'); el.scroll_into_view_if_needed()
                pg.evaluate("Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode().catch(()=>0)}))"); pg.wait_for_timeout(500)
                res[f'{dev}-{v}-{g}-{sid}'] = pg.evaluate(JS, sid)
                el.screenshot(path=str(R/f'shots/{dev}-{v}-{g}-{sid}.png'))
        print(dev, 'errors:', errs)
    b.close()
(R/'shots/metrics.json').write_text(json.dumps(res, indent=1))
for k, v in res.items(): print(k, v)
