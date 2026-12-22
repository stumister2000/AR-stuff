{
const $=id=>document.getElementById(id),clone=o=>JSON.parse(JSON.stringify(o)),KEY='kitchen-planner-1';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fresh=()=>clone({room:ROOM,fin:FIN,items:START,applied:[],layout:'',doorway:'keep',v:3,clutter:true,swing:false});
/* Saved or pasted plans are untrusted: keep only known fields with sane values. */
const num=(v,a,b,d)=>Number.isFinite(+v)?Math.min(b,Math.max(a,+v)):d,hex=(v,d)=>/^#[0-9a-f]{6}$/i.test(v)?v:d;
const layouts=WALL_LAYOUTS,plan=()=>layouts(S.room).find(l=>l.k===S.layout),edge=()=>S.room.D+12+S.room.LD,back=()=>S.room.D-110,front=()=>Math.min(back()+S.room.AD,edge()-1);
function clean(s){if(!s||!Array.isArray(s.items))return null;const f=fresh();
 for(const[k,a,b]of[['W',150,800],['D',150,800],['H',200,400],['LW',240,1200],['LD',200,1200],['AW',300,1200],['AD',160,1200]])f.room[k]=num(s.room?.[k],a,b,ROOM[k]);
 for(const k in FIN)f.fin[k]=hex(s.fin?.[k],FIN[k]);
 f.applied=IDEAS.map(i=>i.k).filter(k=>s.applied?.includes?.(k));f.layout=layouts(f.room).some(l=>l.k===s.layout)?s.layout:'';f.doorway=['open','close'].includes(s.doorway)?s.doorway:'keep';f.clutter=s.clutter!==false;f.swing=!!s.swing;
 f.items=s.items.slice(0,300).map((i,n)=>{const o=I(String(i.id||'i'+n).slice(0,40),String(i.name||'Item').slice(0,80),String(i.type),num(i.x,-50,900,100),num(i.y,0,400,0),num(i.z,-50,900,100),num(i.w,.5,800,40),num(i.h,.5,400,40),num(i.d,.3,800,40),num(i.r,-360,360,0));
  if(i.mount==='wall')o.mount='wall';for(const k of['clutter','plinth','upper','flat'])if(i[k])o[k]=1;if(i.n)o.n=num(i.n,1,6,1);if(i.color)o.color=hex(i.color,'#cccccc');if(Object.hasOwn(P,i.sku||''))o.sku=i.sku;if(i.q)o.q=num(i.q,.1,1,1);if(s.v!==3&&i.was)Object.assign(o,{x:num(i.was.x,-50,900,o.x),y:num(i.was.y,0,400,o.y),z:num(i.was.z,-50,900,o.z),w:num(i.was.w,.5,800,o.w),h:num(i.was.h,.5,400,o.h),d:num(i.was.d,.3,800,o.d),r:num(i.was.r,-360,360,o.r)});else if(i.idea)o.idea=String(i.idea);if(i.was){o.was={};for(const k of['x','y','z','w','h','d','r'])o.was[k]=num(i.was[k],k==='r'?-360:k==='x'||k==='z'?-50:0,900,o[k])}return o});
 if(s.v!==3){f.again=f.layout;f.layout='';f.items=f.items.filter(i=>i.idea!=='layout');const dz=f.room.D-ROOM.D;for(const i of clone(LIVING)){if(f.items.some(o=>o.id===i.id)||(s.v===2&&!/^a-|chair[23]|shade2/.test(i.id)))continue;i.z+=dz;f.items.push(i)}}return f}
/* Plans saved before the living room existed get it added, then their layout is applied again. */
function adopt(p){const k=p.again;delete p.again;S=p;if(k)setLayout(k)}
let S=fresh(),sel=null,undo=[],redo=[],tab='layouts',cam='Overview';
const hidden=i=>(i.id==='door'&&S.doorway!=='keep')||(i.clutter&&!S.clutter)||plan()?.hide.includes(i.id)||S.applied.some(k=>IDEAS.find(d=>d.k===k).hide?.includes(i.id));
const item=()=>S.items.find(i=>i.id===sel);

/* scene */
const host=$('view'),canvas=document.createElement('canvas');let R3,scene,camera,orbit,world,helper,frame=0;
const groups=new Map();
function init3d(){
 R3=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});R3.setPixelRatio(Math.min(devicePixelRatio,2));R3.outputEncoding=THREE.sRGBEncoding;R3.shadowMap.enabled=true;R3.shadowMap.type=THREE.PCFSoftShadowMap;
 canvas.tabIndex=0;canvas.setAttribute('aria-label','3D kitchen. Arrow keys move the selected item.');host.prepend(canvas);
 scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(42,1,2,3000);
 scene.add(new THREE.HemisphereLight(0xffffff,0xb39a78,.62));const sun=new THREE.DirectionalLight(0xfff3df,.62);sun.position.set(660,760,980);sun.target.position.set(290,0,370);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-540,right:540,top:540,bottom:-540,near:50,far:2200});sun.shadow.bias=-.0006;sun.shadow.normalBias=.6;scene.add(sun,sun.target);
 const bulb=new THREE.PointLight(0xffffff,.28,600,1.2);bulb.position.set(120,215,140);scene.add(bulb);
 orbit=new THREE.OrbitControls(camera,canvas);orbit.enableDamping=false;orbit.maxDistance=2400;orbit.minDistance=5;orbit.addEventListener('change',draw);orbit.addEventListener('start',()=>{if(cam){cam='';cams()}});
 const ro=new ResizeObserver(()=>{const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;R3.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();if(cam)view(cam);draw()});ro.observe(host);
}
function draw(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;const{W,D,H,LW}=S.room,E=edge(),p=camera.position,above=p.y>=H;
 for(const[id,g]of groups){const i=S.items.find(o=>o.id===id);if(!i)continue;if(['spots','shade'].includes(i.type))g.visible=!above;
  else if(i.type==='door'||i.type==='glass')g.visible=!above||!((p.x>W&&i.x>W-15&&i.x<=W)||(i.id==='a-hall')||(i.x>LW&&p.z>i.z)||(p.z>D&&i.z>D-15&&i.z<=D));
  else if(i.type==='window')g.visible=p.z<E;else if(['l-frames','a-pics','a-alarm'].includes(id))g.visible=!above}
 world?.traverse(o=>{if(o.userData.cut)o.visible=!above});helper?.update();R3.render(scene,camera)})}
