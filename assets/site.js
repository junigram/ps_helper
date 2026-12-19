/* 상단 바 높이를 이동 탭 위치에 반영 (좁은 화면에서 두 줄이 될 때) */
(()=>{
  const top=document.querySelector('.top'); if(!top) return;
  const set=()=>document.documentElement.style.setProperty('--toph',top.offsetHeight+'px');
  set(); addEventListener('resize',set);
})();
/* 페이지 안 이동 탭: 지금 보고 있는 단락 표시 */
(()=>{
  const links=[...document.querySelectorAll('.jump a')];
  if(!links.length) return;
  const targets=links.map(a=>document.querySelector(a.getAttribute('href')));
  const ol=document.querySelector('.jump ol');
  const mark=()=>{
    const y=innerHeight*0.3; let cur=0;
    targets.forEach((t,i)=>{ if(t && t.getBoundingClientRect().top<=y) cur=i; });
    if(innerHeight+scrollY>=document.documentElement.scrollHeight-4) cur=links.length-1;
    links.forEach((a,i)=>{
      if(i===cur){
        if(a.getAttribute('aria-current')!=='true'){
          a.setAttribute('aria-current','true');
          const li=a.parentNode; ol.scrollLeft=Math.max(0,li.offsetLeft-ol.offsetLeft-(ol.clientWidth-li.offsetWidth)/2);
        }
      } else a.removeAttribute('aria-current');
    });
  };
  addEventListener('scroll',mark,{passive:true}); addEventListener('resize',mark); mark();
})();
/* 시뮬레이터 단계 진행 기록: 단계마다 체크, 완료 버튼으로 초기화 */
(()=>{
  const out=document.getElementById('out')||document.getElementById('simOut'); if(!out) return;
  const store='ps-progress:'+location.pathname;
  const load=()=>{try{return JSON.parse(localStorage.getItem(store))||{}}catch(e){return {}}};
  const save=d=>{try{localStorage.setItem(store,JSON.stringify(d))}catch(e){}};
  let busy=false;
  const decorate=()=>{
    const ol=out.querySelector('ol.flow'); if(!ol||ol.dataset.trk) return;
    busy=true; ol.dataset.trk='1';
    const items=[...ol.children].filter(li=>!li.classList.contains('start'));
    const key=items.map(li=>{const b=li.querySelector('.step-t b');return b?(b.firstChild?.textContent||'').trim():''}).join('|');
    const saved=load(), done=new Set(saved[key]||[]);
    const bar=document.createElement('div'); bar.className='trk';
    bar.innerHTML='<span class="trk-n"></span><div class="trk-g" aria-hidden="true"><i></i></div><button type="button" class="trk-reset">완료 · 초기화</button>';
    const sync=()=>{
      items.forEach((li,i)=>{const on=done.has(i); li.classList.toggle('done',on); const t=li.querySelector('.tick'); t.setAttribute('aria-pressed',on); t.setAttribute('aria-label',`${i+1}단계 ${on?'완료 취소':'완료 표시'}`)});
      const n=done.size, N=items.length;
      bar.querySelector('.trk-n').innerHTML=n===N?`<b>모든 단계 완료</b> · ${N}단계`:`진행 <b>${n}</b> / ${N}단계`;
      bar.querySelector('.trk-g i').style.width=(N?n/N*100:0)+'%';
      bar.classList.toggle('all',n===N&&N>0);
      const all=load(); if(done.size) all[key]=[...done]; else delete all[key]; save(all);
    };
    items.forEach((li,i)=>{
      const t=document.createElement('button'); t.type='button'; t.className='tick'; t.dataset.n=i+1;
      t.addEventListener('click',()=>{done.has(i)?done.delete(i):done.add(i); sync()});
      li.classList.add('trk-li'); li.prepend(t);
    });
    bar.querySelector('.trk-reset').addEventListener('click',()=>{done.clear(); sync()});
    ol.before(bar); sync(); busy=false;
  };
  new MutationObserver(()=>{if(!busy) decorate()}).observe(out,{childList:true});
  decorate();
})();

/* 좁은 화면에서 상단 메뉴의 현재 페이지가 보이도록 */
(function(){
  const nav=document.querySelector('.pages'), cur=nav&&nav.querySelector('a[aria-current="page"]');
  if(nav&&cur&&nav.scrollWidth>nav.clientWidth) nav.scrollLeft=cur.offsetLeft-nav.offsetLeft-(nav.clientWidth-cur.offsetWidth)/2;
})();
