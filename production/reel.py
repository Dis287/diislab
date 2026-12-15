"""Capture exact scroll positions with the live renderer. Run with npm run preview."""
import base64,subprocess,shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
folder=Path('proofs/reel')
folder.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'),args=['--enable-unsafe-swiftshader'])
 page=browser.new_page(viewport={'width':960,'height':540},reduced_motion='reduce')
 page.add_init_script("""const original=HTMLCanvasElement.prototype.getContext;
 HTMLCanvasElement.prototype.getContext=function(kind,params){return original.call(this,kind,kind==='webgl2'?{...params,preserveDrawingBuffer:true}:params)}
 """)
 page.goto('http://localhost:3000/#project/apex')
 page.add_style_tag(content='header,footer,#readout,#about,#focus,#status{display:none!important}#shade{opacity:.55}')
 index=0
 for slug,start,end in [('apex',0,.22),('apex',.34,.68),('pulse',.33,.65),('ember',.36,.94),('bitter',.22,.76),('stride',.52,.93),('calibre',.19,.59),('noir',.39,.96),('suomi',0,1)]:
  page.evaluate('s=>location.hash="project/"+s',slug)
  page.wait_for_function('s=>document.querySelector("#view").dataset.id===s',arg=slug,timeout=90000)
  for i in range(30):
   target=round(10000*(start+(end-start)*i/29))
   page.evaluate('p=>scrollTo(0,p/10000*(document.documentElement.scrollHeight-innerHeight))',target)
   page.wait_for_function('p=>Math.abs(Number(document.querySelector("#view").dataset.frame)-p)<8',arg=target)
   page.screenshot(path=folder/f'{index:04}.jpg',quality=94)
   index+=1
  print(slug,index,flush=True)
 browser.close()
subprocess.run(['ffmpeg','-loglevel','error','-y','-framerate','24','-i',str(folder/'%04d.jpg'),'-c:v','libx264','-crf','17','-threads','2','-pix_fmt','yuv420p','-movflags','+faststart','dist/diislab-motion.mp4'],check=True)
