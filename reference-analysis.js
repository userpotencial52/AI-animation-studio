(function(){
 const $=id=>document.getElementById(id);
 let report=null;try{report=JSON.parse(localStorage.getItem('ff-reference')||'null')}catch{}
 function details(r){if(!r)return 'Нет референса. Загрузите видео, которое разрешено использовать.';return 'Длительность: '+r.duration+' с • предполагаемых смен планов: '+r.cuts.length+' • средняя длительность плана (оценка): '+r.averageShot+' с • активность: '+r.motion+'%'+(r.vision?'\n\n'+r.vision:'')}
 function show(){ $('referenceReport').textContent=details(report);$('referenceClear').disabled=!report; }
 window.FrameForgeReference={get:()=>report};
 function waitEvent(el,type,timeout=15000){return new Promise((resolve,reject)=>{let timer;const done=()=>{clearTimeout(timer);el.removeEventListener('error',fail);el.removeEventListener(type,done);resolve()};const fail=()=>{clearTimeout(timer);el.removeEventListener(type,done);el.removeEventListener('error',fail);reject(Error('Не удалось прочитать видео'))};el.addEventListener(type,done,{once:true});el.addEventListener('error',fail,{once:true});timer=setTimeout(fail,timeout)})}
 $('referenceAnalyze').onclick=async()=>{
  const f=$('referenceFile').files[0];if(!f)return alert('Выберите видеофайл');
  const b=$('referenceAnalyze');b.disabled=true;const v=document.createElement('video');v.muted=true;v.preload='auto';const url=URL.createObjectURL(f);
  try{const ready=waitEvent(v,'loadeddata');v.src=url;await ready;
   if(!Number.isFinite(v.duration)||v.duration<=0)throw Error('Неизвестная длительность');
   const duration=v.duration,step=Math.max(.5,duration/180),n=Math.min(180,Math.max(1,Math.ceil(duration/step)));
   const mini=document.createElement('canvas');mini.width=96;mini.height=54;const g=mini.getContext('2d',{willReadFrequently:true});const sheet=document.createElement('canvas');sheet.width=960;sheet.height=720;const sg=sheet.getContext('2d');sg.fillStyle='#101923';sg.fillRect(0,0,960,720);
   const cuts=[],changes=[];let last=null,slot=0,brightness=0,movement=0;
   for(let i=0;i<n;i++){const t=Math.min(duration-.03,i*step);if(Math.abs(v.currentTime-t)>.01){const sought=waitEvent(v,'seeked');v.currentTime=t;await sought}g.drawImage(v,0,0,96,54);const pixels=g.getImageData(0,0,96,54).data;let diff=0,luma=0;for(let k=0;k<pixels.length;k+=4){luma+=(pixels[k]+pixels[k+1]+pixels[k+2])/3;if(last)diff+=(Math.abs(pixels[k]-last[k])+Math.abs(pixels[k+1]-last[k+1])+Math.abs(pixels[k+2]-last[k+2]))/3}
    const score=last?diff/(pixels.length/4)/255:0;brightness+=luma/(pixels.length/4)/255;movement+=score;changes.push(+score.toFixed(3));if(last&&score>.22&&(cuts.length===0||t-cuts.at(-1)>.75))cuts.push(+t.toFixed(2));last=pixels;
    if(slot<Math.min(12,n)&&i===Math.floor(slot*(n-1)/Math.max(1,Math.min(12,n)-1))){const x=(slot%3)*320,y=Math.floor(slot/3)*180;sg.drawImage(v,x,y,320,160);sg.fillStyle='#101923';sg.fillRect(x,y+160,320,20);sg.fillStyle='#ffffff';sg.font='13px Arial';sg.fillText(t.toFixed(1)+' s',x+8,y+175);slot++}
    $('referenceReport').textContent='Анализ кадров: '+Math.round((i+1)/n*100)+'%'; 
   }
   report={name:f.name,duration:+duration.toFixed(1),sampleInterval:+step.toFixed(2),cuts,averageShot:+(duration/(cuts.length+1)).toFixed(1),motion:Math.round(100*movement/n),brightness:Math.round(100*brightness/n),vision:''};localStorage.setItem('ff-reference',JSON.stringify(report));show();
   const img=sheet.toDataURL('image/jpeg',.7);$('referenceSheet').src=img;$('referenceSheet').hidden=false;$('referenceReport').textContent=details(report)+'\n\nCodex изучает визуальные планы…';
   try{const r=await fetch('/api/reference',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({metrics:report,image:img})});const data=await r.json();if(!r.ok)throw Error(data.error);report.vision=data.analysis;localStorage.setItem('ff-reference',JSON.stringify(report));show()}catch(e){show();$('referenceReport').textContent+='\n\nAI-анализ недоступен: '+e.message+'. Измеренный монтажный ритм сохранён.'}
  }catch(e){$('referenceReport').textContent=e.message}finally{v.removeAttribute('src');v.load();URL.revokeObjectURL(url);b.disabled=false}
 };
 $('referenceClear').onclick=()=>{report=null;localStorage.removeItem('ff-reference');$('referenceSheet').hidden=true;show()};show();
})();

