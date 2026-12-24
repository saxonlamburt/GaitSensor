from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,zipfile,os
import json
def check(p,viewport):
 errors=[]
 pg=p.new_page(viewport={'width':viewport[0],'height':viewport[1]},is_mobile=True,has_touch=True)
 pg.on('pageerror',lambda e:errors.append(str(e)))
 pg.goto(Path('test.html').resolve().as_uri())
 pg.evaluate("""()=>{window.t=10000;window.send=(k,walking=true)=>{for(let j=0;j<k;j++){
  t+=20;
  let a=t*2*Math.PI/520;
  g(1,[.15*Math.sin(a),.4*Math.cos(a),9.81+(walking?1.9*Math.sin(a):0)],t*1e6);
  g(4,walking?[.41*Math.sin(a),.31*Math.cos(a),.15*Math.cos(a*2)]:[0,0,0],(t+1)*1e6)
 };paint()};send(455)}""")
 print(viewport,errors,pg.evaluate('[document.body.scrollWidth,document.body.scrollHeight,steps.innerText,rate.innerText]'))
 def shot(n):pg.screenshot(path=f'{n}-{viewport[0]}.png')
 def click(x):pg.locator('#'+x).click(timeout=2500)
 def run(s):return pg.evaluate(s)
 def send():run('send(1)')
 shot("home")
 for tab in [1,2]:
  click('tab'+str(tab));shot('tab'+str(tab))
  assert run('document.body.scrollWidth==window.innerWidth')
 if viewport[0]!=390:
  assert not errors,errors
  pg.close();return
 click('tab1')
 for i in range(7):
  run('selectLesson('+str(i)+')')
  assert run('demoPlaying && page===1')
  pg.wait_for_timeout(180)
  assert run('phase>0')
  click('motionToggle')
  phase=run('phase')
  pg.wait_for_timeout(60)
  assert run('phase')==phase and run('runningAt===null')
  run("seek.value=700;seek.dispatchEvent(new Event('input'))")
  assert run('phase===.7&&!demoPlaying')
  click('motionSpeed')
  assert run('speed===.5')
  click('motionSpeed')
  click('replay')
  assert run('demoPlaying&&phase<.5')
  if i in (2,3,4,5):shot('pose'+str(i))
 run('selectLesson(0)')
 click('tab0'); pg.wait_for_timeout(100)
 assert run('frameId===null')
 click('tab1')
 for i in range(1,7):
  click('next')
  if i in (2,3,4):shot('lesson'+str(i))
 click('play')
 assert run('runningAt!==null')
 click('tab0')
 assert run('!courseNote.hidden')
 run('pauseFeed();paint()')
 assert run("runningAt===null&&$('play').textContent==='继续计时'")
 click('tab1');click('play');run('runningAt-=120000;paint()')
 assert run("runningAt===null&&$('play').textContent==='确认完成本项'")
 click('play')
 assert run('done[6]&&index===0')
 click('lesson3');click('play')
 assert run('done[3]&&index===4')
 click('tab0');click('cueSetting');click('opt0')
 run('send(1000)')
 assert run('cueEvery===15&&cueIndex===1')
 click('cue');shot('cue');click('yes');assert run('index===1&&page===1')
 click('tab0');send()
 click('freeze');a=run('axis0.innerText');run('send(100,false)');assert run('axis0.innerText')==a
 click('scale');click('freeze');assert run("axis0.innerText=='0.00'&&scale===3")
 click('guard');click('opt1');assert run('!strict&&engine.cfg.needed===3')
 for i in [0,2,1]:
  click('loc'+str(i));assert run('pos')==i
 click('guard');click('opt0')
 run("window.saveCalls=[];window.prompt=(k,v)=>{saveCalls.push([k,v]);return 'ok'};send(10,false)")
 click('quickRec');run('send(200)');assert run('rows.length===200')
 click('record');pg.wait_for_timeout(100);assert run("saving&&saveCalls.at(-1)[0]==='gait:save'".replace("saveCalls.at(-1)","saveCalls[saveCalls.length-1]"))
 data=run("saveCalls.filter(x=>x[0]==='gait:chunk').map(x=>x[1]).join('')")
 assert len(data.splitlines())==201 and all(len(v.split(','))==14 for v in data.splitlines())
 run('pauseFeed();exported(0);send(60)')
 assert run('pending&&rows.length===200')
 click('record');pg.wait_for_timeout(100);run('exported(1);send(30,false)')
 assert run('rows.length===0&&!pending&&!saving')
 before=run('engine.steps')
 click('stillTest');click('startTest');run('test.begin-=3100;paint();send(749,false);test.begin-=15000;paint()')
 assert '误计 0 步' in run('sheetText=window.document.querySelector("#sheet").innerText')
 assert run('engine.steps')==before
 click('endResult');run('send(40,false)')
 click('walkTest');click('startTest');run('test.begin-=3100;paint();send(40,false);send(520);send(80,false);test.begin-=13000;paint()')
 click('endTest');assert '计得 20 步' in run('document.querySelector("#sheet").innerText')
 click('endResult')
 click('reset');click('yes');assert run('!engine.steps&&done[3]&&done[6]')
 pg.reload();assert run('done[3]&&done[6]&&cueEvery===15&&strict&&pos===1')
 assert not errors,errors
 print('UI test OK')
 pg.close()
with zipfile.ZipFile('../GaitSense-1.3-preview.apk') as z: Path('test.html').write_bytes(z.read('assets/index.html'))
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROME_BIN'),args=['--disable-gpu','--disable-dev-shm-usage'])
 for size in [(320,568),(360,720),(390,844),(412,890)]:check(b,size)
 b.close()
