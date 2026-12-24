from dex import Dex
D=Dex()
pkg='com.example.gaitsensor.preview13'
def obj(n):return 'L'+n.replace('.','/')+';'
A=obj(pkg+'.MainActivity'); C=obj(pkg+'.CsvClient')
def android(n):return obj('android.'+n)
Act=android('app.Activity');Ctx=android('content.Context');Bundle=android('os.Bundle')
Manager=android('hardware.SensorManager');Listener=android('hardware.SensorEventListener')
Sensor=android('hardware.Sensor'); Event=android('hardware.SensorEvent')
Web=android('webkit.WebView');Settings=android('webkit.WebSettings');Chrome=android('webkit.WebChromeClient')
Callback=android('webkit.ValueCallback');Prompt=android('webkit.JsPromptResult')
Str=obj('java.lang.String');Buf=obj('java.lang.StringBuilder')
Intent=android('content.Intent'); Uri=android('net.Uri');Resolver=android('content.ContentResolver');Out=obj('java.io.OutputStream')
V='V';I='I';Z='Z'
D.cls(A,Act,Listener);D.cls(C,Chrome)
for owner,base in [(A,Act),(C,Chrome)]:
 m=D.define(owner,'<init>',V);m.call('d',[m.p],base,'<init>',V);m.end()
m=D.define(A,'onCreate',V,Bundle);p=m.p
m.call('super',[p,p+1],Act,'onCreate',V,Bundle)
m.str(0,'sensor');m.call('v',[p,0],Ctx,'getSystemService',obj('java.lang.Object'),Str,to=1)
m.cast(1,Manager);m.put(1,p,A,'manager',Manager)
m.new(0,Web);m.call('d',[0,p],Web,'<init>',V,Ctx)
m.put(0,p,A,'wv',Web)
m.call('v',[0],Web,'getSettings',Settings,to=1)
m.const(2,1);m.call('v',[1,2],Settings,'setJavaScriptEnabled',V,Z)
m.call('v',[1,2],Settings,'setDomStorageEnabled',V,Z)
m.call('v',[1,2],Settings,'setBlockNetworkLoads',V,Z)
m.call('v',[0,2],android('view.View'),'setKeepScreenOn',V,Z)
m.const(2,0)
for op in ['setAllowContentAccess','setAllowFileAccess','setAllowFileAccessFromFileURLs','setAllowUniversalAccessFromFileURLs']:
 m.call('v',[1,2],Settings,op,V,Z)
m.new(3,C);m.call('d',[3],C,'<init>',V)
m.put(p,3,C,'owner',A);m.call('v',[0,3],Web,'setWebChromeClient',V,Chrome)
m.call('v',[p,0],Act,'setContentView',V,android('view.View'))
m.str(1,'file:///android_asset/index.html')
m.call('v',[0,1],Web,'loadUrl',V,Str);m.end()

m=D.define(A,'onResume',V);p=m.p
m.call('super',[p],Act,'onResume',V)
m.get(0,p,A,'manager',Manager);m.z(0,'end')
for t in [1,4]:
 m.const(1,t);m.call('v',[0,1],Manager,'getDefaultSensor',Sensor,I,to=2)
 m.z(2,'done'+str(t));m.const(3,1)
 m.call('v',[0,p,2,3],Manager,'registerListener',Z,Listener,Sensor,I)
 m.label('done'+str(t))
m.label('end');m.end()

def js(m,p,text):
 m.get(0,p,A,'wv',Web);m.str(1,text);m.const(2,0)
 m.call('v',[0,1,2],Web,'evaluateJavascript',V,Str,Callback)
m=D.define(A,'onPause',V);p=m.p
m.get(0,p,A,'manager',Manager);m.z(0,'pause');m.call('v',[0,p],Manager,'unregisterListener',V,Listener)
m.label('pause');js(m,p,'window.pauseFeed&&window.pauseFeed()')
m.call('super',[p],Act,'onPause',V);m.end()

m=D.define(A,'onAccuracyChanged',V,Sensor,I);m.end()
m=D.define(A,'onSensorChanged',V,Event);p=m.p
m.get(0,p,A,'wv',Web);m.new(1,Buf);m.call('d',[1],Buf,'<init>',V)
def append(r,t=Str):
 m.call('v',[1,r]+([r+1] if t=='J' else []),Buf,'append',Buf,t)
