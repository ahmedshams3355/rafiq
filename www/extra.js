let Q;
const load=async f=>{const r=await fetch(f);if(!r.ok)throw 0;return JSON.parse((await r.text()).replace(/^\uFEFF/,''))};
quran=async function(){
  try{Q=Q||(await load('quran.json')).data.surahs}catch{return fail()}
  view.innerHTML=Q.map((s,i)=>`<div class="row" data-n="${i}"><span>${s.number}. ${s.name}</span><span class="mut">${s.ayahs.length} آية</span></div>`).join('');
  view.querySelectorAll('.row').forEach(r=>r.onclick=()=>surah(+r.dataset.n));
};
surah=async function(i){
  let R=[];try{R=(await load('reciters.json')).reciters.flatMap(r=>r.moshaf.filter(m=>m.surah_total==114).map(m=>[r.name+' - '+m.name,m.server]))}catch{}
  if(!R.length)R=[['مشاري العفاسي','https://server8.mp3quran.net/afs/']];
  const s=Q[i];
  view.innerHTML=`<button id="back">رجوع للسور</button><h2>${s.name}</h2><select id="r" style="width:100%">${R.map(x=>`<option value="${x[1]}">${x[0]}</option>`).join('')}</select><audio id="au" controls></audio><p class="q">${s.ayahs.map(a=>`${a.text} <b>﴿${a.numberInSurah}﴾</b>`).join(' ')}</p>`;
  const r=$('#r'),saved=localStorage.getItem('reciter')||'https://server8.mp3quran.net/afs/';
  if(R.some(x=>x[1]===saved))r.value=saved;
  const play=()=>$('#au').src=r.value+String(s.number).padStart(3,'0')+'.mp3';
  r.onchange=()=>{localStorage.setItem('reciter',r.value);play()};play();
  $('#back').onclick=quran;scrollTo(0,0);
};
async function adhkar(){
  let all;try{all=await load('adhkar.json')}catch{return fail()}
  view.innerHTML='<input id="s" placeholder="ابحث: النوم، الصلاة، السفر…" style="width:100%"><div id="l"></div>';
  const list=()=>{const q=$('#s').value.trim();$('#l').innerHTML=all.map((c,i)=>c.category.includes(q)?`<div class="row" data-i="${i}">${c.category}</div>`:'').join('');
    $('#l').querySelectorAll('.row').forEach(r=>r.onclick=()=>open(all[r.dataset.i]))};
  const open=c=>{view.innerHTML=`<button id="back">رجوع</button><h2>${c.category}</h2>`+c.array.map(a=>`<div class="row"><span>${a.text}</span><button class="c">${a.count||1}</button></div>`).join('');
    $('#back').onclick=adhkar;scrollTo(0,0);
    view.querySelectorAll('.c').forEach(b=>b.onclick=()=>{const v=+b.textContent;if(v>0)b.textContent=v-1||'✓'})};
  $('#s').oninput=list;list();
}
function tasbih(){
  let n=+localStorage.getItem('tasbih')||0;
  view.innerHTML=`<p><button id="p" style="width:100%;font-size:72px;padding:40px">${n}</button></p><button id="z">تصفير</button>`;
  const set=v=>{n=v;localStorage.setItem('tasbih',v);$('#p').textContent=v};
  $('#p').onclick=()=>set(n+1);$('#z').onclick=()=>set(0);
}
async function names99(){
  try{const d=(await load('names.json')).data;view.innerHTML=d.map(x=>`<div class="row"><b>${x.name}</b><span class="mut">${x.number}</span></div>`).join('')}catch{fail()}
}
function calendar(shift=0){
  const now=new Date(),first=new Date(now.getFullYear(),now.getMonth()+shift,1);
  const h=new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura',{day:'numeric',month:'long',year:'numeric'});
  const g=new Intl.DateTimeFormat('ar-EG',{weekday:'long',day:'numeric',month:'long'});
  let rows='';
  for(const d=new Date(first);d.getMonth()===first.getMonth();d.setDate(d.getDate()+1))
    rows+=`<div class="row" ${d.toDateString()===now.toDateString()?'style="color:var(--gold);font-weight:700"':''}><span>${g.format(d)}</span><span>${h.format(d)}</span></div>`;
  view.innerHTML=`<button id="a">الشهر السابق</button> <button id="b">الشهر التالي</button><h2>${first.toLocaleDateString('ar-EG',{month:'long',year:'numeric'})}</h2>${rows}<p class="mut">التاريخ الهجري حسابي (أم القرى) وقد يختلف يومًا عن الرؤية.</p>`;
  $('#a').onclick=()=>calendar(shift-1);$('#b').onclick=()=>calendar(shift+1);
}
function more(){
  const m=[['السبحة',tasbih],['أسماء الله الحسنى',names99],['التقويم الهجري والميلادي',()=>calendar()]];
  view.innerHTML=m.map((x,i)=>`<div class="row" data-i="${i}">${x[0]}</div>`).join('');
  view.querySelectorAll('.row').forEach(r=>r.onclick=()=>m[r.dataset.i][1]());
}
tabs[0][1]=quran;tabs[1][1]=adhkar;
tabs.push(['المزيد',more]);
const mb=document.createElement('button');mb.textContent='المزيد';mb.onclick=()=>open_(4);$('#nav').append(mb);
open_(0);