function free(o){o.traverse(m=>m.geometry?.dispose())}
function rebuild(){
 if(world){scene.remove(world);free(world)}world=new THREE.Group();groups.clear();world.add(Models.room(S.room,S.fin,S.layout,S.doorway,S.items.find(i=>i.id==='door')||START.find(i=>i.id==='door')));
 const c={fin:S.fin,applied:plan()?.full?[...S.applied,'door']:S.applied,brass:S.applied.includes('handles')};
 for(const i of S.items)if(!hidden(i)){const g=Models.build(i,c);groups.set(i.id,g);world.add(g)}
 const dr=S.items.find(i=>i.type==='door');
 if(S.swing&&dr&&!hidden(dr)){const o=new THREE.Mesh(new THREE.CircleGeometry(dr.w,40,0,Math.PI/2),new THREE.MeshBasicMaterial({color:0xffd23c,transparent:true,opacity:.6,side:2,depthWrite:false})),t=new THREE.Group();o.rotation.x=Math.PI/2;o.position.set(-dr.w/2,.8,0);t.add(o);t.position.set(dr.x,0,dr.z);t.rotation.y=dr.r*Math.PI/180;world.add(t)}
 scene.add(world);mark();draw()}
function mark(){if(helper){scene.remove(helper);helper.geometry.dispose()}helper=null;const g=groups.get(sel);if(g){helper=new THREE.BoxHelper(g,0xffd23c);helper.material.depthTest=false;helper.renderOrder=9;scene.add(helper)}draw()}
const VIEWS={
 Overview:()=>{const{AW}=S.room,E=edge(),k=Math.max(1,1.3/camera.aspect);return[[AW/2+330*k,800*k,E/2+690*k],[AW/2-20,30,E/2+5],42]},
 Kitchen:()=>{const{W,D,H}=S.room,k=Math.max(1,1.25/camera.aspect);return[[W/2+260*k,H*.55+275*k,D/2+390*k],[W/2-5,85,D/2-10],42]},
 Top:()=>{const{AW}=S.room,E=edge(),k=Math.max(1,.8/camera.aspect);return[[AW/2,1090*k,E/2+1],[AW/2,0,E/2],42]},
 'From the sofa':()=>[[100,128,edge()-95],[150,98,S.room.D-60],62],
 'From the desk':()=>[[S.room.AW-130,160,S.room.D+95],[S.room.W-60,100,S.room.D-60],64],
 'Living room':()=>[[S.room.LW-45,162,S.room.D+45],[95,85,edge()-90],68],
 'From the door':()=>[[S.room.W-22,160,S.room.D-25],[40,95,45],72],
 'From the hob':()=>[[130,158,75],[165,95,edge()-60],70],
 'Sink and fridge':()=>[[S.room.W-36,165,58],[50,92,225],74],
 'Hob wall':()=>[[S.room.W-55,155,S.room.D-28],[115,108,0],62],
 'Radiator wall':()=>[[38,165,120],[S.room.W,95,125],74]};
