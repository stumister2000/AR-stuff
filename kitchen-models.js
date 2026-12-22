/* Builds a THREE.Group per item. Local axes: width x, height y from 0, front faces +z. */
const Models=(()=>{
 const T=THREE,cache={},tex={};
 const canvasTex=(n,draw,rx=1,ry=1)=>{const c=document.createElement('canvas');c.width=c.height=n;draw(c.getContext('2d'),n);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.encoding=T.sRGBEncoding;t.anisotropy=4;return t};
 let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 tex.wood=canvasTex(256,(g,n)=>{g.fillStyle='#fff';g.fillRect(0,0,n,n);for(let i=0;i<90;i++){g.strokeStyle=`rgba(90,50,10,${rnd()*.09})`;g.lineWidth=rnd()*3;const x=rnd()*n;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+8,n/3,x-8,n/1.5,x,n);g.stroke()}});
 tex.stone=canvasTex(256,(g,n)=>{g.fillStyle='#ddd';g.fillRect(0,0,n,n);for(let i=0;i<1500;i++){const v=rnd()*255|0;g.fillStyle=`rgba(${v},${v},${v},.6)`;g.fillRect(rnd()*n,rnd()*n,2,2)}});
 tex.mosaic=canvasTex(512,(g,n)=>{g.fillStyle='#fff';g.fillRect(0,0,n,n);const s=n/20;for(let i=0;i<20;i++)for(let j=0;j<20;j++){const v=175+rnd()*80|0;g.fillStyle=`rgb(${v},${v-4},${v-12})`;g.fillRect(i*s+2,j*s+2,s-4,s-4)}});
 tex.tile=canvasTex(512,(g,n)=>{g.fillStyle='#fff';g.fillRect(0,0,n,n);const s=n/4;for(let i=0;i<4;i++)for(let j=0;j<4;j++){const v=195+rnd()*50|0;g.fillStyle=`rgb(${v},${v-5},${v-10})`;g.fillRect(i*s+4,j*s+4,s-8,s-8)}});
 tex.plank=canvasTex(512,(g,n)=>{const r=8,h=n/r;for(let j=0;j<r;j++)for(let i=-1;i<2;i++){const v=226+rnd()*29|0,x=i*n/2+(j%3)*n/6;g.fillStyle=`rgb(${v},${v-3},${v-9})`;g.fillRect(x,j*h,n/2-1,h-1);g.fillStyle='rgba(90,55,15,.05)';for(let k=0;k<5;k++)g.fillRect(x+rnd()*n/3,j*h+rnd()*h,n/6,2)}});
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
  sofa:(g,i)=>{const m=M('#7d5548',{roughness:.5}),b=M('#25365f'),v=M('#79806c');box(g,i.w,22,i.d-6,0,8,0,m);box(g,i.w-36,i.h-30,24,0,30,-i.d/2+13,m);for(const s of[-1,1]){box(g,18,50,i.d-4,s*(i.w/2-9),8,0,m);box(g,(i.w-40)/2,15,i.d-32,s*(i.w-38)/4,30,12,m)}for(const[x,c]of[[-55,b],[-15,v],[35,b]]){const o=box(g,42,36,12,x,46,-i.d/2+34,c);o.rotation.x=-.25}},
  sideboard:(g,i)=>{const m=M('#b4702f',{map:'wood',roughness:.5}),k=black();box(g,i.w,4,i.d,0,i.h-4,0,m);box(g,i.w-6,i.h-14,i.d-6,0,10,-1,m);for(const a of[-1,1])for(const b of[-1,1])box(g,5,10,5,a*(i.w/2-6),0,b*(i.d/2-6),m);for(const[x,w]of[[-48,46],[-15,14],[0,14],[15,14],[48,46]]){box(g,w,14,1.5,x,i.h-20,i.d/2-3.5,m);mesh(g,new T.SphereGeometry(1.4,10,8),k,x,i.h-13,i.d/2-1.5)}box(g,46,54,1.5,-48,14,i.d/2-3.5,m);box(g,46,54,1.5,48,14,i.d/2-3.5,m);box(g,46,54,.6,0,14,i.d/2-3.8,M('#4a2d14'));box(g,46,2,2,0,40,i.d/2-3,m)},
  mirror:(g,i)=>{box(g,i.w,i.h,i.d,0,0,0,M('#6f7c80'));box(g,i.w-14,i.h-14,.4,0,7,i.d/2,M('#d9e0e3',{roughness:.08,metalness:.35}))},
  art:(g,i)=>{box(g,i.w,i.h,i.d,0,0,0,white());box(g,i.w-3,i.h-3,.3,0,1.5,i.d/2,M('#24407f'));for(const[x,y,w,h,c]of[[-22,58,44,12,'#e9e6dd'],[8,48,50,14,'#a9c1df'],[30,38,30,9,'#cbb389'],[-15,42,40,7,'#6f97cf']]){const o=box(g,w,h,.3,x,y,i.d/2+.2,M(c));o.rotation.z=-.25}},
  frames:(g,i)=>{for(const[x,y,w,h,c]of[[25,20,34,42,'#f5f5f2'],[-15,24,26,40,'#b98545'],[-15,-15,22,28,'#f5f5f2']]){box(g,w,h,2,x,y+15,0,M(c));box(g,w-10,h-10,.4,x,y+20,1.2,M('#8c98a0'))}},
  window:(g,i)=>{const f=M('#b96f2c',{map:'wood',roughness:.5});box(g,i.w-6,i.h-6,1,0,3,-1,M('#e4f0f5',{emissive:0xcfe6f2,emissiveIntensity:.75}));for(const y of[0,i.h-6])box(g,i.w,6,i.d,0,y,0,f);for(const x of[-.5,-.18,.18,.5])box(g,7,i.h,i.d,x*(i.w-7),0,0,f);box(g,i.w+10,3,18,0,-3,6,white())},
  tripod:(g,i)=>{const w=M('#d1a66d');for(let k=0;k<3;k++){const o=bar(g,1.3,i.h-42,0,(i.h-42)/2,0,w,'y'),a=k*2.09;o.position.x=Math.sin(a)*11;o.position.z=Math.cos(a)*11;o.rotation.set(-Math.cos(a)*.2,0,Math.sin(a)*.2)}cyl(g,i.w/2,i.w/2,34,0,i.h-36,0,M('#1b1c22'))},
  plant:(g,i)=>{cyl(g,11,8,18,0,0,0,white());const m=M('#2f6a3c',{side:2,roughness:.5});for(let k=0;k<11;k++){const a=k*2.4,r=i.w*.36*(.5+k%3*.25),o=mesh(g,new T.SphereGeometry(9,8,6),m,Math.sin(a)*r,24+k*3.2,Math.cos(a)*r);o.scale.set(1,.2,1.3);o.rotation.set(.5*Math.cos(a),a,0)}},
  tree:(g,i)=>{const m=M('#1f4a33',{roughness:.9});cyl(g,4,4,20,0,0,0,M('#5d3b1e'));for(let k=0;k<5;k++)mesh(g,new T.ConeGeometry(i.w/2*(1-k*.17),60,18),m,0,42+k*33,0);const cs=['#c93a3a','#d6b257','#8fb3c4'];for(let k=0;k<36;k++){const t=k/36,a=k*2.4,r=i.w/2*(.86-t*.78);mesh(g,new T.SphereGeometry(2.6,8,6),M(cs[k%3],{roughness:.25}),Math.sin(a)*r,26+t*160,Math.cos(a)*r)}mesh(g,new T.OctahedronGeometry(8),M('#c9ccd2'),0,i.h-7,0)},
  dogbed:(g,i)=>{const m=M(i.color||'#2f6f86',{roughness:.9});box(g,i.w-10,9,i.d-10,0,0,0,m);box(g,i.w,i.h,11,0,0,-i.d/2+5.5,m);for(const s of[-1,1])box(g,11,i.h-3,i.d-10,s*(i.w/2-5.5),0,3,m);box(g,i.w-20,12,9,0,0,i.d/2-5,m)},
  bike:(g,i)=>{const m=black();for(const s of[-1,1])box(g,i.w-8,5,6,0,0,s*(i.d/2-4),m);const f=cyl(g,20,20,6,0,24,8,M('#2d3034'));f.rotation.x=0;f.rotation.z=Math.PI/2;bar(g,3,i.h-20,0,(i.h-20)/2+4,18,m,'y');bar(g,3,70,0,45,-16,m,'y');box(g,18,6,26,0,80,-16,m);bar(g,1.6,40,0,i.h-14,18,m);box(g,22,14,2,0,i.h-10,20,m)},
  chair:(g,i)=>{const m=M('#c08d4c',{map:'wood',roughness:.5});for(const a of[-1,1]){box(g,4,45,4,a*(i.w/2-3),0,i.d/2-3,m);box(g,4,i.h,4,a*(i.w/2-3),0,-i.d/2+3,m)}box(g,i.w,5,i.d,0,43,0,black());box(g,i.w-6,8,2.5,0,i.h-9,-i.d/2+3,m);for(const x of[-12,-4,4,12])box(g,3,38,1.5,x,50,-i.d/2+3,m)},
  office:(g,i)=>{const m=M('#c9ccce'),k=M('#8b9094');for(let a=0;a<5;a++){const o=box(g,4,4,i.w/2,0,5,0,k);o.position.x=Math.sin(a*1.257)*i.w/4;o.position.z=Math.cos(a*1.257)*i.w/4;o.rotation.y=a*1.257}bar(g,2.5,36,0,26,0,k,'y');box(g,50,7,48,0,44,0,m);const b=box(g,46,52,4,0,56,-24,m);b.rotation.x=-.12;box(g,28,14,4,0,i.h-15,-29,m);for(const s of[-1,1])box(g,5,4,28,s*28,66,0,k)},
  cactus:(g,i)=>{cyl(g,15,11,24,0,0,0,M('#23272b'));const m=M('#2c5a38',{roughness:.8});for(const[x,z,r,h]of[[0,0,6,i.h-24],[-11,3,4.5,i.h*.6],[11,-2,4.5,i.h*.68]])cyl(g,r,r,h,x,22,z,m)},
  shade:(g,i)=>{const h=i.h-20;mesh(g,new T.CylinderGeometry(i.w/2*.84,i.w/2,h,36,1,true),M(i.color||'#235564',{side:2,roughness:.85}),0,h/2,0);bar(g,.4,20,0,h+10,0,black(),'y');mesh(g,new T.SphereGeometry(6,14,10),M('#fff',{emissive:0xfff0d5,emissiveIntensity:.8}),0,h/2,0)},
  towels:(g,i)=>{for(const[x,n]of[[-26,'#8d9296'],[-2,'#f1efe9'],[30,'#e9d9d2']])box(g,20,i.h,i.d*.4,x,0,i.d/2,M(n))},
 };
 const build=(i,c)=>{const g=new T.Group();(B[i.type]||B.box)(g,i,c);g.position.set(i.x,i.y,i.z);g.rotation.y=i.r*Math.PI/180;g.userData.id=i.id;return g};
 const room=(R,F,L,dw,door)=>{const g=new T.Group(),wm=M(F.wall,{roughness:.9}),add=(w,h,x,y,z,ry,rx,m,cast)=>{const o=new T.Mesh(new T.PlaneGeometry(w,h),m);o.position.set(x,y,z);o.rotation.set(rx,ry,0);o.receiveShadow=true;g.add(o);return o};
  const surf=(name,color,w,h,size,rough)=>{const t=tex[name].clone();t.needsUpdate=true;t.repeat.set(w/size,h/size);return new T.MeshStandardMaterial({color:new T.Color(color).convertSRGBToLinear(),map:t,roughness:rough})};
  add(R.W,R.D,R.W/2,0,R.D/2,0,-Math.PI/2,L==='open'||L==='dine'?surf('plank','#dcc198',R.W,R.D,120,.5):surf('mosaic',F.floor,R.W,R.D,50,.6));
  add(R.W,R.D,R.W/2,R.H,R.D/2,0,Math.PI/2,M('#e6e3de',{roughness:.95}));
  add(R.W,R.H,R.W/2,R.H/2,0,0,0,wm);

  /* Living side. Anything marked "cut" is hidden when you look in from above, like a dollhouse. */
  const lw=M('#cfcad3',{roughness:.9}),Z=R.D+12,E=Z+R.LD,open=L==='open'||L==='dine',a=!L?R.W:open?62:122,w=R.W-a,hd=R.H-25,cut=o=>{o.userData.cut=true;return o};
  add(a,R.H,a/2,R.H/2,R.D,Math.PI,0,wm);cut(box(g,a,R.H,11.9,a/2,0,R.D+6.05,lw));
  if(L){cut(box(g,w,25,11.9,a+w/2,hd,R.D+6.05,lw));if(L==='bar')box(g,w,90,12,a+w/2,0,R.D+6,lw)}
  const lam=(w,d,x,z)=>add(w,d,x,0,z,0,-Math.PI/2,surf('plank','#dcc198',w,d,120,.5)),lid=(w,d,x,z)=>add(w,d,x,R.H,z,0,Math.PI/2,M('#eceae6',{roughness:.95}));
  /* Desk side: from B (hall wall) to N (entrance and cupboard wall), out to x = X. */
  const B=Z-122,N=Math.min(B+R.AD,E-1),X=Math.max(R.AW,R.LW+1),mid=(p,q)=>(p+q)/2;
  for(const f of[lam,lid]){f(R.LW,R.LD,R.LW/2,mid(Z,E));f(X-R.W,122,mid(R.W,X),mid(B,Z));f(X-R.LW,N-Z,mid(R.LW,X),mid(Z,N));if(L)f(R.W,12,R.W/2,R.D+6)}
  add(R.LD,R.H,0,R.H/2,mid(Z,E),Math.PI/2,0,lw);add(E-N,R.H,R.LW,R.H/2,mid(N,E),-Math.PI/2,0,lw);add(R.LW,R.H,R.LW/2,R.H/2,E,Math.PI,0,lw);
  add(N-B,R.H,X,R.H/2,mid(B,N),-Math.PI/2,0,lw);add(X-R.LW,R.H,mid(R.LW,X),R.H/2,N,Math.PI,0,lw);cut(add(X-R.W,R.H,mid(R.W,X),R.H/2,B,0,0,lw));
  add(R.D,R.H,0,R.H/2,R.D/2,Math.PI/2,0,wm);
  /* Door wall, built around the doorway: kept, opened up or walled up. */
  const side=(p,q,lo,hi)=>{if(q-p<1||hi-lo<1)return;add(Math.min(q,R.D)-p,hi-lo,R.W,mid(lo,hi),mid(p,Math.min(q,R.D)),-Math.PI/2,0,wm);cut(box(g,8,hi-lo,q-p,R.W+4.05,lo,mid(p,q),lw))};
  if(dw==='close'||!door)side(0,Z,0,R.H);
  else{const p=Math.max(1,door.z-door.w/2-7),q=Math.min(R.D-3,door.z+door.w/2+7),t=dw==='open'?hd:Math.min(R.H,door.h+42);side(0,p,0,R.H);side(q,Z,0,R.H);side(p,q,t,R.H)}
  add(R.W,52,R.W/2,116,.4,0,0,surf('tile',F.tile,R.W,52,42,.45));add(R.D-58,52,.4,116,(R.D-58)/2,Math.PI/2,0,surf('tile',F.tile,R.D-58,52,42,.45));
  add(62,42,31,111,R.D-58.4,Math.PI,0,surf('tile',F.tile,62,42,42,.45));add(62,52,R.W-.4,111,31,-Math.PI/2,0,surf('tile',F.tile,62,42,42,.45)).scale.y=.8;
for(const[w,d,x,z]of[[R.W+16,R.D+16,R.W/2,R.D/2],[R.LW+16,R.LD+16,R.LW/2,Z+R.LD/2],[X-R.W+8,N-B+16,mid(R.W,X)+4,mid(B,N)]]){const s=new T.Mesh(new T.BoxGeometry(w,8,d),M('#083745'));s.position.set(x,-4.3,z);s.receiveShadow=true;g.add(s)}return g};
 return{build,room};
})();
