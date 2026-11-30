const $=id=>document.getElementById(id), cfg={}, styles=[['2D мультфильм','🎨','#426a60'],['Комикс','◈','#a66c34'],['Контурный','♙','#536477'],['Хоррор','☾','#3c344f'],['Инфографика','▥','#326b8b'],['Блочный герой','▣','#935b57']];
let chosen=styles[0][0],jobs=JSON.parse(localStorage.getItem('ffjobs')||'[]'),assets=JSON.parse(localStorage.getItem('ffassets')||'[]'),competitors=[],current=null,selected=0,busy=false;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function toast(s){$('toast').textContent=s;$('toast').style.display='block';setTimeout(()=>$('toast').style.display='none',4500)}
function persist(){try{localStorage.setItem('ffjobs',JSON.stringify(jobs));localStorage.setItem('ffassets',JSON.stringify(assets))}catch{toast('Хранилище заполнено')}$('count').textContent=jobs.length;list()}
function page(id){document.querySelectorAll('.page').forEach(e=>e.classList.toggle('hidden',e.id!==id));document.querySelectorAll('nav button').forEach(e=>e.classList.toggle('active',e.dataset.page===id));$('crumb').textContent=document.querySelector('nav button[data-page="'+id+'"]')?.textContent.trim()||'Редактор';list()}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>page(b.dataset.page));
function styleList(){$('styles').innerHTML=styles.map(([n,i,c])=>'<button class="style '+(n===chosen?'selected':'')+'" data-style="'+esc(n)+'"><div class="swatch" style="background:'+c+'">'+i+'</div>'+esc(n)+'</button>').join('');document.querySelectorAll('.style').forEach(b=>b.onclick=()=>{chosen=b.dataset.style;styleList()})}
styleList();
const steps=[['✦','Идея и сценарий','Зацепка, главы, концовка'],['▧','Раскадровка','Текст → отдельная сцена'],['♫','Озвучка','Windows / ElevenLabs'],['◈','2D-анимация','Графика на компьютере'],['✓','Проверка','Редактирование кадров'],['▶','Сборка','Видео, обложки, описание']];
$('pipeline').innerHTML=steps.map(([i,t,d])=>'<div class="pipelineitem"><div class="icon">'+i+'</div><div><b>'+t+'</b><small>'+d+'</small></div></div>').join('');
function showSettings(data){Object.assign(cfg,data);serverVersion.textContent=data.version===9?'Сервер v9 · актуальная версия':'Старая версия сервера · требуется перезапуск';for(const k of ['openai','youtube','eleven']){$(k).value='';$(k).placeholder=cfg[k]?'Ключ сохранён (введите новый для замены)':'Введите API ключ';$('status-'+k).textContent=cfg[k]?'Ключ сохранён · проверьте подключение':'Не подключено'}for(const k of ['scriptProvider','provider','gender','voiceId'])$(k).value=cfg[k]||''}
async function saveSettings(){const data={};for(const k of ['openai','youtube','scriptProvider','provider','gender','eleven','voiceId'])data[k]=$(k).value;showSettings(await api('/api/settings',data))}
$('save').onclick=async()=>{try{await saveSettings();toast('Настройки сохранены')}catch(e){toast(e.message)}};
document.querySelectorAll('[data-test]').forEach(b=>b.onclick=async()=>{const k=b.dataset.test;b.disabled=true;try{await saveSettings();$('status-'+k).textContent='Проверяем…';await api('/api/test',{service:k});$('status-'+k).textContent='✓ Подключение работает'}catch(e){$('status-'+k).textContent='Ошибка: '+e.message}finally{b.disabled=false}});
let voices=[];
$('voices').onclick=async()=>{try{await saveSettings();voices=await api('/api/voices',{});$('voicePicker').innerHTML='<option value="">Выберите голос</option>'+voices.map(v=>'<option value="'+esc(v.id)+'">'+esc(v.name)+'</option>').join('');$('voicePicker').value=cfg.voiceId||'';toast('Загружено голосов: '+voices.length)}catch(e){toast(e.message)}};
$('voicePicker').onchange=()=>{const v=voices.find(v=>v.id===$('voicePicker').value);if(!v)return;$('voiceId').value=v.id;const a=$('voicePreview');if(v.preview){a.src=v.preview;a.hidden=false}else a.hidden=true;saveSettings().then(()=>toast('Голос сохранён: '+v.name)).catch(e=>toast(e.message))};
$('voiceTest').onclick=async()=>{try{await saveSettings();const b=await api('/api/voice',{text:'Привет! Это тест озвучки вашей видеостудии.'},true);const a=$('voicePreview');a.src=URL.createObjectURL(b);a.hidden=false;await a.play()}catch(e){toast(e.message)}};
fetch('/api/settings').then(r=>{if(!r.ok)throw Error();return r.json()}).then(showSettings).catch(()=>toast('Сервер недоступен. Запустите start.bat.'));
async function api(url,p,blob=false){const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(p)});if(!r.ok){const error=(await r.json()).error;if(error==='Unknown service')throw Error('Запущена старая версия сервера. Закройте старое окно FrameForge и запустите FrameForge-START.cmd.');throw Error(error)}return blob?r.blob():r.json()}
$('search').onclick=async()=>{try{$('results').textContent='Поиск…';competitors=await api('/api/trends',{query:$('query').value,});$('results').innerHTML=competitors.map((v,i)=>'<article class="card"><img src="'+esc(v.image)+'"><h3>'+esc(v.title)+'</h3><p>'+esc(v.channel)+' · '+v.views.toLocaleString('ru')+' просмотров</p><a target="_blank" rel="noopener" href="https://www.youtube.com/watch?v='+esc(v.id)+'">Открыть YouTube</a><br><button class="secondary" data-use="'+i+'">Идея для своего видео</button></article>').join('')||'Ничего не найдено';document.querySelectorAll('[data-use]').forEach(b=>b.onclick=()=>{$('topic').value='Оригинальный ролик на тему: '+competitors[b.dataset.use].title;page('create')})}catch(e){$('results').textContent=e.message}};
function demo(topic){return {title:topic,description:'Тестовый ролик. Замените текст на собственный сценарий.',analysis:'Тестовый шаблон без AI и без фактического исследования.',covers:[topic,'Что стоит за этой историей?'],scenes:[{chapter:'Зацепка',narration:'Представьте: '+topic+'. Что будет дальше?',visual:'Герой смотрит на горизонт',setting:'город',subject:'герой'},{chapter:'Развитие',narration:'Давайте рассмотрим эту ситуацию с разных сторон. Какие детали могут оказаться важными?',visual:'Герой изучает карту и часы',setting:'комната',subject:'карта'},{chapter:'Финал',narration:'А как вы думаете, чем закончится эта история? Поделитесь своим мнением.',visual:'Герой задаёт вопрос зрителю',setting:'город',subject:'герой'}]}}
$('generate').onclick=async()=>{
 if(busy)return toast('Другой ролик уже создаётся');
 const topic=$('topic').value.trim();if(!topic)return toast('Введите тему');
 const minutes=Math.max(.2,Math.min(20,Number($('minutes').value)||1));
 const j={id:Date.now(),title:topic,topic,style:chosen,delivery:$('delivery').value,language:$('language').value,minutes,date:$('date').value,time:$('time').value,subs:$('subs').checked,voice:$('voice').checked,music:$('music').checked,status:'В очереди',scenes:[],progress:0,demo:cfg.scriptProvider==='demo'};
 busy=true;$('generate').disabled=true;jobs.unshift(j);persist();page('projects');
 try{
  competitors=[];j.status='Анализ конкурентов';j.progress=5;persist();
  if(!j.demo&&cfg.youtube)competitors=await api('/api/trends',{query:topic});
  j.status=j.demo?'Тестовый сценарий':cfg.scriptProvider==='codex'?'Codex создаёт сценарий':'OpenAI создаёт сценарий';j.progress=12;persist();
  const plan=j.demo?demo(topic):await api('/api/script',{topic,minutes,language:j.language,style:j.style+' / '+j.delivery,competitors,reference:FrameForgeReference.get()});
  if(!Array.isArray(plan.scenes)||!plan.scenes.length)throw Error('Нет сцен в ответе');
  Object.assign(j,{title:plan.title||topic,description:plan.description,analysis:plan.analysis,scenes:plan.scenes,covers:plan.covers,status:'Сценарий готов',progress:20});j.quality=j.scenes.map((s,i)=>({scene:i+1,warnings:FrameForgeScene.validate(s)})).filter(x=>x.warnings.length);persist();openJob(j.id);await render();
 }catch(e){j.status='Ошибка';j.error=e.message;persist();toast(e.message)}
 finally{busy=false;$('generate').disabled=false;$('generate').textContent='✦　Создать видео';persist()}
};
function list(){const html=j=>'<div class="panel job"><div><h3>'+esc(j.title)+'</h3><p>'+esc(j.style)+' · '+j.scenes.length+' сцен · '+esc(j.status)+'</p><progress max="100" value="'+Number(j.progress||0)+'"></progress><p class="hint">'+esc(j.error||'')+(j.demo?' · Тестовый шаблон':'')+'</p></div><button class="secondary" data-open="'+j.id+'">Открыть</button><button class="secondary" data-delete="'+j.id+'">Удалить</button></div>';$('jobs').innerHTML=jobs.map(html).join('')||'<div class="panel muted">Пока нет проектов. Создайте первое видео.</div>';$('scheduled').innerHTML=jobs.filter(j=>j.date).sort((a,b)=>a.date.localeCompare(b.date)).map(j=>'<div class="panel"><b>'+esc(j.date)+' · '+esc(j.time)+'</b><p>'+esc(j.title)+'</p></div>').join('')||'<div class="panel muted">Пока нет запланированных публикаций.</div>';document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openJob(+b.dataset.open));document.querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>{if(busy)return toast('Дождитесь завершения производства');if(confirm('Удалить проект?')){jobs=jobs.filter(j=>j.id!==+b.dataset.delete);persist()}})}
$('back').onclick=()=>page('projects');
function openJob(id){if(!jobs.find(j=>j.id===id)?.scenes?.length)return toast('Сценарий ещё не готов. Проверьте статус проекта.');if(busy&&current&&current.id!==id&&jobs[0].id!==id)return toast('Дождитесь сборки');current=jobs.find(j=>j.id===id);W=c.width=current.format==='9:16'?720:1280;H=c.height=current.format==='9:16'?1280:720;lastVideo=null;mp4Export.disabled=true;selected=0;$('editTitle').textContent=current.title;$('output').hidden=true;$('downloads').innerHTML='';$('progress').value=0;$('renderStatus').textContent=current.analysis||'';page('editor');sceneList();draw(current.scenes[0],0,0)}
function sceneList(){$('scenes').innerHTML=current.scenes.map((s,i)=>'<div class="scene '+(i===selected?'active':'')+'" data-index="'+i+'"><b>'+String(i+1).padStart(2,'0')+' · '+esc(s.chapter)+'</b><small>Кадр: '+esc(s.visual)+'</small><small style="color:#f2bb6b">'+esc(s.design?FrameForgeScene.validate(s).join('; '):'')+'</small><textarea data-edit="'+i+'">'+esc(s.narration)+'</textarea><input data-visual="'+i+'" value="'+esc(s.visual)+'" placeholder="Описание кадра"><select data-asset="'+i+'"><option value="">Кодовая графика</option>'+assets.map((a,k)=>'<option value="'+k+'" '+(s.asset===k?'selected':'')+'>'+esc(a.name)+'</option>').join('')+'</select></div>').join('');document.querySelectorAll('.scene').forEach(el=>el.onclick=()=>{selected=+el.dataset.index;document.querySelectorAll('.scene').forEach(e=>e.classList.toggle('active',e===el));draw(current.scenes[selected],0,selected)});document.querySelectorAll('[data-edit]').forEach(e=>e.onchange=()=>{current.scenes[e.dataset.edit].narration=e.value;persist()});document.querySelectorAll('[data-visual]').forEach(e=>e.onchange=()=>{current.scenes[e.dataset.visual].visual=e.value;persist()});document.querySelectorAll('[data-asset]').forEach(e=>e.onchange=()=>{current.scenes[e.dataset.asset].asset=e.value===''?null:+e.value;persist();draw(current.scenes[selected],0,selected)})}
const c=$('canvas'),g=c.getContext('2d'),imgs=new Map(); let W=c.width,H=c.height;
function textLines(text,max){const words=String(text||'').split(/\s+/),lines=[];let line='';for(const w of words){if(g.measureText(line+' '+w).width>max&&line){lines.push(line);line=w}else line+=(line?' ':'')+w}if(line)lines.push(line);return lines}
function rect(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
function draw(s,t,i,cover){if(current.format==='9:16')return drawPortrait(s,t,i,cover);g.clearRect(0,0,W,H);if(s.asset!=null&&assets[s.asset]){let a=assets[s.asset],im=imgs.get(a.data);if(!im){im=new Image();im.src=a.data;imgs.set(a.data,im)}if(im.complete&&im.naturalWidth)g.drawImage(im,0,0,W,H);else FrameForgeScene.draw(g,s,t,i)}else FrameForgeScene.draw(g,s,t,i);if(cover){rect(0,390,W,330,'#0b1421dd');g.font='bold 63px Segoe UI';g.fillStyle='#ffffff';textLines(cover,1150).slice(0,4).forEach((l,k)=>g.fillText(l,55,470+k*70));return}
if(current.subs){rect(65,575,1150,115,'#07101de8');g.font='bold 30px Segoe UI';g.fillStyle='#fff';g.textAlign='center';const chunks=textLines(s.narration,1060),start=Math.min(Math.floor(t/4)*2,Math.max(0,chunks.length-2));chunks.slice(start,start+2).forEach((l,k)=>g.fillText(l,W/2,620+k*38));g.textAlign='left'}}
$('preview').onclick=()=>{if(busy)return;const start=performance.now(),j=current,idx=selected;function tick(now){if(current!==j||busy)return;const t=(now-start)/1000;draw(j.scenes[idx],t,idx);if(t<5)requestAnimationFrame(tick)}requestAnimationFrame(tick)};
function download(name,url){const a=document.createElement('a');a.className='download';a.href=url;a.download=name;a.textContent=name;$('downloads').append(a)}
function blobLink(name,content,type){download(name,URL.createObjectURL(new Blob([content],{type})))}
async function render(){const j=current;if(!j)return;const btn=$('render');btn.disabled=true;busy=true;let ac;try{j.status='Проверка голоса';j.progress=22;j.error='';persist();if(j.voice&&cfg.provider==='eleven'){if(!String(cfg.voiceId||'').trim())throw Error('ElevenLabs: выберите голос в настройках и сохраните.');if(!cfg.voiceCheck)throw Error('Старая версия сервера: закройте окно FrameForge и запустите FrameForge-START.cmd снова.');await api('/api/test',{service:'voice'})}j.status='Озвучка';j.progress=25;persist();$('renderStatus').textContent='Подготовка аудио…';ac=new AudioContext();await ac.resume();const audio=[];for(let i=0;i<j.scenes.length;i++){let buffer=null;if(j.voice){const b=await api('/api/voice',{provider:cfg.provider||'local',gender:cfg.gender,voiceId:cfg.voiceId,text:j.scenes[i].narration},true);buffer=await ac.decodeAudioData(await b.arrayBuffer())}audio.push({buffer,duration:buffer?Math.max(2,buffer.duration+.3):Math.max(3,j.scenes[i].narration.split(/\s+/).length*.45)});$('progress').value=20*(i+1)/j.scenes.length}const total=audio.reduce((a,b)=>a+b.duration,0),dest=ac.createMediaStreamDestination(),stream=c.captureStream(24);dest.stream.getAudioTracks().forEach(t=>stream.addTrack(t));const mime=['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'].find(t=>MediaRecorder.isTypeSupported(t));const recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:3000000}),chunks=[];recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};const stopped=new Promise(r=>recorder.onstop=r);draw(j.scenes[0],0,0);recorder.start();const base=ac.currentTime+.1;let time=0;for(const a of audio){if(a.buffer){const src=ac.createBufferSource();src.buffer=a.buffer;src.connect(dest);src.start(base+time)}time+=a.duration}if(j.music){const gain=ac.createGain();gain.gain.value=.025;gain.connect(dest);for(const f of [130.81,196,261.63]){const o=ac.createOscillator();o.type='sine';o.frequency.value=f;o.connect(gain);o.start(base);o.stop(base+total)}}j.status='Рендер';j.progress=50;persist();let lastProgress=50,lastScene=-1;const transitionCanvas=document.createElement('canvas');transitionCanvas.width=W;transitionCanvas.height=H;const transitionCtx=transitionCanvas.getContext('2d');await new Promise(resolve=>{function frame(){let elapsed=Math.max(0,ac.currentTime-base),idx=0,left=elapsed;while(idx<audio.length-1&&left>=audio[idx].duration){left-=audio[idx].duration;idx++}if(idx!==lastScene){if(lastScene>=0)transitionCtx.drawImage(c,0,0);lastScene=idx}draw(j.scenes[idx],left,idx);if(idx>0&&left<.22&&FrameForgeReference.get()?.vision&&/плавн|dissolve|fade/i.test(FrameForgeReference.get().vision)){g.save();g.globalAlpha=Math.max(0,1-left/.22);g.drawImage(transitionCanvas,0,0);g.restore()}const percent=Math.min(99,50+Math.floor(49*elapsed/total));if(percent>=lastProgress+5){lastProgress=percent;j.progress=percent;persist()}$('progress').value=20+80*Math.min(1,elapsed/total);$('renderStatus').textContent='Сборка видео: '+Math.floor(elapsed)+' / '+Math.ceil(total)+' сек.';if(elapsed<total)requestAnimationFrame(frame);else resolve()}requestAnimationFrame(frame)});recorder.stop();await stopped;stream.getTracks().forEach(t=>t.stop());lastVideo=new Blob(chunks,{type:'video/webm'});mp4Export.disabled=false;const url=URL.createObjectURL(lastVideo);$('output').src=url;$('output').hidden=false;$('downloads').innerHTML='';download('video.webm',url);blobLink('script.json',JSON.stringify(j,null,2),'application/json');let offset=0;const stamp=n=>new Date(n*1000).toISOString().slice(11,19);blobLink('description.txt',j.title+'\n\n'+j.description+'\n\n'+j.scenes.map((s,i)=>{const line=stamp(offset)+' '+s.chapter;offset+=audio[i].duration;return line}).join('\n'),'text/plain');for(let k=0;k<2;k++){draw(j.scenes[Math.min(k,j.scenes.length-1)],0,k,j.covers?.[k]||j.title);download('cover-'+(k+1)+'.png',c.toDataURL('image/png'))}draw(j.scenes[0],0,0);j.status='Готово (скачайте файл)';j.progress=100;j.error='';persist();$('renderStatus').textContent='Готово! Скачайте видео и материалы.'}catch(e){j.status='Ошибка';j.error=e.message;persist();$('renderStatus').textContent=e.message;toast(e.message)}finally{if(ac)await ac.close();busy=false;btn.disabled=false}}
$('render').onclick=()=>{if(!busy)render()};
function assetList(){$('assets').innerHTML=assets.map(a=>'<div class="card"><img src="'+a.data+'"><h3>'+esc(a.name)+'</h3></div>').join('')||'<p class="muted">Загрузите изображения персонажей, мест и предметов.</p>'}
$('upload').onchange=async()=>{for(const file of $('upload').files){if(file.size>1000000){toast('До 1 МБ на изображение');continue}const data=await new Promise(r=>{let f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(file)});assets.push({name:file.name,data})}persist();assetList()};
$('qualityCheck').onclick=async()=>{if(busy||!current)return;busy=true;const j=current;const b=$('qualityCheck');b.disabled=true;try{
 const sheet=document.createElement('canvas');sheet.width=960;sheet.height=720;const ctx=sheet.getContext('2d');ctx.fillStyle='#101923';ctx.fillRect(0,0,960,720);const count=Math.min(j.scenes.length,12),mapping=[];
 for(let k=0;k<count;k++){const i=Math.floor(k*(j.scenes.length-1)/Math.max(1,count-1));draw(j.scenes[i],1.7,i);const x=k%3*320,y=Math.floor(k/3)*180;const thumbScale=Math.min(320/c.width,160/c.height);ctx.drawImage(c,x+(320-c.width*thumbScale)/2,y,c.width*thumbScale,c.height*thumbScale);ctx.fillStyle='#101923';ctx.fillRect(x,y+160,320,20);ctx.fillStyle='#fff';ctx.font='14px Arial';ctx.fillText('Scene '+(i+1),x+8,y+175);mapping.push({scene:i+1,visual:j.scenes[i].visual,narration:j.scenes[i].narration})}
 draw(j.scenes[selected],0,selected);$('renderStatus').textContent='Codex проверяет выборку кадров…';
 const result=await api('/api/reference',{mode:'quality',metrics:mapping,image:sheet.toDataURL('image/jpeg',.7)});j.qualityReport=result.analysis;persist();$('renderStatus').textContent=result.analysis;$('renderStatus').style.whiteSpace='pre-wrap';
 }catch(e){$('renderStatus').textContent=e.message;toast(e.message)}finally{busy=false;b.disabled=false}};