function view(n){const[p,t,f]=VIEWS[n]();cam=n;camera.fov=f;camera.updateProjectionMatrix();camera.position.set(...p);orbit.target.set(...t);orbit.update();cams();draw()}
function cams(){$('cams').innerHTML=Object.keys(VIEWS).map(n=>`<button aria-pressed="${n===cam}" data-v="${n}">${n}</button>`).join('')}

/* change + history */
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}window.claude?.hot?.snapshot?.(()=>({S,tab}))}
function change(fn){const b=JSON.stringify(S);fn();if(JSON.stringify(S)===b)return;undo.push(b);if(undo.length>80)undo.shift();redo=[];sync()}
function step(a,b){if(!a.length)return;b.push(JSON.stringify(S));S=JSON.parse(a.pop());sync()}
function sync(){const i=item();if(sel&&(!i||hidden(i)))sel=null;rebuild();save();ui()}
const extent=i=>{const a=i.r*Math.PI/180,c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a));return[(i.w*c+i.d*s)/2,(i.w*s+i.d*c)/2]};
function settle(i,snap){const[ex,ez]=extent(i),{W,D,H,LW,AW}=S.room,F=front(),fit=(v,e,a,m)=>{if(2*e>=m-a)return(a+m)/2;if(snap){if(v-e-a<5)return a+e;if(m-v-e<5)return m-e}return Math.min(m-e,Math.max(a+e,v))};
 i.z=+fit(Math.round(i.z),ez,i.x>W?back():0,i.x>LW?F:edge()).toFixed(1);const desk=i.x>W&&i.z<=D;i.x=+fit(Math.round(i.x),ex,desk?W+8:0,desk||(i.z>D&&i.z<F)?Math.max(AW,LW+1):i.z>D?LW:W).toFixed(1);i.y=+Math.max(0,Math.min(H-i.h,i.y)).toFixed(1)}
function overlaps(i){const[a,b]=extent(i),t=1.6;return S.items.filter(o=>{if(o===i||hidden(o))return false;const[c,d]=extent(o);return a+c-Math.abs(i.x-o.x)>t&&b+d-Math.abs(i.z-o.z)>t&&Math.min(i.y+i.h,o.y+o.h)-Math.max(i.y,o.y)>t})}
function toggle(k,on){const d=IDEAS.find(i=>i.k===k);if(on===S.applied.includes(k))return;if(on){S.applied.push(k);for(const a of d.add||[])if(!S.items.some(i=>i.id===a.id))S.items.push({...clone(a),idea:k});if(d.with)toggle(d.with,true)}else{S.applied=S.applied.filter(x=>x!==k);S.items=S.items.filter(i=>i.idea!==k)}}

function setLayout(k){const old=plan();if(old){S.items=S.items.filter(i=>i.idea!=='layout');for(const i of S.items)if(i.was){Object.assign(i,i.was);delete i.was}}
 S.layout=k||'';const n=plan();if(old||n)S.doorway=n?.dw||'keep';if(!n)return;for(const x of n.off)toggle(x,false);
 for(const[id,m]of Object.entries(n.move)){const i=S.items.find(o=>o.id===id);if(i){i.was={x:i.x,y:i.y,z:i.z,w:i.w,h:i.h,d:i.d,r:i.r};Object.assign(i,m)}}
 for(const a of n.add)S.items.push({...clone(a),idea:'layout'})}
