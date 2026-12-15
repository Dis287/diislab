from playwright.sync_api import sync_playwright
from pathlib import Path
import shutil
Path("proofs").mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which("google-chrome") or shutil.which("chromium"),args=['--enable-unsafe-swiftshader'])
 for w,h in [(390,844),(1280,760)]:
  p=b.new_page(viewport=dict(width=w,height=h),reduced_motion="reduce")
  p.on('pageerror',lambda e:print(e))
  p.goto("http://localhost:3000/")
  p.wait_for_function("document.querySelector('#view').dataset.id==='apex'",timeout=60000)
  p.screenshot(path=f"proofs/entry{w}.jpg")
  for slug in ['apex','pulse','ember']:
   p.evaluate('slug=>location.hash="project/"+slug',slug)
   for t in [0,.48,.8,1,.22]:
    p.evaluate('t=>scrollTo(0,t*(document.documentElement.scrollHeight-innerHeight))',t)
    p.wait_for_function("""([slug,t])=>{let v=document.querySelector('video');return v.src.endsWith(slug+'.mp4')&&!v.seeking&&v.readyState>=2&&Math.abs(v.currentTime-t*(v.duration-1/24))<.035}""",arg=[slug,t],timeout=60000)
    if t==.48:p.screenshot(path=f'proofs/{slug}film{w}.jpg')
   if slug=='apex':
    p.click('#inspect')
    p.evaluate('scrollTo(0,(document.documentElement.scrollHeight-innerHeight)/2)')
    p.wait_for_function("document.querySelector('#view').dataset.id==='apex' && document.querySelector('video').hidden",timeout=60000)
    p.screenshot(path=f'proofs/wheel{w}.jpg')
    p.click('#inspect')
   print(w,slug,flush=True)
  p.close()
