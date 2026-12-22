
const W=1920,H=1080;
const gl=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});gl.setSize(W,H);
const out=document.createElement('canvas');out.width=W;out.height=H;const ctx=out.getContext('2d');
let scene,cam,hero,cars=[],bus,toon,shots;
function mat(c){ if(!toon) return new THREE.MeshLambertMaterial({color:c});
  const g=new THREE.DataTexture(new Uint8Array([110,110,110,255,190,190,190,255,255,255,255,255]),3,1);g.needsUpdate=true;
  return new THREE.MeshToonMaterial({color:c,gradientMap:g});}
function mesh(geo,c,x,y,z,p=scene,line=true){const m=new THREE.Mesh(geo,mat(c));m.position.set(x,y,z);p.add(m);
  if(toon&&line){const e=new THREE.LineSegments(new THREE.EdgesGeometry(geo,30),new THREE.LineBasicMaterial({color:0x1a1420}));m.add(e);
    if(geo.type==='SphereGeometry'||geo.type==='CylinderGeometry'){const o=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:0x1a1420,side:THREE.BackSide}));o.scale.setScalar(1.05);m.add(o);}}
  return m;}
const box=(w,h,d,c,x,y,z,p,l)=>mesh(new THREE.BoxGeometry(w,h,d),c,x,y,z,p,l);
const ball=(r,c,x,y,z,p)=>mesh(new THREE.SphereGeometry(r,24,18),c,x,y,z,p);
const cyl=(r,h,c,x,y,z,p)=>mesh(new THREE.CylinderGeometry(r,r,h,20),c,x,y,z,p);
function person(){const g=new THREE.Group(),skin=0xe0a577,hood=0x7d8799,jeans=0x35527a,hair=0x17131c;
  const limb=(x,y,len,c)=>{const j=new THREE.Group();j.position.set(x,y,0);g.add(j);
    toon?cyl(.13,len,c,0,-len/2,0,j):box(.34,len,.34,c,0,-len/2,0,j);return j;};
  g.legs=[limb(-.2,.9,.9,jeans),limb(.2,.9,.9,jeans)];
  g.arms=[limb(toon?-.5:-.57,1.8,.8,hood),limb(toon?.5:.57,1.8,.8,hood)];
  toon?cyl(.4,.95,hood,0,1.38,0,g):box(.8,.95,.45,hood,0,1.38,0,g);
  const h=new THREE.Group();h.position.y=toon?2.45:2.2;g.add(h);g.head=h;
  if(toon){ball(.6,skin,0,0,0,h);ball(.63,hair,0,.16,-.1,h);
    for(let i=0;i<9;i++){const s=mesh(new THREE.ConeGeometry(.16,.45,6),hair,Math.cos(i*.7)*.35,.68,Math.sin(i*.7)*.25,h);s.rotation.z=-Math.cos(i*.7)*.5;}
    for(const x of[-.22,.22]){ball(.13,0xffffff,x,0,.53,h);ball(.055,0x1a1420,x,-.02,.65,h);box(.3,.07,.05,skin,x,.09,.65,h,false);box(.28,.05,.05,hair,x,.22,.6,h,false);}}
  else{box(.66,.62,.62,0xf2c14e,0,0,0,h);box(.72,.22,.68,hair,0,.38,0,h);
    for(const x of[-.15,.15])box(.08,.12,.03,0x111111,x,.05,.32,h);box(.24,.05,.03,0x111111,0,-.15,.32,h);}
  scene.add(g);return g;}
function car(c,len=2.6,h=.7){const g=new THREE.Group();box(1.4,h,len,c,0,h/2+.3,0,g);box(1.25,.55,len*.55,0xbfe3f5,0,h+.55,-.1,g);
  for(const x of[-.72,.72])for(const z of[-len*.32,len*.32]){const w=cyl(.32,.22,0x222228,x,.32,z,g);w.rotation.z=Math.PI/2;}
  scene.add(g);return g;}