/* pointer: first tap selects, a drag on the selected item moves it */
const ray=new THREE.Raycaster(),v2=new THREE.Vector2(),hit=new THREE.Vector3();let drag=null,down=null;
function aim(e){const b=canvas.getBoundingClientRect();v2.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);ray.setFromCamera(v2,camera)}
function under(e){aim(e);for(const h of ray.intersectObjects([...groups.values()].filter(g=>g.visible),true)){let o=h.object;while(o&&!o.userData.id)o=o.parent;if(o)return{id:o.userData.id,p:h.point}}return null}
function pointer(){
 canvas.addEventListener('pointerdown',e=>{if(!e.isPrimary){if(drag){const i=item();Object.assign(i,drag.from);place(i);drag=null}down=null;return}if(e.button)return;const u=under(e);down={x:e.clientX,y:e.clientY,id:u?.id};
  if(u&&u.id===sel){const i=item(),wall=i.mount==='wall',q=((Math.round(i.r/90)%4)+4)%4,n=!wall?new THREE.Vector3(0,1,0):q%2?new THREE.Vector3(1,0,0):new THREE.Vector3(0,0,1);
   drag={wall,q,plane:new THREE.Plane().setFromNormalAndCoplanarPoint(n,u.p),start:u.p.clone(),from:{x:i.x,y:i.y,z:i.z},before:JSON.stringify(S)};orbit.enabled=false;canvas.setPointerCapture(e.pointerId)}},true);
 canvas.addEventListener('pointermove',e=>{if(!drag||!e.isPrimary)return;if(Math.hypot(e.clientX-down.x,e.clientY-down.y)<4&&!drag.moved)return;aim(e);if(!ray.ray.intersectPlane(drag.plane,hit))return;drag.moved=true;const i=item(),f=drag.from,s=drag.start;if(drag.wall){i.y=Math.round(f.y+hit.y-s.y);if(drag.q%2)i.z=f.z+hit.z-s.z;else i.x=f.x+hit.x-s.x}else{i.x=f.x+hit.x-s.x;i.z=f.z+hit.z-s.z}settle(i,true);place(i);if(tab==='edit')form()});
 const up=e=>{orbit.enabled=true;if(drag?.moved){undo.push(drag.before);redo=[];drag=null;save();ui()}else if(down&&e.type==='pointerup'&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<6)pick(down.id||null);drag=null;down=null};
 canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);
 canvas.addEventListener('keydown',e=>{const k={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(k&&item()){e.preventDefault();const n=e.shiftKey?10:1;change(()=>{const i=item();i.x+=k[0]*n;i.z+=k[1]*n;settle(i)})}if(e.key==='Delete'||e.key==='Backspace')remove();if(e.key==='Escape')pick(null)});
}
function place(i){groups.get(i.id)?.position.set(i.x,i.y,i.z);draw()}
function pick(id){sel=id;mark();if(id)show('edit');else ui()}
function remove(){if(item())change(()=>{S.items=S.items.filter(i=>i.id!==sel)})}

