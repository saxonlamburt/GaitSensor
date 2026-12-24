from pathlib import Path
from playwright.sync_api import sync_playwright
import os,zipfile
with zipfile.ZipFile('../GaitSense-1.4-preview.apk') as archive:
 Path('test.html').write_bytes(archive.read('assets/index.html'))
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROME_BIN'),args=['--disable-gpu','--disable-dev-shm-usage'])
 for w,h in [(390,844),(320,568),(360,720),(412,890)]:
  pg=b.new_page(viewport={'width':w,'height':h},is_mobile=True,has_touch=True)
  errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
  pg.goto(Path('test.html').resolve().as_uri())
  def run(s):return pg.evaluate(s)
  def click(s):pg.locator('#'+s).click(timeout=3000)
  def save(n):pg.screenshot(path=f'{n}-{w}.png')
  run("""()=>{window.t=10000;window.inject=(n=220,fixed=false)=>{for(let j=0;j<n;j++){
  t+=20;let a=t*.011;
  g(1,[.15*Math.sin(a),.4*Math.cos(a),9.81+1.9*Math.sin(a)],t*1e6);
  g(4,fixed?[0,Math.PI/2,0]:[.59*Math.sin(a),.4*Math.cos(a),.25*Math.sin(2*a)],(t+1)*1e6)
  }paint()};inject()}""")
  click('freeze')
  run('window.scrollTo(0,0)')
  save('scene')
  assert run('frozen.points.length>190&&view===0')
  click('view1');save('phone')
  click('enlarge');save('widephone')
  click('view0');save('wide')
  assert run('big&&frozen&&frame') is not None
  pg.mouse.move(w*.35,h*.4);pg.mouse.down();pg.mouse.move(w*.61,h*.51,steps=5);pg.mouse.up()
  assert run('cameras[0][0]!==defaults[0][0]')
  click('center');assert run('cameras[0][0]===defaults[0][0]')
  click('axis0');assert run('!visible[0]')
  click('axis0')
  click('view2');assert run('view===2&&center.hidden')
  click('view1');click('freeze')
  run('inject(70,true)')
  assert '90.0°' in run('interpret.textContent')
  click('freeze');run('inject()');assert '90.0°' in run('interpret.textContent')
  click('view0');click('enlarge');click('freeze')
  assert not run('big||frozen||document.body.scrollWidth>innerWidth')
  assert not errors,errors
  print('PASS',w)
  pg.close()
 b.close()