let lastVideo=null;
$('redesign').onclick=async()=>{if(busy||!current)return;const j=current;busy=true;$('redesign').disabled=true;j.status='Codex рисует сцены';persist();$('renderStatus').textContent='AI создаёт отдельную композицию для каждой сцены…';try{const r=await api('/api/design',{scenes:j.scenes,style:j.style,reference:FrameForgeReference.get(),qualityFeedback:j.qualityReport||''});if(!r.designs?.every(d=>d&&Array.isArray(d.objects)&&d.objects.length))throw Error('AI вернул неполную раскадровку');r.designs.forEach((d,i)=>j.scenes[i].design=d);j.status='Раскадровка готова';j.error='';j.quality=j.scenes.map((s,i)=>({scene:i+1,warnings:FrameForgeScene.validate(s)})).filter(s=>s.warnings.length);persist();sceneList();draw(j.scenes[selected],0,selected);$('renderStatus').textContent='Новые сцены готовы. Проверка композиции: '+(j.quality?.length?'замечания в '+j.quality.length+' сценах':'явных ошибок не обнаружено')+'. Нажмите предпросмотр или соберите видео.'}catch(e){j.status='Ошибка';j.error=e.message;persist();toast(e.message);$('renderStatus').textContent=e.message}finally{busy=false;$('redesign').disabled=false}};
$('mp4Export').onclick=async()=>{if(!lastVideo||busy)return;const b=$('mp4Export');b.disabled=true;try{$('renderStatus').textContent='FFmpeg конвертирует видео в MP4…';const r=await fetch('/api/mp4',{method:'POST',headers:{'Content-Type':'video/webm'},body:lastVideo});if(!r.ok)throw Error((await r.json()).error);const u=URL.createObjectURL(await r.blob());download('video.mp4',u);$('renderStatus').textContent='MP4 готов! Скачайте файл.'}catch(e){toast(e.message);$('renderStatus').textContent=e.message}finally{b.disabled=false}};
function makeBusEpisode(id) {
  const blue = '#417f99', amber = '#dda646', pale = '#e4f1ee';
  function prop(kind, x, y, w, h, color, motion = 'none', label = '') {
    return { kind, x, y, w, h, color, secondary: pale, motion, speed: 0.75, label };
  }
  const bus = (x, y, color, motion) => prop('bus', x, y, 132, 88, color, motion);
  const note = (text, x, y, width = 280) => prop('label', x, y, width, 20, '#243746', 'none', text);
  const people = (count, x, y) => Array.from({length: count}, (_, i) =>
    ({...prop('person', x + i * 26, y, 36, 72, i % 2 ? blue : '#ba7156'), secondary: '#eab994'}));
  const route = (marks) => [
    prop('rect', 640, 360, 320, 12, '#719492'),
    ...marks.map(x => prop('circle', x, 360, 17, 17, '#eee4cc'))
  ];
  const scenes = [];
  function shot(chapter, narration, visual, background, objects) {
    scenes.push({chapter, narration, visual, setting: background, subject: 'Автобусы седьмого маршрута',
      design: {background, palette: 'day', camera: 'static', objects}});
  }
  shot('Оба сразу',
    'Две семёрки подряд. Где они были, пока ты стоял на остановке?',
    'Два автобуса одного маршрута у одной остановки. Номер повторяется над каждым.',
    'station', [bus(562,385,amber,'none'),bus(717,385,blue,'none'),note('7',562,315),note('7',717,315),...people(3,591,465)]);
  shot('До опоздания',
    'Отмотаем назад. По расписанию автобусы выходят с разницей в десять минут. Но первый застревает на светофоре.',
    'Схема маршрута. Янтарный автобус остановился у красного сигнала. Второй приближается.',
    'abstract', [...route([500,640,780]),bus(695,335,amber,'none'),bus(535,335,blue,'none'),prop('circle',754,289,27,27,'#bc514c','pulse'),note('10 минут по расписанию',640,445)]);
  shot('Лишние пассажиры',
    'На следующей остановке его ждут дольше обычного. За это время к очереди успевают подойти ещё люди. Теперь задерживается сама посадка.',
    'У двери первого автобуса очередь. Последний пассажир подходит, пока двери открыты.',
    'station', [bus(704,356,amber,'none'),...people(6,510,439),{...prop('person',493,439,36,72,blue,'walk'),secondary:'#deb092'}]);
  shot('Остановка почти пуста',
    'А вот второй автобус. Перед ним только что забрали почти всю очередь. Ему хватает короткой остановки, и он снова в пути.',
    'Тот же ракурс и та же остановка. Перед синим автобусом остался один пассажир.',
    'station', [bus(704,356,blue,'none'),...people(1,624,439),note('Следом',643,265)]);
  shot('Разрыв сжимается',
    'На следующей остановке история повторяется. Первый стоит дольше, второй — меньше. Чтобы догнать соседа, второму даже не пришлось ехать быстрее.',
    'Две строки сравнивают время стоянки. Акцент переходит с длинной полосы на короткую.',
    'abstract', [note('Время у остановки',640,210),bus(545,304,amber,'none'),prop('rect',701,308,142,21,amber,'appear'),
    bus(545,390,blue,'none'),prop('rect',653,394,46,21,blue,'appear')]);
  shot('Куда делся интервал',
    'Вот откуда взялись две семёрки у одного столба. Они сбились в пару, а за парой вырос промежуток. В следующий раз на что посмотришь в расписании — на число автобусов или на интервал между ними?',
    'Возврат к схеме. Оба автобуса рядом, позади них виден длинный пустой участок маршрута.',
    'abstract', [...route([490,565,640,715,790]),bus(640,321,blue,'none'),bus(775,321,amber,'none'),note('Длинный интервал',550,420,170)]);
  // Animate decisions and their consequences on the same route.
  const keyframe = (item, fromX, toX, start, duration) => {
    item.track = {fromX, toX, start, duration};
  };
  keyframe(scenes[0].design.objects[0], 1005, 562, 0, 2);
  keyframe(scenes[0].design.objects[1], 995, 717, 1.2, 2);
  keyframe(scenes[0].design.objects[2], 1005, 562, 0, 2);
  keyframe(scenes[0].design.objects[3], 995, 717, 1.2, 2);

  keyframe(scenes[1].design.objects[4], 600, 695, 0, 2);
  keyframe(scenes[1].design.objects[5], 470, 565, 2.2, 3);
  scenes[2].design.objects.slice(1).forEach((passenger, n) => {
    keyframe(passenger, passenger.x - 32, passenger.x, .35 * n, 1.4);
  });
  keyframe(scenes[3].design.objects[0], 704, 415, 2.2, 3);
  keyframe(scenes[5].design.objects[6], 510, 640, .4, 3);
  return {id, title:'Почему два автобуса приезжают сразу?', topic:'Почему автобусы одного маршрута сбиваются в пары',
    description:'Куда исчезает интервал между автобусами? Проследим за двумя семёрками от светофора до остановки.',
    analysis:'Сначала показываем результат, затем восстанавливаем его причину. Янтарный и синий цвета обозначают одни и те же автобусы во всех сценах.',
    covers:['Куда делись десять минут?','Почему оба сразу?'], scenes, style:'Инфографика', language:'Русский',
    delivery:'Объясняющая',format:'9:16',minutes:1,subs:true,voice:true,music:true,status:'Сценарий готов',progress:20,demo:false};
}