/* panels */
function show(t){tab=t;for(const n of['layouts','ideas','edit','add','room']){$('p-'+n).hidden=n!==t;$('t-'+n).setAttribute('aria-selected',n===t)}ui()}
function basket(){const m={};for(const i of S.items)if(i.sku)m[i.sku]=(m[i.sku]||0)+(i.q||1);for(const k of S.applied)for(const[s,n]of IDEAS.find(d=>d.k===k).buy||[])m[s]=(m[s]||0)+n;return Object.entries(m).map(([k,n])=>({...P[k],q:Math.ceil(n)}))}
function cost(d){const m={};for(const a of d.add||[])if(a.sku)m[a.sku]=(m[a.sku]||0)+(a.q||1);for(const[s,n]of d.buy||[])m[s]=(m[s]||0)+n;return Object.entries(m)}
function ui(){
 const off=plan()?.off||[],LS=layouts(S.room);
 $('dway').innerHTML=[['keep','Keep it'],['open','Take it out'],['close','Wall it up']].map(([k,n])=>`<button data-d="${k}" aria-pressed="${S.doorway===k}"${plan()?.lock?' disabled':''}>${n}</button>`).join('');
 $('lays').innerHTML=LS.map(l=>{const c=cost(l),on=S.layout===l.k;return`<article class="idea"><div class="top"><h3>${l.t}</h3><b>${l.tag}</b></div><p>${l.s}</p><p><strong>You gain:</strong> ${l.g}</p><p><strong>The catch:</strong> ${l.l}</p><p class="chk">${l.c}</p><div class="row"><button data-l="${l.k}" aria-pressed="${on}" aria-label="${on?'Remove':'Show'}: ${l.t}">${on?'In the room':'Show it'}</button></div><p class="chk">IKEA parts drawn: €${c.reduce((a,[s,n])=>a+P[s].p*n,0)}. Building work is extra.</p></article>`}).join('');
 $('undo').disabled=!undo.length;$('redo').disabled=!redo.length;
 const b=basket();$('total').textContent='€'+b.reduce((a,i)=>a+i.p*i.q,0);
 $('shop').innerHTML=b.length?b.map(i=>`<tr><td><a href="${i.u}" target="_blank" rel="noopener" style="color:var(--act)">${esc(i.n)}</a>${i.q>1?' × '+i.q:''}</td><td>€${i.p*i.q}</td></tr>`).join(''):'<tr><td>Nothing yet. Switch on an idea.</td></tr>';
 $('presets').innerHTML=PRESETS.map(([n,k],j)=>`<button data-p="${j}" aria-pressed="${(q=>q.length===S.applied.length&&q.every(x=>S.applied.includes(x)))(k.filter(x=>!off.includes(x)))}">${n}</button>`).join('');
 const open=document.activeElement?.dataset?.i;
 $('ideas').innerHTML=IDEAS.map(d=>{const c=cost(d),on=S.applied.includes(d.k),e=c.reduce((a,[s,n])=>a+P[s].p*n,0),no=off.includes(d.k);return`<article class="idea"><div class="top"><h3>${d.t}</h3><b>${e?'€'+e:'No IKEA cost'}</b></div><p>${d.s}</p><p class="chk">${d.c}</p><div class="row"><button data-i="${d.k}" aria-pressed="${on}"${no?' disabled':''} aria-label="${on?'Remove':'Show'}: ${d.t}">${no?(d.k==='door'?'Already part of this layout':'Does not fit this layout'):on?'In the room':'Show it'}</button></div>${c.map(([s,n])=>`<div><a href="${P[s].u}" target="_blank" rel="noopener">${P[s].n}${n>1?' × '+n:''}</a></div>`).join('')}</article>`}).join('');
 if(open)document.querySelector(`[data-i="${open}"]`)?.focus();
 $('s-clutter').setAttribute('aria-pressed',S.clutter);$('s-swing').setAttribute('aria-pressed',S.swing);
 $('dims').innerHTML=[['W','Hob wall',150,800],['D','Sink wall',150,800],['H','Height',200,400],['LW','Living width',240,1200],['LD','Living length',200,1200],['AW','Desk side width',300,1200],['AD','Desk side depth',160,1200]].map(([k,n,a,z])=>`<label>${n}, cm<input id="r-${k}" type="number" min="${a}" max="${z}" value="${S.room[k]}"></label>`).join('');
 $('doorset').innerHTML=DOORS.map(([n,c])=>`<button data-c="${c}" aria-pressed="${c===S.fin.doors}">${n}</button>`).join('');
 $('fin').innerHTML=[['doors','Cupboards'],['top','Worktop'],['wall','Walls'],['tile','Tiles'],['floor','Floor']].map(([k,n])=>`<label>${n}<input id="f-${k}" type="color" value="${S.fin[k]}"></label>`).join('');
 const vis=S.items.filter(i=>!hidden(i)).sort((a,z)=>a.name.localeCompare(z.name));$('pick').innerHTML='<option value="">Choose an item</option>'+vis.map(i=>`<option value="${esc(i.id)}"${i.id===sel?' selected':''}>${esc(i.name)}</option>`).join('');form();
}
function form(){const i=item(),f=$('form');if(!i){f.innerHTML='<p style="margin-top:14px">Tap anything in the room, or choose it from the list. You can then move, turn, resize, recolour, copy or delete it.</p>';return}
 const o=overlaps(i).filter(x=>!(x.id==='b-corner'&&/^top|^b-/.test(i.id))),F=[['w','Width'],['h','Height'],['d','Depth'],['x','From sink wall'],['z','From hob wall'],['y','Off the floor']];
 const paint=i.color!==undefined;
 f.innerHTML=`<label style="margin-top:10px">Name<input id="e-name" maxlength="80" value="${esc(i.name)}"></label><div class="g3">${F.map(([k,n])=>`<label>${n}<input id="e-${k}" type="number" step="1" value="${+i[k].toFixed(1)}"></label>`).join('')}</div><p class="dim">Centimetres. Distances from walls are to the item's centre.</p>${paint?`<label>Colour<input id="e-color" type="color" value="${i.color}"></label>`:''}<div class="pad"><button data-a="tl">Turn left</button><button data-a="tr">Turn right</button><button data-a="floor">To floor</button><button data-a="copy">Duplicate</button><button data-a="del">Delete</button><button data-a="none">Done</button></div>${o.length?`<p class="warn" role="status">Overlaps ${o.slice(0,3).map(x=>esc(x.name)).join(', ')}${o.length>3?' and '+(o.length-3)+' more':''}.</p>`:''}`}