m.str(2,'window.g&&window.g(');append(2)
m.get(2,p+1,Event,'sensor',Sensor);m.call('v',[2],Sensor,'getType',I,to=2);append(2,I)
m.str(3,',');append(3)
m.get(2,p+1,Event,'values','[F')
m.call('s',[2],obj('java.util.Arrays'),'toString',Str,'[F',to=2);append(2);append(3)
m.get(4,p+1,Event,'timestamp','J');append(4,'J')
m.str(2,')');append(2)
m.call('v',[1],Buf,'toString',Str,to=1);m.const(2,0)
m.call('v',[0,1,2],Web,'evaluateJavascript',V,Str,Callback);m.end()

# Only three commands from the internal asset are permitted. No storage permission.
m=D.define(C,'onJsPrompt',Z,Web,Str,Str,Str,Prompt);p=m.p
m.label('try')
def guard(reg,s,otherwise):
 m.str(6,s);m.call('v',[6,reg],Str,'equals',Z,obj('java.lang.Object'),to=7);m.z(7,otherwise)
guard(p+2,'file:///android_asset/index.html','bad')
m.get(0,p,C,'owner',A)
guard(p+3,'gait:begin','part')
m.new(1,Buf);m.call('d',[1],Buf,'<init>',V);m.put(1,0,A,'csv',Buf);m.goto('ok')
m.label('part');m.get(1,0,A,'csv',Buf);m.z(1,'bad')
guard(p+3,'gait:chunk','save')
m.call('v',[1,p+4],Buf,'append',Buf,Str);m.goto('ok')
m.label('save');guard(p+3,'gait:save','bad')
m.new(2,Intent);m.str(3,'android.intent.action.CREATE_DOCUMENT')
m.call('d',[2,3],Intent,'<init>',V,Str)
m.str(3,'android.intent.category.OPENABLE');m.call('v',[2,3],Intent,'addCategory',Intent,Str)
m.str(3,'text/csv');m.call('v',[2,3],Intent,'setType',Intent,Str)
m.str(3,'android.intent.extra.TITLE');m.call('v',[2,3,p+4],Intent,'putExtra',Intent,Str,Str)
m.const(4,71);m.call('v',[0,2,4],Act,'startActivityForResult',V,Intent,I)
m.label('ok');m.str(5,'ok');m.goto('confirm')
m.label('catch');m.emit(0x0d)
m.label('bad');m.str(5,'error')
m.label('confirm');m.call('v',[p+5,5],Prompt,'confirm',V,Str)
m.const(0,1);m.emit(0x0f)
m.catch('try','ok','catch')

m=D.define(A,'onActivityResult',V,I,I,Intent);p=m.p
m.call('super',[p,p+1,p+2,p+3],Act,'onActivityResult',V,I,I,Intent)
m.const(0,71);m.branch(0x33+((p+1)<<8),'return')
m.const(0,-1);m.branch(0x33+((p+2)<<8),'cancel');m.z(p+3,'cancel')
m.label('try');m.get(4,p,A,'csv',Buf);m.z(4,'error')
m.call('v',[p+3],Intent,'getData',Uri,to=0);m.z(0,'error')
m.call('v',[p],Ctx,'getContentResolver',Resolver,to=1)
m.call('v',[1,0],Resolver,'openOutputStream',Out,Uri,to=2);m.z(2,'error')
m.call('v',[4],Buf,'toString',Str,to=3);m.str(5,'UTF-8')
m.call('v',[3,5],Str,'getBytes','[B',Str,to=3)
m.call('v',[2,3],Out,'write',V,'[B');m.call('v',[2],Out,'close',V)
m.label('success');js(m,p,'window.exported&&window.exported(1)');m.goto('clear')
m.label('cancel');js(m,p,'window.exported&&window.exported(0)');m.goto('clear')
m.label('catch');m.emit(0x0d)
m.label('error');js(m,p,'window.exported&&window.exported(-1)')
m.label('clear');m.const(0,0);m.put(0,p,A,'csv',Buf)
m.label('return');m.end();m.catch('try','success','catch')
if __name__=='__main__':
 from pathlib import Path
 Path('classes.dex').write_bytes(D.build())