function addBusEpisode() {
  const marker = 'ff-episode-two-buses-v1';
  if (localStorage.getItem(marker)) return;
  const episode = makeBusEpisode(Date.now());
  jobs.unshift(episode);
  persist();
  if (JSON.parse(localStorage.getItem('ffjobs') || '[]').some(j => j.id === episode.id)) {
    localStorage.setItem(marker, '1');
  }
}

function drawPortrait(scene, time, index, cover) {
  const width = c.width, height = c.height;
  g.clearRect(0, 0, width, height);
  const asset = assets[scene.asset];
  if (asset && !imgs.has(asset.data)) {
    const image = new Image();
    image.src = asset.data;
    imgs.set(asset.data, image);
  }
  const image = asset && imgs.get(asset.data);
  if (image?.naturalWidth) {
    const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
    g.drawImage(image,(width-image.naturalWidth*scale)/2,(height-image.naturalHeight*scale)/2,image.naturalWidth*scale,image.naturalHeight*scale);
  } else {
    g.save();
    g.scale(height / 720, height / 720);
    g.translate(-(1280 - 405) / 2, 0);
    const design = scene.design;
    const objects = design?.objects.map(item => {
      if (!item.track) return item;
      const {fromX,toX,start,duration} = item.track;
      const u = Math.max(0, Math.min(1,(time-start)/duration));
      const ease = u*u*(3-2*u);
      return {...item, x:fromX+(toX-fromX)*ease};
    });
    FrameForgeScene.draw(g,objects?{...scene,design:{...design,objects}}:scene,time,index);
    g.restore();
  }
  if (!cover && !current.subs) return;
  g.save();
  g.font = cover ? 'bold 61px Segoe UI' : 'bold 37px Segoe UI';
  const lines = textLines(cover || scene.narration, width - 130);
  const start = cover ? 0 : Math.min(Math.floor(time / 3.4) * 2, Math.max(0,lines.length - 2));
  const visible = lines.slice(start, start + (cover ? 5 : 2));
  const lineHeight = cover ? 72 : 48, top = height * (cover ? .56 : .72);
  rect(36,top,width-72,visible.length*lineHeight+48,'#091727ed');
  g.textAlign='center'; g.fillStyle='#ffffff';
  visible.forEach((line,i)=>g.fillText(line,width/2,top+lineHeight*(i+1)+8));
  g.restore();
}

assetList();addBusEpisode();persist();
















