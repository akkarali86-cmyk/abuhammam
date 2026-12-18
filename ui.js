// Shared UI helpers (icons, stat cards, launcher tiles)
const IC={
 box:'M3 7l9-4 9 4v10l-9 4-9-4z M3 7l9 4 9-4 M12 11v10',
 truck:'M2 6h11v9H2z M13 9h5l3 3v3h-8z M6 18h.01 M17 18h.01',
 receipt:'M6 3h12v18l-3-2-3 2-3-2-3 2z M9 8h6 M9 12h6',
 wallet:'M3 7h18v12H3z M3 7l3-3h12 M16 13h2',
 cash:'M2 7h20v10H2z M12 9.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5',
 chart:'M3 20h18 M6 16v-5 M11 16V7 M16 16v-8',
 people:'M9 11a3 3 0 100-6 3 3 0 000 6z M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6 M17 11a2.5 2.5 0 100-5 M21 19c0-2.5-1.7-4.5-4-5',
 user:'M12 12a4 4 0 100-8 4 4 0 000 8z M4 21c0-4 3.6-7 8-7s8 3 8 7',
 gear:'M4 7h16 M4 12h16 M4 17h16 M9 5v4 M15 10v4 M8 15v4',
 cart:'M3 4h3l2 11h11l2-8H7 M10 20h.01 M17 20h.01',
 down:'M3 7l6 6 4-4 8 8 M15 17h6v-6',
 clip:'M9 4h6v3H9z M6 6h12v15H6z M9 13l2 2 4-4',
 bell:'M6 9a6 6 0 1112 0c0 5 2 6 2 6H4s2-1 2-6 M10 19a2 2 0 004 0'
};
const svg=n=>`<svg viewBox="0 0 24 24"><path d="${IC[n]}"/></svg>`;
const hc=(i,l,v)=>`<div class="hcard"><span class="ico">${svg(i)}</span><small>${l}</small><b>${v}</b></div>`;
const tiles=a=>`<div class="tiles">${a.map(([v,l,i,c])=>`<button class="tile ${c}" onclick="show('${v}')"><span class="ic">${svg(i)}</span><b>${l}</b></button>`).join('')}</div>`;

// In-app dialogs (replace the browser's prompt/confirm, which show the hosting site name)
const _e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function dlg(title,fields,okText,msg){
  return new Promise(res=>{
    const o=document.createElement('div');o.className='dlg';
    o.innerHTML=`<div class="dbox"><h3>${_e(title)}</h3>${msg?`<p>${_e(msg)}</p>`:''}${fields.map(f=>`<label>${_e(f.label)}</label>`+(f.type==='select'?`<select data-k="${f.id}">${f.options.map(([v,l])=>`<option value="${_e(v)}" ${v===f.value?'selected':''}>${_e(l)}</option>`).join('')}</select>`:`<input data-k="${f.id}" type="${f.type||'text'}" ${f.type==='number'?'inputmode="decimal"':''} value="${_e(f.value??'')}">`)).join('')}
      <div class="dbtn"><button class="btn gold" data-ok>${_e(okText||'حسنًا')}</button><button class="chip" data-no>إلغاء</button></div></div>`;
    document.body.appendChild(o);
    const close=v=>{o.remove();res(v)};
    const done=()=>{const r={};o.querySelectorAll('input,select').forEach(i=>r[i.dataset.k]=i.value);close(r)};
    o.addEventListener('click',e=>{if(e.target===o||e.target.closest('[data-no]')) close(null);else if(e.target.closest('[data-ok]')) done()});
    o.addEventListener('keydown',e=>{if(e.key==='Enter') done();if(e.key==='Escape') close(null)});
    const f=o.querySelector('input');if(f) setTimeout(()=>{f.focus();f.select&&f.select()},50);
  });
}
const ask=async(msg,ok)=>!!(await dlg('تأكيد',[],ok||'تأكيد',msg));

