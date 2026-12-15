import base64,shutil
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops
from io import BytesIO
from pathlib import Path
out=Path('proofs')
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('google-chrome'),args=['--enable-unsafe-swiftshader'])
    for width,height in [(390,844),(1100,690)]:
        page=browser.new_page(viewport={'width':width,'height':height},reduced_motion='reduce',has_touch=width<500)
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.on('console',lambda m: print(m.type,m.text[:300]) if m.type=='error' else None)
        page.goto('http://localhost:3000/')
        page.on('requestfailed',lambda req: print('failed', req.url, req.failure,flush=True))
        for slug in ['apex','pulse','ember','bitter','stride','calibre','noir','suomi']:
            page.evaluate("slug=>location.hash='project/'+slug",slug)
            page.wait_for_function("s=>document.body.dataset.mode==='project' && document.querySelector('#view').dataset.id===s",arg=slug,timeout=90000)
            frames=[]
            for t in (0,4200,6600,10000,0):
                page.evaluate('t=>scrollTo(0,t/10000*(document.documentElement.scrollHeight-innerHeight))',t)
                page.wait_for_function("t=>Math.abs(Number(document.querySelector('#view').dataset.frame)-t)<8",arg=t,timeout=30000)
                im=Image.open(BytesIO(page.screenshot())).convert('RGB')
                im.thumbnail((550,480))
                frames.append(im)
            assert ImageChops.difference(frames[0],frames[2]).getbbox(),slug
            sheet=Image.new('RGB',(frames[0].width*4,frames[0].height))
            for i,frame in enumerate(frames[:4]):
                sheet.paste(frame,(i*frame.width,0))
            sheet.save(out/f'{slug}-{width}.jpg',quality=90)
            sheet.thumbnail((660,190))
            buf=BytesIO()
            sheet.save(buf,format='JPEG',quality=63)
            print('PROOF_'+slug+'_'+str(width)+' '+base64.b64encode(buf.getvalue()).decode(),flush=True)
            print('rendered',slug,width,flush=True)
        for route in ['work','studio','contact','home']:
            page.evaluate("r=>location.hash=r",route)
            page.wait_for_function('r=>document.body.dataset.mode===r',arg=route)
            if route=='contact':
                assert page.is_visible('form')
            assert page.evaluate('document.body.scrollWidth<=innerWidth')
        assert not errors,errors
        page.close()
