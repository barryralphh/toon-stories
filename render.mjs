import puppeteer from 'puppeteer';
import fs from 'fs';
import {spawn} from 'child_process';
const style=process.argv[2], FPS=30, shots=JSON.parse(fs.readFileSync('timing.json'));
const browser=await puppeteer.launch({args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'],protocolTimeout:0});
const page=await browser.newPage();
page.on('pageerror',e=>{console.error(e);process.exit(1)});
await page.addScriptTag({path:'node_modules/three/build/three.min.js'});
await page.addScriptTag({path:'scene.js'});
await page.evaluate((s,t)=>setup(s,t),style,shots);
const ff=spawn('ffmpeg',['-y','-f','image2pipe','-framerate',''+FPS,'-i','-','-i','voice.wav','-c:v','libx264','-pix_fmt','yuv420p','-crf','20','-c:a','aac','-shortest',style+'.mp4'],{stdio:['pipe','inherit','inherit']});
const n=Math.floor(shots.reduce((a,s)=>a+s.dur,0)*FPS);
for(let f=0;f<n;f++){const u=await page.evaluate(t=>frame(t),f/FPS);
  if(!ff.stdin.write(Buffer.from(u.split(',')[1],'base64')))await new Promise(r=>ff.stdin.once('drain',r));}
ff.stdin.end();
const code=await new Promise(r=>ff.on('close',r));
await browser.close();process.exit(code);