// Product photos: shrink on the phone before upload (max 800px, JPEG) to save data and storage
function shrink(file,max=800,q=.82){
  return new Promise((res,rej)=>{
    const img=new Image(),u=URL.createObjectURL(file);
    img.onload=()=>{
      const k=Math.min(1,max/Math.max(img.width,img.height)),c=document.createElement('canvas');
      c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);
      c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);
      c.toBlob(b=>b?res(b):rej(new Error('تعذّرت معالجة الصورة')),'image/jpeg',q);
    };
    img.onerror=()=>rej(new Error('ملف الصورة غير صالح'));img.src=u;
  });
}
const thumb=p=>{
  const i=(p.product_images||[]).slice().sort((a,b)=>a.sort_order-b.sort_order)[0];
  return i?`<img class="th" src="${_e(i.url)}" alt="" loading="lazy">`:`<span class="th thph">${svg('box')}</span>`;
};

// ---------- Styled dropdowns: replaces the phone's grey native list with an in-app picker ----------
(function(){
  const lab=s=>{const o=s.options[s.selectedIndex];return o?o.text:''};
  function open(sel,upd){
    const o=document.createElement('div');o.className='dlg cpick';
    o.innerHTML=`<div class="dbox"><div class="plist">${[...sel.options].map((x,i)=>`<button type="button" class="popt${i===sel.selectedIndex?' on':''}" data-i="${i}"><span>${_e(x.text)}</span><svg viewBox="0 0 24 24"><path d="M5 12l4 4 10-10"/></svg></button>`).join('')}</div></div>`;
    document.body.appendChild(o);
    const on=o.querySelector('.on');if(on) on.scrollIntoView({block:'center'});
    o.addEventListener('click',e=>{
      const b=e.target.closest('.popt');
      if(b){sel.selectedIndex=+b.dataset.i;sel.dispatchEvent(new Event('change',{bubbles:true}));upd()}
      if(b||e.target===o) o.remove();
    });
  }
  function enhance(sel){
    if(sel.dataset.cs) return;sel.dataset.cs='1';
    const b=document.createElement('button');b.type='button';b.className='csel';
    b.innerHTML='<span class="cv"></span><svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>';
    sel.parentNode.insertBefore(b,sel);sel.classList.add('csel-native');
    const upd=()=>{b.querySelector('.cv').textContent=lab(sel)||'—';b.disabled=sel.disabled};
    upd();
    new MutationObserver(upd).observe(sel,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled']});
    sel.addEventListener('change',upd);
    b.addEventListener('click',()=>{if(sel.options.length>1||(sel.options.length===1&&!sel.disabled)) open(sel,upd)});
  }
  const run=()=>document.querySelectorAll('select:not([data-cs])').forEach(enhance);
  new MutationObserver(run).observe(document.documentElement,{childList:true,subtree:true});
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',run);else run();
})();

// ---------- Change my own password (owner or employee) ----------
async function changePassword(){
  const r=await dlg('تغيير كلمة المرور',[
    {id:'o',label:'كلمة المرور الحالية',type:'password'},
    {id:'n',label:'كلمة المرور الجديدة (8 أحرف فأكثر)',type:'password'},
    {id:'c',label:'أعد كتابة الجديدة',type:'password'}],'حفظ','اختر كلمة قوية لا تستعملها في أي موقع آخر.');
  if(!r) return;
  if(!r.o) return toast('اكتب كلمة المرور الحالية');
  if(r.n.length<8) return toast('كلمة المرور الجديدة قصيرة (8 أحرف على الأقل)');
  if(r.n!==r.c) return toast('الكلمتان الجديدتان غير متطابقتين');
  if(r.n===r.o) return toast('اختر كلمة مختلفة عن الحالية');
  try{
    const {data:{user}}=await sb.auth.getUser();
    const chk=await sb.auth.signInWithPassword({email:user.email,password:r.o});
    if(chk.error) return toast('كلمة المرور الحالية غير صحيحة');
    const up=await sb.auth.updateUser({password:r.n});
    if(up.error) return toast('تعذّر التغيير: '+up.error.message);
    toast('تم تغيير كلمة المرور. استعملها في دخولك القادم.');
  }catch(e){toast('تعذّر الاتصال. أعد المحاولة.')}
}
