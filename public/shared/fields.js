// Friendlier editors: studio switcher, icon picker, row lists and caption tiers.
const SV=d=>`<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I_UP=SV('<path d="M4 10l4-4 4 4"/>'),I_DN=SV('<path d="M4 6l4 4 4-4"/>'),I_X=SV('<path d="M4 4l8 8M12 4l-8 8"/>'),I_CHECK=SV('<path d="M3.5 8.5l3 3 6-7"/>');

/* ---------- studio switcher (dropdown) ---------- */
function buildSwitch(host){
 const cur=SKILL.id;
 host.innerHTML=`<button type="button" class="sw-btn" id="swbtn" aria-haspopup="true" aria-expanded="false" aria-controls="swmenu"><span>Switch studio</span>${I_DN}</button><div class="sw-menu" id="swmenu" hidden><a class="sw-i" href="/"><span class="sw-t"><b>Home</b><i>All studios</i></span></a>${SKILLS_INDEX.map(k=>`<a class="sw-i" href="${k.href}"${k.id==cur?' aria-current="page"':''}><span class="sw-t"><b>${k.name}</b><i>${k.short||''}</i></span>${k.id==cur?I_CHECK:`<em>${k.abilities.length}</em>`}</a>`).join('')}</div>`;
 const btn=host.querySelector('#swbtn'),menu=host.querySelector('#swmenu'),items=()=>[...menu.querySelectorAll('a')];
 const open=(on,focus)=>{menu.hidden=!on;btn.setAttribute('aria-expanded',on);if(on&&focus)items()[0].focus()};
 btn.onclick=()=>open(menu.hidden,false);
 btn.addEventListener('keydown',e=>{if(e.key=='ArrowDown'){e.preventDefault();open(true,true)}});
 menu.addEventListener('keydown',e=>{const it=items(),i=it.indexOf(document.activeElement);
  if(e.key=='ArrowDown'){e.preventDefault();it[(i+1)%it.length].focus()}else if(e.key=='ArrowUp'){e.preventDefault();it[(i-1+it.length)%it.length].focus()}});
 host.addEventListener('keydown',e=>{if(e.key=='Escape'&&!menu.hidden){open(false);btn.focus()}});
 document.addEventListener('mousedown',e=>{if(!host.contains(e.target))open(false)});
 host.addEventListener('focusout',e=>{if(e.relatedTarget&&!host.contains(e.relatedTarget))open(false)});
}

/* ---------- icon picker ---------- */
let IP=null;
function closeIP(){if(!IP)return;IP.el.remove();document.removeEventListener('mousedown',IP.md,true);document.removeEventListener('keydown',IP.kd,true);const a=IP.anchor;IP=null;if(a&&a.isConnected)a.focus()}
function openIconPicker(anchor,cur,pick){
 closeIP();const el=document.createElement('div');el.className='ip';el.setAttribute('role','dialog');el.setAttribute('aria-label','Choose an icon');
 const names=Object.keys(IC);
 el.innerHTML=`<input type="text" class="ip-s" placeholder="Search icons" aria-label="Search icons"><div class="ip-g">${names.map(n=>`<button type="button" class="ip-i" data-n="${n}" title="${n}" aria-label="${n}"${n==cur?' aria-pressed="true"':''}>${ic(n,22,'currentColor')}</button>`).join('')}</div><div class="ip-n msg">${esc(cur||'')}</div>`;
 document.body.appendChild(el);
 const r=anchor.getBoundingClientRect(),w=296,h=el.offsetHeight;let left=Math.max(8,Math.min(r.left,innerWidth-w-8)),top=r.bottom+6;if(top+h>innerHeight-8)top=Math.max(8,r.top-h-6);
 el.style.left=left+'px';el.style.top=top+'px';
 const note=el.querySelector('.ip-n'),btns=[...el.querySelectorAll('.ip-i')];
 el.querySelector('.ip-s').oninput=e=>{const q=e.target.value.trim().toLowerCase();btns.forEach(b=>b.hidden=!!q&&!b.dataset.n.includes(q))};
 el.addEventListener('mouseover',e=>{const b=e.target.closest('.ip-i');if(b)note.textContent=b.dataset.n});
 el.addEventListener('focusin',e=>{const b=e.target.closest('.ip-i');if(b)note.textContent=b.dataset.n});
 el.addEventListener('click',e=>{const b=e.target.closest('.ip-i');if(b){const n=b.dataset.n;closeIP();pick(n)}});
 IP={el,anchor,md:e=>{if(!el.contains(e.target)&&e.target!==anchor&&!anchor.contains(e.target))closeIP()},kd:e=>{if(e.key=='Escape'){e.stopPropagation();closeIP()}}};
 document.addEventListener('mousedown',IP.md,true);document.addEventListener('keydown',IP.kd,true);el.querySelector('.ip-s').focus();
}
function mountIcon(f,o,id){const host=$(id);
 const paint=()=>{host.innerHTML=`<button type="button" class="ib wide" aria-label="Icon: ${esc(o[f.k])}. Change icon">${ic(o[f.k],20,'currentColor')}<span>${esc(o[f.k])}</span>${I_DN}</button>`;
  host.firstChild.onclick=e=>openIconPicker(e.currentTarget,o[f.k],n=>{o[f.k]=n;paint();draw()})};paint()}

/* ---------- row lists (one line per row, columns joined by a separator) ---------- */
const splitJoin=f=>(f.join&&f.join!=='\n')?f.join.trim():'\n';
function parseList(f,val){const cols=f.cols||[{}],ch=(f.sep||' | ').trim();
 return String(val||'').split(splitJoin(f)).map(s=>s.replace(/\r/g,'').trim()).filter(s=>s!=='').map(line=>{if(cols.length==1)return [line];
  const out=[];let rest=line;for(let i=0;i<cols.length-1;i++){const j=rest.indexOf(ch);if(j<0){out.push(rest.trim());rest=''}else{out.push(rest.slice(0,j).trim());rest=rest.slice(j+ch.length)}}out.push(rest.trim());return out})}
const serList=(f,rows)=>rows.map(r=>(f.cols||[{}]).length==1?r[0]:r.join(f.sep||' | ')).join(f.join||'\n');
function mountList(f,o,id){const host=$(id),cols=f.cols||[{}],max=f.max||8,min=f.min||1;let rows=parseList(f,o[f.k]);if(!rows.length)rows=[cols.map(c=>c.t=='icon'?'sparkles':'')];
 const commit=()=>{o[f.k]=serList(f,rows);draw()},blank=()=>cols.map(c=>c.t=='icon'?'sparkles':c.t=='num'?'50':c.t=='sel'?c.o[0]:'');
 const cell=(c,v,ci)=>c.t=='sel'?`<select data-c="${ci}" aria-label="${esc(c.ph||f.l)}">${c.o.map(x=>`<option${x==v?' selected':''}>${esc(x)}</option>`).join('')}</select>`:c.t=='icon'?`<button type="button" class="ib" data-c="${ci}" aria-label="Icon: ${esc(v||'sparkles')}. Change icon" title="${esc(v||'sparkles')}">${ic(v||'sparkles',20,'currentColor')}</button>`
  :`<input type="${c.t=='num'?'number':'text'}" class="${c.t=='num'?'nm':''}" data-c="${ci}" value="${esc(v)}" placeholder="${esc(c.ph||'')}" aria-label="${esc(c.ph||f.l)}"${c.t=='num'?' step="any"':''}>`;
 const act=i=>`<span class="lr-act"><button type="button" class="xb" data-a="up" aria-label="Move up"${i==0?' disabled':''}>${I_UP}</button><button type="button" class="xb" data-a="dn" aria-label="Move down"${i==rows.length-1?' disabled':''}>${I_DN}</button><button type="button" class="xb" data-a="rm" aria-label="Remove"${rows.length<=min?' disabled':''}>${I_X}</button></span>`;
 function render(fi){host.innerHTML=rows.map((r,i)=>{const ic0=cols[0].t=='icon';return `<div class="lr" data-i="${i}"><div class="lr-main">${cell(cols[0],r[0],0)}${cols[1]&&!f.stack?cell(cols[1],r[1],1):''}${act(i)}</div>${ic0&&cols[2]?`<div class="lr2">${cell(cols[2],r[2],2)}</div>`:''}${f.stack&&cols[1]?`<div>${cell(cols[1],r[1]||cols[1].o[0],1)}</div>`:''}</div>`}).join('')
  +`<div class="lf"><button type="button" class="btn alt sm" data-add${rows.length>=max?' disabled':''}>Add ${f.add||'row'}</button><span class="msg">${rows.length} of ${max}</span></div>`;
  if(fi!=null){const r=host.querySelector(`.lr[data-i="${fi}"]`);const t=r&&(r.querySelector('input')||r.querySelector('button'));if(t)t.focus()}}
 host.oninput=e=>{const t=e.target,row=t.closest('.lr');if(!row||t.dataset.c==null)return;rows[+row.dataset.i][+t.dataset.c]=t.value;commit()};
 host.onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const row=b.closest('.lr'),i=row?+row.dataset.i:-1;
  if(b.dataset.add!=null){rows.push(blank());render(rows.length-1);commit()}
  else if(b.classList.contains('ib')){const c=+b.dataset.c;openIconPicker(b,rows[i][c],n=>{rows[i][c]=n;render();commit()})}
  else if(b.dataset.a=='rm'){rows.splice(i,1);render(Math.min(i,rows.length-1));commit()}
  else if(b.dataset.a=='up'){[rows[i-1],rows[i]]=[rows[i],rows[i-1]];render(i-1);commit()}
  else if(b.dataset.a=='dn'){[rows[i+1],rows[i]]=[rows[i],rows[i+1]];render(i+1);commit()}};
 render()}

/* ---------- caption tiers: "lead / !!g special / small" ---------- */
const TEF={'':'Auto',g:'Glitch',w:'Write',p:'Pop'};
function parseTiers(v){return String(v||'').split('/').map(s=>s.trim()).filter(Boolean).slice(0,4).map(tr=>{const m=tr.match(/^(!!?)(?:([gwp])(?=\s))?\s*/);return m&&m[0]?{st:m[1]=='!!'?'special':'bold',ef:m[2]||'',tx:tr.slice(m[0].length)}:{st:'thin',ef:'',tx:tr}})}
const serTiers=rows=>rows.map(r=>{const sp=/^[gwp]\s/.test(r.tx)?' ':'';return(r.st=='special'?'!!'+(r.ef?r.ef+' ':sp):r.st=='bold'?'!'+sp:'')+r.tx}).join(' / ');
function mountTiers(f,o,id){const host=$(id),max=4;let rows=parseTiers(o[f.k]);if(!rows.length)rows=[{st:'thin',ef:'',tx:''}];
 const commit=()=>{o[f.k]=serTiers(rows);draw()};
 const act=i=>`<span class="lr-act"><button type="button" class="xb" data-a="up" aria-label="Move up"${i==0?' disabled':''}>${I_UP}</button><button type="button" class="xb" data-a="dn" aria-label="Move down"${i==rows.length-1?' disabled':''}>${I_DN}</button><button type="button" class="xb" data-a="rm" aria-label="Remove"${rows.length<=1?' disabled':''}>${I_X}</button></span>`;
 function render(fi){host.innerHTML=rows.map((r,i)=>`<div class="lr" data-i="${i}"><div class="lr-main"><select class="tsel" data-c="st" aria-label="Line style"><option value="thin"${r.st=='thin'?' selected':''}>Thin</option><option value="bold"${r.st=='bold'?' selected':''}>Bold</option><option value="special"${r.st=='special'?' selected':''}>Special</option></select>${r.st=='special'?`<select class="efs" data-c="ef" aria-label="Special word effect">${Object.entries(TEF).map(([k,v])=>`<option value="${k}"${r.ef==k?' selected':''}>${v}</option>`).join('')}</select>`:''}${act(i)}</div><input type="text" data-c="tx" value="${esc(r.tx)}" placeholder="Words for this line" aria-label="Words for this line"></div>`).join('')
  +`<div class="lf"><button type="button" class="btn alt sm" data-add${rows.length>=max?' disabled':''}>Add line</button><span class="msg">${rows.length} of ${max}</span></div><p class="msg tip">Tip: wrap words in [ ] to highlight them, or { } to make a pill.</p>`;
  if(fi!=null){const r=host.querySelector(`.lr[data-i="${fi}"]`),t=r&&r.querySelector('input');if(t)t.focus()}}
 host.oninput=e=>{const t=e.target,row=t.closest('.lr');if(!row||t.tagName!='INPUT')return;rows[+row.dataset.i].tx=t.value;commit()};
 host.onchange=e=>{const t=e.target,row=t.closest('.lr');if(!row||t.tagName!='SELECT')return;rows[+row.dataset.i][t.dataset.c]=t.value;if(t.dataset.c=='st'&&t.value!='special')rows[+row.dataset.i].ef='';render();commit()};
 host.onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const row=b.closest('.lr'),i=row?+row.dataset.i:-1;
  if(b.dataset.add!=null){rows.push({st:'thin',ef:'',tx:''});render(rows.length-1);commit()}
  else if(b.dataset.a=='rm'){rows.splice(i,1);render(Math.min(i,rows.length-1));commit()}
  else if(b.dataset.a=='up'){[rows[i-1],rows[i]]=[rows[i],rows[i-1]];render(i-1);commit()}
  else if(b.dataset.a=='dn'){[rows[i+1],rows[i]]=[rows[i],rows[i+1]];render(i+1);commit()}};
 render()}
