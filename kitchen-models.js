/* Builds a THREE.Group per item. Local axes: width x, height y from 0, front faces +z. */
const Models=(()=>{
 const T=THREE,cache={},tex={};
 const canvasTex=(n,draw,rx=1,ry=1)=>{const c=document.createElement('canvas');c.width=c.height=n;draw(c.getContext('2d'),n);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.encoding=T.sRGBEncoding;t.anisotropy=4;return t};
 let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 tex.wood=canvasTex(256,(g,n)=>{g.fillStyle='#fff';g.fillRect(0,0,n,n);for(let i=0;i<90;i++){g.strokeStyle=`rgba(90,50,10,${rnd()*.09})`;g.lineWidth=rnd()*3;const x=rnd()*n;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+8,n/3,x-8,n/1.5,x,n);g.stroke()}});
 tex.stone=canvasTex(256,(g,n)=>{g.fillStyle='#ddd';g.fillRect(0,0,n,n);for(let i=0;i<1500;i++){const v=rnd()*255|0;g.fillStyle=`rgba(${v},${v},${v},.6)`;g.fillRect(rnd()*n,rnd()*n,2,2)}});
 tex.mosaic=canvasTex(512,(g,n)=>{g.fillStyle='#fff';g.fillRect(0,0,n,n);const s=n/20;for(let i=0;i<20;i++)for(let j=0;j<20;j++){const v=175+rnd()*80|0;g.fillStyle=`rgb(${v},${v-4},${v-12})`;g.fillRect(i*s+2,j*s+2,s-4,s-4)}});
 tex.tile=canvasTex(512,(g,n)=>{g.fillStyle='#fff';g.fillRect(0,0,n,n);const s=n/4;for(let i=0;i<4;i++)for(let j=0;j<4;j++){const v=195+rnd()*50|0;g.fillStyle=`rgb(${v},${v-5},${v-10})`;g.fillRect(i*s+4,j*s+4,s-8,s-8)}});
 const M=(color,o={})=>{const k=color+JSON.stringify(o);if(cache[k])return cache[k];const {map,...r}=o;return cache[k]=new T.MeshStandardMaterial({color:new T.Color(color).convertSRGBToLinear(),roughness:.7,map:map?tex[map]:null,...r})};
 const steel=()=>M('#b8bcbf',{metalness:.55,roughness:.35}),black=()=>M('#1b1d1f',{roughness:.35}),white=()=>M('#f5f5f2',{roughness:.45});
 const mesh=(g,geo,m,x,y,z)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o};
 const box=(g,w,h,d,x,y,z,m)=>mesh(g,new T.BoxGeometry(w,h,d),m,x,y+h/2,z);
 const cyl=(g,r1,r2,h,x,y,z,m,n=28)=>mesh(g,new T.CylinderGeometry(r1,r2,h,n),m,x,y+h/2,z);
 const bar=(g,r,l,x,y,z,m,axis='x')=>{const o=mesh(g,new T.CylinderGeometry(r,r,l,10),m,x,y,z);if(axis==='x')o.rotation.z=Math.PI/2;if(axis==='z')o.rotation.x=Math.PI/2;return o};
 const handle=(g,x,y,z,c)=>{const m=c.brass?M('#c9a24a',{metalness:.6,roughness:.3}):steel();if(c.brass)box(g,1.6,14,2.4,x,y-7,z+1.2,m);else{const o=mesh(g,new T.TorusGeometry(7,.6,6,14,Math.PI),m,x,y,z);o.rotation.set(0,-Math.PI/2,Math.PI/2,'YXZ');o.scale.set(1,.4,1)}};
 const wood=c=>M(c.fin.doors,{map:'wood',roughness:.55});
 const shaker=(g,w,h,x,y,z,c,hx,hy)=>{const m=wood(c),f=Math.min(6,w/5);w-=.6;h-=.6;box(g,w,h,1.6,x,y+.3,z+.8,m);for(const s of[-1,1]){box(g,f,h,.8,x+s*(w-f)/2,y+.3,z+2,m);box(g,w-2*f,f,.8,x,y+.3+(s>0?h-f:0),z+2,m)}if(hx!=null)handle(g,x+hx*(w/2-3),hy,z+2.4,c)};
 const B={
  box:(g,i)=>box(g,i.w,i.h,i.d,0,0,0,M(i.color||'#ccc')),
  pier:(g,i,c)=>box(g,i.w,i.h,i.d,0,0,0,M(c.fin.wall)),
  carcass:(g,i,c)=>box(g,i.w,i.h,i.d,0,0,0,wood(c)),
  panel:(g,i,c)=>box(g,i.w,i.h,i.d,0,0,0,wood(c)),
  cyl:(g,i)=>{cyl(g,i.w/2,i.w/2*.94,i.h*.94,0,0,0,M(i.color||'#ccc',{roughness:.4}));cyl(g,i.w/2*.8,i.w/2,i.h*.06,0,i.h*.94,0,M(i.color||'#ccc'))},
  cupboard:(g,i,c)=>{const p=i.plinth?10:0,m=wood(c);if(p)box(g,i.w,p,i.d-6,0,0,-3,m);box(g,i.w,i.h-p,i.d-3,0,p,-1.5,m);const n=i.n||1,dw=i.w/n;for(let k=0;k<n;k++){const side=n===1?1:(k%2?-1:1);shaker(g,dw,i.h-p,-i.w/2+dw*(k+.5),p,i.d/2-3,c,side,i.upper?14:i.h-16)}if(i.upper)box(g,i.w+3,3,i.d+3,0,i.h,1.5,m)},
  drawers:(g,i,c)=>{const m=wood(c);box(g,i.w,10,i.d-6,0,0,-3,m);box(g,i.w,i.h-10,i.d-3,0,10,-1.5,m);const h=(i.h-10)/4;for(let k=0;k<4;k++){box(g,i.w-.6,h-.8,2,0,10+k*h+.4,i.d/2-1.6,m);if(c.brass)box(g,14,1.6,2.4,0,10+k*h+h/2,i.d/2,M('#c9a24a',{metalness:.6,roughness:.3}));else mesh(g,new T.SphereGeometry(1.5,12,8),steel(),0,10+k*h+h/2,i.d/2+.8)}},
  ucorner:(g,i,c)=>{const a=i.w/2,s=new T.Shape();s.moveTo(-a,a);s.lineTo(a,a);s.lineTo(a,a-33);s.lineTo(a-27,-a);s.lineTo(-a,-a);const geo=(h)=>{const e=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false});e.rotateX(-Math.PI/2);return e};const m=wood(c);mesh(g,geo(i.h),m,0,0,0);mesh(g,geo(3),m,0,i.h,0).scale.set(1.04,1,1.04);const d=new T.Group();shaker(d,37,i.h,0,0,0,c,-1,14);d.position.set(a-13.5,0,a-13.5);d.rotation.y=Math.PI/4;g.add(d)},
  worktop:(g,i,c)=>{const m=M(c.fin.top,{map:'stone',roughness:.25});box(g,i.w,i.h,i.d,0,0,0,m);if(!i.flat)box(g,i.w,8,2,0,i.h,-i.d/2+1,m)},
  bartop:(g,i)=>box(g,i.w,i.h,i.d,0,0,0,M('#d9bd92',{map:'wood',roughness:.5})),
  stool:(g,i)=>{const m=black();cyl(g,i.w/2,i.w/2,3,0,i.h-3,0,m);for(const a of[-1,1])for(const b of[-1,1])bar(g,1.1,i.h-3,a*i.w*.3,(i.h-3)/2,b*i.w*.3,m,'y');for(const s of[-1,1]){bar(g,.8,i.w*.6,0,20,s*i.w*.3,m);bar(g,.8,i.w*.6,s*i.w*.3,20,0,m,'z')}},
  pendant:(g,i)=>{const m=M('#1b1d1f',{roughness:.35,side:2});mesh(g,new T.CylinderGeometry(3,i.w/2,18,32,1,true),m,0,9,0);bar(g,.4,i.h-18,0,18+(i.h-18)/2,0,m,'y');mesh(g,new T.SphereGeometry(5,16,12),M('#fff',{emissive:0xffe2b0,emissiveIntensity:1}),0,6,0)},
  sink:(g,i)=>{const s=steel();box(g,i.w,.6,i.d,0,0,0,s);box(g,i.w-5,.3,i.d-5,0,.5,0,M('#6f7579',{metalness:.5,roughness:.4}));bar(g,1.2,24,0,12,-i.d/2-3,s,'y');bar(g,1.1,18,0,24,-i.d/2+6,s,'z')},
  hob:(g,i)=>{box(g,i.w,i.h,i.d,0,0,0,M('#08090a',{roughness:.12}));for(const[x,z,r]of[[-15,-11,8],[-14,12,10],[13,-11,10],[14,12,8]]){const o=mesh(g,new T.RingGeometry(r-.4,r,40),M('#777'),x,i.h+.1,z);o.rotation.x=-Math.PI/2}},
  oven:(g,i,c)=>{const m=wood(c);box(g,i.w,18,i.d-3,0,0,-1.5,m);box(g,i.w,i.h-18,i.d-3,0,18,-1.5,steel());box(g,i.w-1,i.h-19,2,0,18.5,i.d/2-2,steel());box(g,i.w-14,34,.6,0,26,i.d/2-.8,M('#090a0b',{roughness:.12}));bar(g,1.1,i.w-10,0,67,i.d/2+3,steel());box(g,14,4,.5,-10,76,i.d/2-.8,black());for(const x of[8,18])bar(g,1.8,3,x,78,i.d/2,steel(),'z')},
  hood:(g,i)=>{const s=steel(),y=16;box(g,i.w,4,i.d,0,0,0,s);const e=new T.CylinderGeometry(1,1,1,4);e.rotateY(Math.PI/4);const p=e.attributes.position,k=Math.SQRT1_2;for(let n=0;n<p.count;n++){const top=p.getY(n)>0;p.setX(n,p.getX(n)/k*(top?14:i.w/2));p.setZ(n,p.getZ(n)/k*(top?13:i.d/2)-(top?i.d/2-13:0));p.setY(n,top?y:4)}e.computeVertexNormals();mesh(g,e,s,0,0,0);box(g,28,i.h-y,26,0,y,-i.d/2+13,s)},
  fridge:(g,i,c)=>{const m=wood(c),z=i.d/2;for(const s of[-1,1])box(g,2,i.h,i.d-3,s*(i.w/2-1),0,-1.5,m);box(g,i.w,10,i.d-5,0,0,-1.5,m);box(g,i.w,2,i.d-3,0,i.h-2,-1.5,m);box(g,i.w-4,2,i.d-5,0,186,-1.5,m);box(g,i.w-4,i.h-12,2,0,10,-z+1,m);box(g,i.w+5,4,i.d+3,0,i.h,1,m);box(g,i.w-5,176,i.d-8,0,10,-2,white());if(c.applied.includes('door')){shaker(g,i.w,86,0,10,z-3,c,1,82);shaker(g,i.w,i.h-96,0,96,z-3,c,1,110)}else{for(const[y,h]of[[12,72],[88,96]])box(g,i.w-6,h,2.4,0,y,z-5,white());box(g,i.w-8,2,1,0,85,z-4,M('#c9cdd0'));for(const[x,n,k]of[[-16,'#7a5aa0',9],[-2,'#c08268',9],[13,'#8b1f2c',10]])box(g,k,14,k,x,188,8,M(n))}},
  loose:(g,i,c)=>{const q=new T.Group();shaker(q,i.w,i.h,0,0,0,c,1,i.h-16);q.rotation.x=-.07;g.add(q)},
  dishwasher:(g,i,c)=>{box(g,i.w-1,i.h,i.d-3,0,0,-1.5,M('#3a3e41'));shaker(g,i.w,i.h-10,0,10,i.d/2-3,c,null);const m=c.brass?M('#c9a24a',{metalness:.6}):steel();box(g,16,1.6,2.4,0,i.h-9,i.d/2,m)},
  pullbin:(g,i)=>{box(g,i.w,i.h-3,i.d,0,0,0,M('#eceeee',{roughness:.4}));box(g,i.w+1,2,i.d+1,0,i.h-3,0,M('#b9c4c7'));for(const s of[-1,1])bar(g,.7,i.d+22,s*(i.w/2+1),2,-10,steel(),'z')},
  led:(g,i)=>{box(g,i.w,i.h,i.d,0,0,0,M('#fff6df',{emissive:0xffe2a8,emissiveIntensity:1}));const l=new T.PointLight(0xffd9a0,.75,130,1.6);l.position.set(0,-8,8);g.add(l)},
  shelf:(g,i)=>{box(g,i.w,i.h,i.d,0,0,0,white());for(const[x,r,h,n]of[[-40,5,14,'#0f6f8a'],[-27,5,18,'#e9c46a'],[-14,5,14,'#dfe8ec'],[8,7,11,'#8a5a35'],[30,6,16,'#0f6f8a']])if(Math.abs(x)+r<i.w/2)cyl(g,r,r,h,x,i.h,0,M(n,{roughness:.35}))},
  kniferack:(g,i)=>{box(g,i.w,i.h,i.d,0,0,0,steel());for(let k=0;k<5;k++){const x=-i.w/2+8+k*10,h=16-k*2;box(g,2.6,h,.4,x,i.h-h,i.d/2+.4,M('#dfe3e5',{metalness:.5,roughness:.25}));box(g,2.2,9,1.6,x,i.h,i.d/2+.6,black())}},
  rail:(g,i)=>{const m=black();bar(g,.8,i.w,0,i.h/2,i.d/2-1,m);for(const s of[-1,1])bar(g,.9,i.d,s*(i.w/2-3),i.h/2,0,m,'z');for(const[x,n]of[[-14,'#f1efe9'],[8,'#cf5b45']])box(g,15,30,1.6,x,-28,i.d/2-.5,M(n))},
  trones:(g,i)=>{const n=i.h>50?2:1,h=i.h/n;for(let k=0;k<n;k++){box(g,i.w,h-1,i.d,0,k*h,0,white());box(g,14,2,1,0,k*h+h-6,i.d/2,M('#c4cbcd'))}},
  trolley:(g,i)=>{const m=M(i.color||'#f2f3f1',{roughness:.4});for(const a of[-1,1])for(const b of[-1,1]){bar(g,1,i.h-8,a*(i.w/2-2),i.h/2+3,b*(i.d/2-2),m,'y');cyl(g,2.4,2.4,4,a*(i.w/2-2),0,b*(i.d/2-2),black())}for(const y of[10,36,i.h-14]){box(g,i.w,1,i.d,0,y,0,m);for(const s of[-1,1]){box(g,i.w,9,1,0,y,s*i.d/2,m);box(g,1,9,i.d,s*i.w/2,y,0,m)}}},
  pegboard:(g,i)=>{box(g,i.w,i.h,i.d,0,0,0,white());for(let x=-i.w/2+6;x<i.w/2-3;x+=8)for(let y=6;y<i.h-3;y+=8)box(g,.8,3,.3,x,y,i.d/2+.05,M('#8b9599'))},
  table:(g,i)=>{const m=M(i.color||'#ddd');box(g,i.w,3,i.d,0,i.h-3,0,m);for(const a of[-1,1])for(const b of[-1,1])box(g,3,i.h-3,3,a*(i.w/2-3),0,b*(i.d/2-3),m)},
  radiator:(g,i)=>{const m=M('#f3eee0',{roughness:.4});box(g,i.w,i.h,i.d-3,0,0,-1,m);for(let x=-i.w/2+4;x<i.w/2-2;x+=6)box(g,3,i.h-6,2,x,3,i.d/2-1.5,m);for(const s of[-1,1])bar(g,.8,i.y+4,s*(i.w/2+2),-i.y/2+2,0,steel(),'y')},
  door:(g,i)=>{const m=M('#b8712c',{map:'wood',roughness:.45}),f=M('#efe6d3');box(g,i.w,i.h,i.d,0,0,0,m);for(const s of[-1,1]){box(g,7,i.h+42,i.d+1,s*(i.w/2+3.5),0,0,f);box(g,i.w/2-14,62,1,s*(i.w/4-1),18,i.d/2+.2,m);box(g,i.w/2-14,84,1,s*(i.w/4-1),100,i.d/2+.2,m)}box(g,i.w,4,i.d+1,0,i.h,0,f);box(g,i.w,30,1,0,i.h+4,0,M('#4c565b',{roughness:.15}));box(g,i.w+14,8,i.d+1,0,i.h+34,0,f);box(g,11,1.6,3,i.w/2-9,96,i.d/2+2.5,steel())},
  glass:(g,i)=>{const f=M('#efe6d3');box(g,i.w,i.h,1.5,0,0,-1,f);const fr=6,cw=(i.w-2*fr)/3,ch=(i.h-2*fr)/4;for(const s of[-1,1]){box(g,fr,i.h,i.d,s*(i.w-fr)/2,0,0,f);box(g,i.w,fr,i.d,0,s>0?i.h-fr:0,0,f)}for(let a=0;a<3;a++)for(let b=0;b<4;b++)box(g,cw-2,ch-2,2,-i.w/2+fr+cw*(a+.5),fr+ch*b+1,.5,M('#7f98a1',{roughness:.08,metalness:.3}))},
  spots:(g,i)=>{const s=steel();box(g,i.w,2,i.d,0,i.h-2,0,s);const e=M('#fff',{emissive:0xffffff,emissiveIntensity:1});for(const[x,z]of[[-11,-11],[11,-11],[0,0],[-11,11],[11,11]]){bar(g,.5,7,x,i.h-5,z,s,'y');cyl(g,3,3,9,x,0,z,e)}},
  whiteboard:(g,i)=>{box(g,i.w,i.h,i.d,0,0,0,M('#aab1b5'));box(g,i.w-3,i.h-3,.3,0,1.5,i.d/2,white());for(let k=0;k<7;k++)box(g,10+k%3*4,.6,.2,-10,i.h-10-k*4,i.d/2+.2,M('#33539a'))},
  microwave:(g,i)=>{box(g,i.w,i.h,i.d,0,0,0,white());box(g,i.w*.62,i.h-9,.6,-i.w*.14,4.5,i.d/2,M('#15181a',{roughness:.15}));box(g,8,4,.6,i.w*.34,i.h-9,i.d/2,black());bar(g,2.2,2,i.w*.34,7,i.d/2+.6,M('#cfd3d5'),'z')},
  coffee:(g,i)=>{const s=steel();box(g,i.w,6,i.d,0,0,0,s);box(g,i.w,i.h-12,i.d*.45,0,6,-i.d*.27,black());box(g,i.w,12,i.d*.8,0,i.h-18,-i.d*.08,s);box(g,14,7,.5,2,i.h-15.5,i.d*.32,black());cyl(g,6,4,6,-7,i.h-6,-5,M('#444'));cyl(g,3.5,3.5,5,0,i.h-23,6,s);bar(g,1.2,13,0,i.h-21,15,black(),'z')},
  kettle:(g,i)=>{cyl(g,i.w*.22,i.w/2,i.h*.78,0,0,0,black());const o=mesh(g,new T.TorusGeometry(i.w*.3,1,8,18,Math.PI),black(),0,i.h*.72,0);o.castShadow=true},
  rack:(g,i)=>{const m=black();for(const y of[1,i.h*.35])for(const s of[-1,1]){bar(g,.4,i.w,0,y,s*i.d/2,m);bar(g,.4,i.d,s*i.w/2,y,0,m,'z')}for(let x=-i.w/2;x<=i.w/2;x+=5)bar(g,.25,i.d,x,1,0,m,'z');if(i.h>25)for(const x of[-12,-6]){const o=cyl(g,12,12,1,x,12,0,M('#0f6f8a',{roughness:.3}));o.rotation.z=Math.PI/2-.2}},
  pan:(g,i)=>{cyl(g,i.w/2,i.w/2-3,i.h,0,0,0,black());bar(g,1.1,20,0,i.h,i.w/2+9,black(),'z')},
  bag:(g,i)=>{const o=mesh(g,new T.IcosahedronGeometry(.5,2),M(i.color||'#ddd',{roughness:.5}),0,i.h/2,0);o.scale.set(i.w,i.h,i.d);const e=o.geometry.attributes.position;for(let n=0;n<e.count;n++)if(e.getY(n)<-.3)e.setY(n,-.5);cyl(g,1,4,5,0,i.h-3,0,M(i.color||'#ddd'))},
  tote:(g,i)=>{box(g,i.w,i.h-6,i.d,0,0,0,M(i.color||'#2d57b5'));box(g,i.w+.4,9,i.d+.4,0,9,0,M('#f0cf3a'));for(const s of[-1,1]){const o=mesh(g,new T.TorusGeometry(7,.7,6,14,Math.PI),M('#f0cf3a'),0,i.h-7,s*(i.d/2-3));o.scale.y=.9}},
  mop:(g,i)=>{const b=M('#2447a6');box(g,i.w,24,i.d,0,0,0,M('#6b7277'));box(g,i.w+1,5,i.d+1,0,24,0,b);bar(g,1.1,i.h-26,0,(i.h+26)/2,0,steel(),'y');bar(g,1.5,16,0,i.h-8,0,b,'y')},
  planks:(g,i)=>{for(const[s,n]of[[-1,'#b9a88b'],[1,'#b07b45']])box(g,i.w-(s>0?6:0),i.h,i.d/2-.4,0,0,s*i.d/4,M(n,{map:'wood'}))},
  towels:(g,i)=>{for(const[x,n]of[[-26,'#8d9296'],[-2,'#f1efe9'],[30,'#e9d9d2']])box(g,20,i.h,i.d*.4,x,0,i.d/2,M(n))},
 };
 const build=(i,c)=>{const g=new T.Group();(B[i.type]||B.box)(g,i,c);g.position.set(i.x,i.y,i.z);g.rotation.y=i.r*Math.PI/180;g.userData.id=i.id;return g};
 const room=(R,F,L)=>{const g=new T.Group(),wm=M(F.wall,{roughness:.9}),add=(w,h,x,y,z,ry,rx,m,cast)=>{const o=new T.Mesh(new T.PlaneGeometry(w,h),m);o.position.set(x,y,z);o.rotation.set(rx,ry,0);o.receiveShadow=true;g.add(o);return o};
  const surf=(name,color,w,h,size,rough)=>{const t=tex[name].clone();t.needsUpdate=true;t.repeat.set(w/size,h/size);return new T.MeshStandardMaterial({color:new T.Color(color).convertSRGBToLinear(),map:t,roughness:rough})};
  add(R.W,R.D,R.W/2,0,R.D/2,0,-Math.PI/2,surf('mosaic',F.floor,R.W,R.D,50,.6));
  add(R.W,R.D,R.W/2,R.H,R.D/2,0,Math.PI/2,M('#e6e3de',{roughness:.95}));
  add(R.W,R.H,R.W/2,R.H/2,0,0,0,wm);
  const back=(a,b,lo,hi)=>add(b-a,hi-lo,(a+b)/2,(lo+hi)/2,R.D,Math.PI,0,wm);
  if(!L)back(0,R.W,0,R.H);else{const a=L==='open'?62:122,w=R.W-a,hd=R.H-25;back(0,a,0,R.H);back(a,R.W,hd,R.H);
   const beam=box(g,w,25,12,a+w/2,hd,R.D+6,wm);beam.userData.beam=true;
   if(L==='bar'){box(g,w,90,12,a+w/2,0,R.D+6,wm);box(g,w,8,1.5,a+w/2,0,R.D-.8,M('#f3eee0'))}
   const f=add(R.W,170,R.W/2,-.1,R.D+85,0,-Math.PI/2,M('#a98f6c',{map:'wood',roughness:.7}))}
  add(R.D,R.H,0,R.H/2,R.D/2,Math.PI/2,0,wm);add(R.D,R.H,R.W,R.H/2,R.D/2,-Math.PI/2,0,wm);
  add(R.W,52,R.W/2,116,.4,0,0,surf('tile',F.tile,R.W,52,42,.45));add(R.D-58,52,.4,116,(R.D-58)/2,Math.PI/2,0,surf('tile',F.tile,R.D-58,52,42,.45));
  add(62,42,31,111,R.D-58.4,Math.PI,0,surf('tile',F.tile,62,42,42,.45));add(62,52,R.W-.4,111,31,-Math.PI/2,0,surf('tile',F.tile,62,42,42,.45)).scale.y=.8;
  const s=new T.Mesh(new T.BoxGeometry(R.W+16,8,R.D+16+(L?170:0)),M('#083745'));s.position.set(R.W/2,-4.3,R.D/2+(L?85:0));s.receiveShadow=true;g.add(s);return g};
 return{build,room};
})();