function events(){
 $('undo').onclick=()=>step(undo,redo);$('redo').onclick=()=>step(redo,undo);
 addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&!/INPUT|SELECT/.test(e.target.tagName)){e.preventDefault();e.shiftKey?step(redo,undo):step(undo,redo)}});
 $('cams').onclick=e=>{const n=e.target.dataset.v;if(n)view(n)};
 $('tabs').onclick=e=>{const b=e.target.closest('button');if(b)show(b.id.slice(2))};
 $('presets').onclick=e=>{const j=e.target.dataset.p;if(j!=null)change(()=>{const k=PRESETS[j][1];for(const d of IDEAS)if(!k.includes(d.k))toggle(d.k,false);for(const x of k)if(!plan()?.off.includes(x))toggle(x,true)})};
 $('ideas').onclick=e=>{const k=e.target.dataset.i;if(k)change(()=>toggle(k,!S.applied.includes(k)))};
 $('lays').onclick=e=>{const k=e.target.dataset.l;if(!k)return;change(()=>setLayout(S.layout===k?'':k));document.querySelector(`[data-l="${k}"]`)?.focus();if(world)view(VIEWS[cam]?cam:'Overview')};
 $('dway').onclick=e=>{const k=e.target.dataset.d;if(k){change(()=>S.doorway=k);document.querySelector(`[data-d="${k}"]`)?.focus()}};
 $('pick').onchange=e=>pick(e.target.value||null);
 $('form').onchange=e=>{const k=e.target.id.slice(2),v=e.target.value;change(()=>{const i=item();if(k==='name')i.name=v.trim()||i.name;else if(k==='color')i.color=v;else if(Number.isFinite(parseFloat(v))){const n=parseFloat(v);if('whd'.includes(k))i[k]=Math.min(800,Math.max(1,n));else{i[k]=n;settle(i)}}});form()};
 $('form').onclick=e=>{const a=e.target.dataset.a;if(!a)return;if(a==='del')return remove();if(a==='none')return pick(null);change(()=>{const i=item();if(a==='tl'||a==='tr'){i.r=((i.r+(a==='tl'?1:-1)*(i.mount?90:15))%360+360)%360;if(i.mount){const{W,D}=S.room;const n=i.x>W&&i.z<front();if(i.r===0)i.z=(n?back():i.z>D?D+12:0)+i.d/2;if(i.r===180)i.z=(n&&i.x>S.room.LW?front():i.z>D?edge():D)-i.d/2;if(i.r===90)i.x=(i.x>W&&i.z<=D?W+8:0)+i.d/2;if(i.r===270)i.x=(n?S.room.AW:i.z>D?S.room.LW:W)-i.d/2}settle(i)}if(a==='floor')i.y=0;if(a==='copy'){const n={...clone(i),id:'c'+Date.now().toString(36),name:i.name+' copy',x:i.x+10,z:i.z+10};delete n.idea;settle(n);S.items.push(n);sel=n.id}})};
 $('cat').innerHTML=CAT.map(([n,,w,h,d,,o],j)=>`<button class="add" data-n="${j}"><span>${n}<br><span class="dim">${w} × ${d} × ${h} cm</span></span><b>${o.sku?'€'+P[o.sku].p:''}</b></button>`).join('');
 $('cat').onclick=e=>{const b=e.target.closest('[data-n]');if(!b)return;const[n,t,w,h,d,y,o]=CAT[b.dataset.n],id='a'+Date.now().toString(36);change(()=>{const wall=o.mount;S.items.push(I(id,n,t,wall?S.room.W-d/2:150,y,wall?110:165,w,h,d,wall?270:0,{...o}))});pick(id)};
 $('dims').onchange=e=>{const k=e.target.id.slice(2),v=Math.min(+e.target.max,Math.max(+e.target.min,+e.target.value||ROOM[k]));change(()=>{const lay=S.layout,dw=S.doorway;setLayout('');const d=v-S.room[k],{W:W0,D:D0,LW:L0}=S.room,F0=front(),ax=k.endsWith('W')?'x':'z',old=k==='LD'?edge():k==='AD'?F0:S.room[k],desk=i=>i.x>W0&&i.z<F0;
  const skip=i=>({W:i.z>D0||(i.x>W0&&i.id!=='a-hall'),LW:i.z<=F0,LD:i.z<=D0||(i.x>L0&&i.z<=F0),AW:!desk(i),AD:i.x<=L0||i.z>F0})[k];S.room[k]=v;if(k!=='H')for(const i of S.items){if(skip(i))continue;const ex=extent(i)[ax==='x'?0:1],far=i[ax]+ex>old-4||(k==='D'&&i.x>W0);if(!far&&!(k==='D'&&['top-sink','bay-end'].includes(i.id)))continue;if(i.type==='worktop'&&i[ax]-ex<old/2&&ex>70){i.w=Math.max(20,i.w+d);i[ax]+=d/2}else i[ax]+=d}else for(const i of S.items)if(['pier','hood'].includes(i.type))i.h=v-i.y;else if(i.type==='spots')i.y=v-i.h;setLayout(lay);S.doorway=dw});ui()};
 $('doorset').onclick=e=>{const c=e.target.dataset.c;if(c)change(()=>S.fin.doors=c)};
 $('fin').onchange=e=>change(()=>S.fin[e.target.id.slice(2)]=e.target.value);
 $('s-clutter').onclick=()=>change(()=>S.clutter=!S.clutter);$('s-swing').onclick=()=>change(()=>S.swing=!S.swing);
 $('reset').onclick=()=>{change(()=>S=fresh());$('msg').textContent='Back to the kitchen in your photos. Undo brings your version back.'};
 $('copy').onclick=async()=>{try{await navigator.clipboard.writeText(JSON.stringify(S));$('msg').textContent='Plan copied.'}catch(e){$('paste').value=JSON.stringify(S);$('paste').select();$('msg').textContent='Copy was blocked. The plan is in the box: copy it from there.'}};
 $('paste').onchange=e=>{let p=null;try{p=clean(JSON.parse(e.target.value))}catch(x){}if(p){change(()=>adopt(p));e.target.value='';$('msg').textContent='Plan loaded.'}else $('msg').textContent='That is not a plan copied from here.'};
}
function start(d){let s=null;try{s=clean(d?.S||JSON.parse(localStorage.getItem(KEY)))}catch(e){}if(s)adopt(s);
 try{init3d()}catch(e){$('load').textContent='This browser could not start 3D graphics. The ideas and shopping list still work.';rebuild=mark=draw=()=>{};view=()=>{};events();show('layouts');return}
 pointer();events();rebuild();view('Overview');show(['layouts','ideas','edit','add','room'].includes(d?.tab)?d.tab:'layouts');$('load').remove();save()}
if(!window.THREE||!THREE.OrbitControls)$('load').textContent='The 3D library did not load. Check the connection and reload.';
else if(window.claude?.hot?.ready)window.claude.hot.ready(start);else start(window.claude?.hot?.data);
}
