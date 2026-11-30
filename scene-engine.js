// Declarative animation graph: no generated JavaScript is executed.
(function(){
const palettes={day:['#cce8f4','#f2d4ad','#4d8b9b','#f5af51'],night:['#101e37','#26394d','#477a91','#fcce76'],warm:['#eec8a1','#8e5949','#495b70','#e8ad58'],cool:['#dce9ef','#a4b8bf','#406779','#e9a047'],dramatic:['#192533','#334a58','#a26456','#eebe6a']};
const safe=(v,d=0)=>Number.isFinite(+v)?Math.max(-3000,Math.min(3000,+v)):d;
const color=(v,d)=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)?v:d;
function rr(g,x,y,w,h,r,fill,stroke){g.beginPath();g.roundRect(x,y,w,h,Math.min(r,w/2,h/2));g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=3;g.stroke()}}
function ellipse(g,x,y,rx,ry,fill,stroke){g.beginPath();g.ellipse(x,y,Math.max(1,rx),Math.max(1,ry),0,0,Math.PI*2);g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=3;g.stroke()}}
function line(g,pts,stroke,width=4){g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.lineCap='round';g.lineJoin='round';g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}
function polygon(g,pts,fill){g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=fill;g.fill()}
function human(g,w,h,o,t){
 const scale=Math.min(w/155,h/300),ink='#293845',skin=color(o.secondary,'#f0bc91'),shirt=color(o.color,'#d87560'),walk=o.motion==='walk',gesture=o.motion==='gesture';
 g.save();g.scale(scale,scale);
 const sway=walk?Math.sin(t*7):0,bob=walk?Math.abs(sway)*4:Math.sin(t*2)*1.3;
 const hip=[0,53+bob],leftShoulder=[-40,-24+bob],rightShoulder=[40,-24+bob];
 const leftElbow=[-57,15+bob],rightElbow=gesture?[67,-20+bob]:[59,15+bob];
 const leftHand=[-51+8*sway,55+bob],rightHand=gesture?[91,-28+Math.sin(t*3)*9+bob]:[52-8*sway,55+bob];
 const leftKnee=[-26+25*sway,96],rightKnee=[26-25*sway,96],leftFoot=[-33+33*sway,141],rightFoot=[33-33*sway,141];
 ellipse(g,0,147,61,12,'#00000025');
 function limb(a,b,c,width,fill){line(g,[a,b,c],ink,width+4);line(g,[a,b,c],fill,width);ellipse(g,b[0],b[1],width/2,width/2,fill)}
 limb([hip[0]-19,hip[1]],leftKnee,leftFoot,22,'#526579');limb([hip[0]+19,hip[1]],rightKnee,rightFoot,22,'#526579');
 rr(g,leftFoot[0]-16,leftFoot[1]-5,31,13,6,ink);rr(g,rightFoot[0]-16,rightFoot[1]-5,31,13,6,ink);
 limb(leftShoulder,leftElbow,leftHand,17,shirt);limb(rightShoulder,rightElbow,rightHand,17,shirt);
 rr(g,-49,-48+bob,98,112,25,shirt,ink);rr(g,-13,-71+bob,26,30,8,skin);
 ellipse(g,0,-99+bob,42,47,skin,ink);ellipse(g,-43,-98+bob,7,11,skin);ellipse(g,43,-98+bob,7,11,skin);
 g.beginPath();g.arc(0,-106+bob,43,Math.PI,Math.PI*2);g.fillStyle='#3a302f';g.fill();
 ellipse(g,-15,-99+bob,4,6,ink);ellipse(g,15,-99+bob,4,6,ink);line(g,[[-12,-78+bob],[0,-74+bob],[12,-78+bob]],ink,3);
 ellipse(g,leftHand[0],leftHand[1],11,12,skin,ink);ellipse(g,rightHand[0],rightHand[1],11,12,skin,ink);
 if(o.held){const item={...o.held,x:rightHand[0]+5,y:rightHand[1]-7,w:Math.min(44,o.held.w/scale),h:Math.min(68,o.held.h/scale),motion:'none'};object(g,item,0,['#dce9ef','#a4b8bf','#406779','#e9a047'])}
 g.restore()
}function backdrop(g,p,bg,t){const [sky,ground,accent]=p;let grad=g.createLinearGradient(0,0,0,720);grad.addColorStop(0,sky);grad.addColorStop(1,ground);g.fillStyle=grad;g.fillRect(0,0,1280,720);
 if(['shop','office','home','hospital','station','school'].includes(bg)){g.fillStyle=ground;g.fillRect(0,465,1280,255);for(let x=0;x<1280;x+=160)line(g,[[x,465],[640+(x-640)*1.6,720]],'#ffffff30',2);line(g,[[0,465],[1280,465]],'#ffffff55',5);rr(g,75,58,270,310,12,'#eaf3f4',accent);line(g,[[210,61],[210,366]],accent,6);line(g,[[75,210],[345,210]],accent,6);
 if(bg==='shop'){for(let x of [420,780,1040]){rr(g,x,115,185,340,8,'#57493f');for(let y of [150,230,310,390]){for(let j=0;j<5;j++)rr(g,x+10+j*33,y,24,42,4,[p[3],'#ba7163','#75a799'][j%3]);rr(g,x,y+45,185,9,3,'#e0b58e')}}}else{rr(g,900,100,230,285,8,'#d5e4e8',accent);rr(g,925,125,180,235,4,sky)}
 }else if(bg==='forest'||bg==='desert'){polygon(g,[[0,470],[200,270],[370,460],[680,180],[950,470],[1150,290],[1280,460],[1280,720],[0,720]],accent);g.fillStyle=ground;g.fillRect(0,490,1280,230);if(bg==='forest')for(let k=0;k<8;k++){let x=k*175+45;rr(g,x,260,22,250,2,'#72513f');polygon(g,[[x-85,350],[x+11,115],[x+100,350]],'#416f63');polygon(g,[[x-100,440],[x+11,200],[x+120,440]],'#315f51')}}
 else if(bg==='space'||bg==='map'||bg==='abstract'){for(let i=0;i<70;i++){let x=(i*223+29)%1280,y=(i*137)%720;ellipse(g,x,y,1+i%3,1+i%3,'#ffffff77')}if(bg==='map'){ellipse(g,640,335,235,235,'#488da9');for(let a of [-140,0,140]){g.beginPath();g.ellipse(640+a*.3,335,Math.max(25,235-Math.abs(a)),235,0,0,7);g.strokeStyle='#ffffff55';g.stroke()}for(let y of [220,335,450])line(g,[[430,y],[850,y]],'#ffffff55',2);polygon(g,[[478,230],[570,180],[625,240],[594,305],[523,301],[540,395],[475,345]],'#7fa36c');polygon(g,[[670,205],[782,188],[838,277],[740,333],[755,420],[692,485],[650,365]],'#7fa36c')}}
 else {for(let i=0;i<10;i++){let x=i*145-30,y=150+((i*57)%220);rr(g,x,y,125,480-y,4,accent);for(let r=y+22;r<465;r+=48)for(let c=0;c<3;c++)rr(g,x+14+c*35,r,19,25,2,sky)}g.fillStyle=ground;g.fillRect(0,490,1280,230);line(g,[[0,550],[1280,550]],'#ffffff77',5)}
}
function object(g,o,t,p){let w=Math.max(8,safe(o.w,100)),h=Math.max(8,safe(o.h,100)),x=safe(o.x,640),y=safe(o.y,360),m=o.motion||'none',speed=Number.isFinite(+o.speed)?Math.max(.2,Math.min(3,+o.speed)):1,ph=t*speed;let dx=0,dy=0,rot=0,scale=1,alpha=1;if(m==='walk'||m==='slide')dx=Math.sin(ph*.9)*Math.min(145,w*.65);if(m==='float')dy=Math.sin(ph*2)*20;if(m==='shake')dx=Math.sin(ph*13)*7;if(m==='spin')rot=ph*1.7;if(m==='pulse')scale=1+Math.sin(ph*3)*.07;if(m==='appear')alpha=Math.min(1,Math.max(0,ph*1.5));if(m==='blink')alpha=.35+.65*(.5+.5*Math.sin(ph*4));g.save();g.translate(x+dx,y+dy);g.rotate(rot);g.scale(scale,scale);g.globalAlpha=alpha;const c=color(o.color,p[3]),d=color(o.secondary,'#eaf1ee'),ink='#263747';const k=o.kind;
 if(k==='person'){human(g,w,h,o,ph)}
 else if(k==='phone'||k==='terminal'||k==='monitor'){rr(g,-w/2,-h/2,w,h,Math.min(18,w*.09),ink);rr(g,-w*.42,-h*.42,w*.84,h*.73,6,d);if(k==='phone'){ellipse(g,0,h*.41,4,4,'#8b9eaa')}if(k==='terminal')for(let r=0;r<2;r++)for(let j=0;j<3;j++)rr(g,-w*.35+j*w*.23,h*.25+r*h*.08,w*.17,h*.055,2,c);if(k==='monitor'){rr(g,-w*.05,h*.48,w*.1,h*.2,2,ink);rr(g,-w*.24,h*.65,w*.48,h*.055,3,ink)}g.strokeStyle=c;g.lineWidth=Math.max(3,w*.035);g.beginPath();g.arc(0,-h*.09,Math.min(w,h)*.13,ph*2,ph*2+4.5);g.stroke()}
 else if(k==='coin'){ellipse(g,0,0,w/2,h/2,c,ink);ellipse(g,0,0,w*.36,h*.36,'#e5a94e');line(g,[[0,-h*.24],[0,h*.24]],'#75542e',3)}
 else if(k==='bread'){rr(g,-w/2,-h/2,w,h,h/2,'#bd783e',ink);for(let a=-1;a<=1;a++)line(g,[[a*w*.23-8,-h*.28],[a*w*.23+8,h*.12]],'#f1d29e',5)}
 else if(k==='table'||k==='counter'){rr(g,-w/2,-h/2,w,h*.20,5,c,ink);rr(g,-w*.44,-h*.30,w*.1,h*.8,3,ink);rr(g,w*.34,-h*.3,w*.1,h*.8,3,ink);if(k==='counter')rr(g,-w*.43,-h*.24,w*.86,h*.68,3,d,ink)}
 else if(k==='bus'||k==='car'){rr(g,-w/2,-h*.35,w,h*.64,20,c,ink);for(let a=-1;a<=1;a++)rr(g,a*w*.25-w*.11,-h*.26,w*.2,h*.25,6,d,ink);ellipse(g,-w*.3,h*.28,h*.19,h*.19,ink);ellipse(g,w*.3,h*.28,h*.19,h*.19,ink);ellipse(g,-w*.3,h*.28,h*.09,h*.09,'#d9e3e8');ellipse(g,w*.3,h*.28,h*.09,h*.09,'#d9e3e8')}
 else if(k==='clock'){ellipse(g,0,0,w/2,h/2,d,ink);for(let i=0;i<12;i++){let a=i*Math.PI/6;ellipse(g,Math.sin(a)*w*.40,Math.cos(a)*h*.40,3,3,ink)}line(g,[[0,0],[Math.sin(ph)*w*.33,-Math.cos(ph)*h*.33]],ink,5);line(g,[[0,0],[w*.14,-h*.19]],c,6)}
 else if(k==='wifi'){for(let i=1;i<=3;i++){g.beginPath();g.arc(0,h*.28,i*w*.15,Math.PI*1.23,Math.PI*1.77);g.strokeStyle=c;g.lineWidth=Math.max(4,w*.05);g.stroke()}ellipse(g,0,h*.28,w*.06,w*.06,c)}
 else if(k==='globe'){ellipse(g,0,0,w/2,h/2,'#3c91bd',ink);for(let r of [-.25,0,.25])line(g,[[-w*.43,h*r],[w*.43,h*r]],'#bce0e7',2);polygon(g,[[-w*.33,-h*.2],[-w*.05,-h*.4],[w*.08,-h*.02],[-w*.12,h*.1],[-w*.28,h*.3]],'#91b779');polygon(g,[[w*.18,-h*.3],[w*.4,-h*.1],[w*.2,h*.35],[w*.08,h*.1]],'#91b779')}
 else if(k==='arrow'){polygon(g,[[-w/2,-h*.16],[w*.15,-h*.16],[w*.15,-h/2],[w/2,0],[w*.15,h/2],[w*.15,h*.16],[-w/2,h*.16]],c)}
 else if(k==='tree'){rr(g,-w*.09,0,w*.18,h*.5,3,'#72513f');ellipse(g,0,-h*.17,w/2,h*.42,c,ink)}
 else if(k==='circle')ellipse(g,0,0,w/2,h/2,c);
 else if(k==='line')line(g,[[-w/2,-h/2],[w/2,h/2]],c,Math.min(25,Math.max(3,h*.1)));
 else if(k==='triangle')polygon(g,[[0,-h/2],[w/2,h/2],[-w/2,h/2]],c);
 else if(k==='label'){g.font='bold '+Math.max(15,Math.min(52,h))+'px Segoe UI';g.fillStyle=c;g.textAlign='center';g.fillText(String(o.label||'').slice(0,55),0,0,w)}
 else {rr(g,-w/2,-h/2,w,h,8,c,ink);if(o.label){g.font='bold '+Math.max(14,Math.min(30,h*.16))+'px Segoe UI';g.fillStyle=ink;g.textAlign='center';g.fillText(String(o.label).slice(0,35),0,5,w*.9)}}
 g.restore();
}
function fallback(s,i){const q=String(s.visual+' '+s.setting+' '+s.subject+' '+s.narration).toLowerCase();let bg=/магазин|касс|shop|store|хлеб/.test(q)?'shop':/автобус|станци|bus|station/.test(q)?'station':/лес|forest|tree/.test(q)?'forest':/мир|планет|глобус|world|globe/.test(q)?'map':/комнат|дом|home|room/.test(q)?'home':/телефон|phone|интернет/.test(q)?'office':'city';const items=[];const put=(kind,x,y,w,h,motion='none',color='#e5aa62')=>items.push({kind,x,y,w,h,motion,color,secondary:'#e5eef0',speed:1,label:''});if(bg==='map'){put('globe',820,310,370,370,'pulse');put('phone',410,370,180,300,'shake');put('wifi',820,300,150,150,'blink','#d87560')}else if(bg==='shop'){put('counter',750,480,470,215);put('person',860,350,160,300,'gesture','#659e9e');put('person',330,385,160,300,'gesture','#d87560');put('terminal',620,355,110,110,'pulse');put('bread',725,385,145,62);put('coin',500,380,55,55,'spin')}else if(bg==='station'){put('bus',820,440,570,260,'slide','#e3a84e');put('person',240,420,150,280,'gesture');put('phone',430,360,105,190,'pulse')}else{put('person',350,388,180,330,'gesture',i%2?'#709ca9':'#cd795f');if(/телефон|phone|интернет/.test(q))put('phone',790,340,220,380,'pulse');else if(/час|clock/.test(q))put('clock',790,330,280,280,'pulse');else put('rect',820,345,300,200,'float','#96b4b0')}
return {background:bg,palette:['day','warm','cool','night'][i%4],camera:i%2?'pan':'push',objects:items}}
window.FrameForgeScene={draw(g,s,t,i){const d=s.design&&Array.isArray(s.design.objects)&&s.design.objects.length?s.design:fallback(s,i);const p=palettes[d.palette]||palettes.day;g.save();g.fillStyle=p[0];g.fillRect(0,0,1280,720);const z=d.camera==='push'?1+.045*Math.min(1,t/6):d.camera==='pan'?1.035:1;g.translate(640,360);g.scale(z,z);g.translate(-640+(d.camera==='pan'?Math.sin(t*.35)*14:0),-360);backdrop(g,p,d.background,t);const objects=d.objects.slice(0,48).filter(o=>o&&typeof o.kind==='string');const linked=new Map(),used=new Set();
for(const person of objects.filter(o=>o.kind==='person'&&o.motion==='gesture')){
 const candidates=objects.filter(o=>['phone','coin','bread'].includes(o.kind)&&!used.has(o)&&Math.abs(safe(o.x)-safe(person.x))<Math.max(100,safe(person.w)*.8)&&Math.abs(safe(o.y)-safe(person.y))<Math.max(100,safe(person.h)*.6)&&safe(o.w)<safe(person.w)*.65);
 if(candidates.length){const item=candidates[0];linked.set(person,item);used.add(item)}
}
for(const o of objects){if(used.has(o))continue;object(g,linked.has(o)?{...o,held:linked.get(o)}:o,t,p)}g.restore()},fallback,validate(s){const d=s.design;if(!d||!Array.isArray(d.objects)||!d.objects.length)return ['Нет AI-композиции'];const warnings=[];for(const o of d.objects){if(!o||!Number.isFinite(o.x)||!Number.isFinite(o.y)||!Number.isFinite(o.w)||!Number.isFinite(o.h)||o.w<=0||o.h<=0){warnings.push('Некорректные размеры объекта');continue}if(o.x+o.w/2<0||o.x-o.w/2>1280||o.y+o.h/2<0||o.y-o.h/2>720)warnings.push('Объект вне кадра: '+o.kind);if(o.kind==='person'&&(o.w<35||o.h<70))warnings.push('Персонаж слишком мал');if(o.kind==='person'&&o.motion==='spin')warnings.push('Некорректное движение персонажа') }return [...new Set(warnings)]}};
})();

