"""Optional silent portrait video from the APK's own tutorial renderer."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import base64,subprocess,os,zipfile,sys
with zipfile.ZipFile('../GaitSense-1.4-preview.apk') as archive:
 Path('test.html').write_bytes(archive.read('assets/index.html'))
with sync_playwright() as app:
 browser=app.chromium.launch(executable_path=os.environ.get("CHROME_BIN"),args=['--disable-gpu','--disable-dev-shm-usage'])
 page=browser.new_page()
 page.goto(Path('test.html').resolve().as_uri())
 page.evaluate("""()=>{
 const cv=document.createElement('canvas');cv.width=864;cv.height=1080;
 const c=cv.getContext('2d');
 const text=(s,x,y,size,color,weight=500,align='left')=>{
 c.textAlign=align;c.fillStyle=color;c.font=weight+' '+size+'px "Noto Sans CJK SC",sans-serif';c.fillText(s,x,y)
 };
 const tips=[
 ['在平坦的路面慢走，放松肩颈。','视线看向前方，保持自然呼吸。'],
 ['下巴放松，肘部微屈。','迈出右脚时，左臂自然向前摆。'],
 ['步幅舒适，让重心平稳向前移动。','不用刻意跨大步或用力踩地。'],
 ['稳固的无轮椅靠墙放好，双脚平放。','身体微前倾，慢慢站起，再缓慢坐下。'],
 ['双手扶稳椅背，两脚跟同时抬起。','在舒服的高度稍停，缓慢落回地面。'],
 ['面向稳固台面，扶稳后再迈步。','一脚向侧面迈出，另一脚跟上，不交叉。'],
 ['步幅放小，逐渐放慢脚步。','呼吸恢复轻松后，停稳再看屏幕。']];
 window.frame=(i,p,cycles)=>{
 const phase=(p*cycles)%1,mint='#7af2cd',light='#f1f8ff';
 c.fillStyle='#101e2a';c.fillRect(0,0,864,1080);
 text('GaitSense',42,61,34,mint,700);
 text('步态训练    /    0'+(i+1)+'   ·   07',820,58,27,'#b5c9d7',500,'right');
 text(lessons[i].name,40,143,55,light,700);
 text(i===5?'正面示范':i===2?'侧面示范  ·  足部放大':'侧面示范',820,140,27,'#a8c1d3',500,'right');
 c.save();c.translate(36,177);
 c.beginPath();c.moveTo(56,177-177);c.arcTo(792,0,792,537,28);c.arcTo(792,537,0,537,28);c.arcTo(0,537,0,0,28);c.arcTo(0,0,792,0,28);c.closePath();c.clip();
 c.scale(2.2,2.2);Coach.render(c,i,phase);c.restore();
 text(Coach.label(i,phase),42,786,40,mint,700);
 text(tips[i][0],42,851,33,light);
 text(tips[i][1],42,905,33,light);
 text('先看示范，再放好手机练习。感到不适请立即停止。',42,988,26,'#adc1d0');
 for(let j=0;j<7;j++){
 c.fillStyle='#314758';c.fillRect(40+j*113,1026,103,7);
 c.fillStyle=mint;c.fillRect(40+j*113,1026,103*(j<i?1:j===i?p:0),7);
 }
 return cv.toDataURL('image/jpeg',.95).split(',')[1]
 }
 }""")
 fps=24
 video='../GaitSense-1.4-tutorial.mp4'
 if '--check' in sys.argv:
  for i in [2,5]:
   Path(f'film{i}.jpg').write_bytes(base64.b64decode(page.evaluate(f'frame({i},.11,2)')))
 else:
  proc=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-threads','2','-f','image2pipe','-vcodec','mjpeg','-framerate',str(fps),'-i','-','-an','-pix_fmt','yuv420p','-c:v','libx264','-preset','veryfast','-crf','17','-threads','3','-movflags','+faststart',video],stdin=subprocess.PIPE)
  for i,(seconds,cycles) in enumerate([(6,3),(6,3),(7,2),(7,1),(10,2),(8,1),(7,3)]):
   count=seconds*fps
   for f in range(count):
    blob=page.evaluate(f'frame({i},{f/count},{cycles})')
    proc.stdin.write(base64.b64decode(blob))
   print('lesson',i+1,flush=True)
  proc.stdin.close()
  assert proc.wait()==0
 browser.close()