window.setup=(style,sh)=>{toon=style==='toon';shots=sh;scene=new THREE.Scene();scene.background=new THREE.Color(toon?0xf6c9a8:0x8ec9ff);
  cam=new THREE.PerspectiveCamera(48,W/H,.1,300);scene.add(new THREE.HemisphereLight(0xffffff,0x776688,.75));
  const sun=new THREE.DirectionalLight(0xfff0dd,.65);sun.position.set(6,10,8);scene.add(sun);
  box(60,.2,120,0xcfc9bd,0,-.1,-30,scene,false);box(9,.05,120,0x5a5866,5,.02,-30,scene,false);box(1.6,.05,120,0x5fbf86,-.3,.04,-30,scene,false);
  for(let z=10;z>-80;z-=4)box(.18,.02,1.8,0xffffff,5,.07,z,scene,false);
  const cols=[0xe8a26a,0x8fb7d9,0xd97b7b,0xb9d18b,0xc7a6d9,0xf0d58a];
  for(let i=0;i<28;i++){const s=i%2?1:-1,z=6-Math.floor(i/2)*7,h=6+(i*5)%9,x=s<0?-9:14;box(5,h,6,cols[i%6],x,h/2,z);
    for(let y=1.5;y<h-1;y+=1.8)for(let k=-2;k<=2;k+=2)box(.05,.9,1,0x4a6488,x-s*2.52,y,z+k,scene,false);}
  cars=[0,1,2,3,4,5].map(i=>{const c=car(cols[(i+2)%6]);c.position.set(i%2?3:7,0,-2-i*5);return c;});
  bus=car(0xd8382f,7,2);bus.scale.setScalar(1.1);hero=person();};
window.frame=(t)=>{let i=0,s=t;while(i<shots.length-1&&s>=shots[i].dur){s-=shots[i].dur;i++;}
  const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
  cars.forEach((c,k)=>{const u=Math.max(0,t-1-k*.4);c.position.y=u*u*.09+u*.25;c.rotation.z=u*.12*(k%2?1:-1);c.rotation.x=u*.07;});
  hero.position.set(-.3,0,0);hero.rotation.y=0;hero.legs.concat(hero.arms).forEach(l=>l.rotation.x=0);hero.head.rotation.set(0,0,0);
  if(i===0){bus.visible=false;hero.rotation.y=.25;hero.head.rotation.x=.3;
    hero.arms.forEach(a=>a.rotation.x=-.75+Math.sin(t*5)*.04);
    const p=ease(s/shots[0].dur);cam.position.set(1.8-p*1.3,2.5+p*.5,5.5+p*2.5);cam.lookAt(0,1.8+p*.8,-3);}
  else{bus.visible=true;bus.position.set(2.5-s*.35,3.6+Math.sin(s)*.15,-16+s*2.6);bus.rotation.set(.05,.15,.12+s*.02);
    hero.head.rotation.y=Math.sin(Math.min(s,3))*.15;hero.arms[1].rotation.x=-1.5*ease((s-2)/.6);
    const p=ease(s/shots[i].dur);cam.position.set(-1.2+p,1.4,6.5-p);cam.lookAt(.5,2.6,-3);}
  gl.render(scene,cam);ctx.drawImage(gl.domElement,0,0);
  const words=shots[i].text.split(' '),total=words.join('').length;let acc=0,w=words[words.length-1];
  for(const x of words){acc+=x.length;if(s<acc/total*shots[i].speech){w=x;break;}}
  if(s<shots[i].speech+.3){ctx.font='900 96px "DejaVu Sans Condensed",sans-serif';ctx.textAlign='center';ctx.lineWidth=16;ctx.strokeStyle='#111';ctx.lineJoin='round';
    ctx.strokeText(w.toUpperCase(),W/2,H-90);ctx.fillStyle='#fff';ctx.fillText(w.toUpperCase(),W/2,H-90);}
  return out.toDataURL('image/jpeg',.92);};
