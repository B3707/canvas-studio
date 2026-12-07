// Graphite skill: grey graph-paper cards with one greyscale 3D object, and white captions with a red glowing word.
// Skill by Final Phase (MIT, see /skills/GRAPHITE-LICENSE.txt). The 3D objects are three.js (MIT), rendered in the browser.
let G3=null;
const eOut=ease,eIO=x=>{x=clamp(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2},eBack=(x,s=1.6)=>{x=clamp(x);const c=s+1;return 1+c*Math.pow(x-1,3)+s*Math.pow(x-1,2)},lerp=(a,b,p)=>a+(b-a)*p;
const mixRGB=(a,b,p)=>{const pa=[1,3,5].map(i=>parseInt(a.slice(i,i+2),16)),pb=[1,3,5].map(i=>parseInt(b.slice(i,i+2),16));return 'rgb('+pa.map((v,i)=>Math.round(lerp(v,pb[i],p))).join(',')+')'};
const GK_READY=(async()=>{G3=await import('/skills/graphite3d.js');await G3.init()})().catch(e=>console.error('Graphite 3D could not start',e));
const abs='position:absolute;';
const G={dur:4.5,speed:1,anim:'blur',font:'PJS',size:100,tcOn:false,tc:'#4a4a4a',bgOn:false,bg:'#dcdcdc',grain:false,vig:false,fps:'30',res:'1080p'};
const FONTS={PJS:"'PJS',Arial,sans-serif"};
const GF=[{k:'dur',l:'Duration (s)',t:'num',min:2,max:12,step:.5},{k:'speed',l:'Animation speed',t:'num',min:.5,max:2,step:.1},{k:'size',l:'Overall scale %',t:'num',min:60,max:140,step:5},
 {k:'grain',l:'Film grain',t:'chk'},{k:'vig',l:'Vignette',t:'chk'},{k:'fps',l:'Frame rate',t:'sel',o:['24','30','60']},{k:'res',l:'Export size',t:'sel',o:['720p','1080p']}];
const OBJS=['tag','free','calendar','phone','tiles','clock','card','eyes'];
const lay=(W,H)=>H>W?{G:.79*W,cy:.5*H,t1:.192*H,t2:.237*H,tS:.05*H,sub:.79*H,subS:.05*H,subH:.085*H,cap:.7*H,capS:.056*H}:{G:.6*H,cy:.535*H,t1:.07*H,t2:.152*H,tS:.072*H,sub:.912*H,subS:.066*H,subH:.105*H,cap:.8*H,capS:.08*H};

function gridSVG(W,H,L){const G0=L.G,x0=(W-G0)/2,y0=L.cy-G0/2,n=20,M=4,ext=G0*.022;let s=`<svg style="${abs}left:0;top:0" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`;
 for(let i=0;i<=n;i++){const p=i/n*G0;if(i%(n/M)===0)continue;s+=`<line x1="${x0+p}" y1="${y0}" x2="${x0+p}" y2="${y0+G0}" stroke="#7d7d7d" stroke-width="1" opacity=".42"/><line x1="${x0}" y1="${y0+p}" x2="${x0+G0}" y2="${y0+p}" stroke="#7d7d7d" stroke-width="1" opacity=".42"/>`}
 for(let i=0;i<=M;i++){const p=i/M*G0;s+=`<line x1="${x0+p}" y1="${y0-ext}" x2="${x0+p}" y2="${y0+G0+ext}" stroke="#3f3f3f" stroke-width="1.6" opacity=".75"/><line x1="${x0-ext}" y1="${y0+p}" x2="${x0+G0+ext}" y2="${y0+p}" stroke="#3f3f3f" stroke-width="1.6" opacity=".75"/>`}
 for(let i=0;i<M;i++)for(let j=0;j<M;j++)s+=`<circle cx="${x0+(i+.5)*G0/M}" cy="${y0+(j+.5)*G0/M}" r="${Math.max(1.6,G0*.0026)}" fill="#444" opacity=".8"/>`;return s+'</svg>'}
function swooshSVG(W,H,L,v,age){const G0=L.G,gx=(W-G0)/2,gy=L.cy-G0/2,V=H>W;
 const P=[[[gx-.05*G0,H+40],[gx-.02*G0,gy+.55*G0],[gx+.5*G0,gy+.05*G0],[gx+.92*G0,gy+.1*G0]],[[W-gx+.05*G0,H+40],[W-gx+.02*G0,gy+.6*G0],[W-gx-.5*G0,gy+.05*G0],[gx+.1*G0,gy+.12*G0]],[[gx+.15*G0,H+40],[gx+.05*G0,gy+.75*G0],[gx+.75*G0,gy+.2*G0],[W+40,gy-.05*G0]]][v%3];
 return `<svg style="${abs}left:0;top:0" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><path d="M${P[0]} C${P[1]} ${P[2]} ${P[3]}" pathLength="1" fill="none" stroke="#a9a9a9" stroke-opacity=".55" stroke-width="${(V?.13*W:.09*H).toFixed(1)}" stroke-linecap="round" stroke-dasharray="1 1" stroke-dashoffset="${(1-eOut((age-.08)/.6)).toFixed(4)}"/></svg>`}

function cardHTML(p,t,W,H,age,len,obj){const L=lay(W,H),tl=(p.title||'').split('/').map(s=>s.trim()).filter(Boolean).slice(0,2),pace=+p.pace||.28;let k=0;
 const tw=w=>{const a=t-(.25+(k++)*pace);if(a<0)return `<span class="gtw" style="opacity:0">${esc(w)}</span>`;const q=clamp(a/.24),e=eOut(q),bl=(1-e)*5;return `<span class="gtw" style="opacity:${clamp(a/.07).toFixed(3)};color:${mixRGB('#b4b4b4','#4a4a4a',e)};transform:translateY(${((1-e)*.22).toFixed(3)}em);filter:${bl>.05?`blur(${bl.toFixed(2)}px)`:'none'}">${esc(w)}</span>`};
 const line=(txt,ty)=>`<div class="gtl" style="top:${(ty-L.tS*.55).toFixed(1)}px;font-size:${L.tS.toFixed(1)}px">${txt.split(/\s+/).filter(Boolean).map(tw).join('')}</div>`;
 let html=tl.length>1?line(tl[0],L.t1)+line(tl[1],L.t2):tl.length?line(tl[0],L.t2):'';
 const sub=(p.sub||'').trim();
 if(sub){const hand=p.subStyle=='hand',fs=hand?L.subH:(p.subBig?L.subS*1.35:L.subS),on0=.25+k*pace+.2;
  html+=`<div class="gsub" style="top:${(L.sub-fs*.55).toFixed(1)}px;font-size:${fs.toFixed(1)}px">${sub.split(/\s+/).map((w,i)=>{const a=t-(on0+i*pace);
   if(hand){const q=eOut(a/.32);return `<span class="ghw" style="opacity:${a<0?0:1};clip-path:inset(-20% ${((1-q)*100).toFixed(2)}% -20% -5%)">${esc(w)}</span>`}
   return tw(w)}).join('')}</div>`}
 const push=1+.03*clamp(age/len),S=Math.round(L.G*1.32),ds=`${(S*.016).toFixed(1)}px ${(S*.028).toFixed(1)}px ${(S*.022).toFixed(1)}px`;
 return `<div class="gcard"><div class="gcin" style="transform:scale(${push.toFixed(5)})"><div class="gcbg"></div><div class="gstreak" style="transform:translate(${(age*W*.018).toFixed(2)}px,${(age*-W*.006).toFixed(2)}px)"></div>${swooshSVG(W,H,L,+p.swoosh||0,age)}${gridSVG(W,H,L)}${html}</div>`
  +`<div style="${abs}left:${((W-S)/2).toFixed(1)}px;top:${(L.cy-S/2).toFixed(1)}px;width:${S}px;height:${S}px;transform:scale(${push.toFixed(5)})"><canvas class="g3" data-obj="${obj}" data-age="${age.toFixed(4)}" data-big="${esc(p.big||'')}" data-small="${esc(p.small||'')}" data-ring="${p.ring||''}" width="1024" height="1024" style="display:block;width:${S}px;height:${S}px;filter:grayscale(1) drop-shadow(${ds} rgba(0,0,0,.34))"></canvas></div></div>`}

const hexA=(h,al)=>`rgba(${[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)).join(',')},${al})`;
const glow=(a,st)=>st=='r'?`color:${a};text-shadow:0 0 6px ${hexA(a,.95)},0 0 22px ${hexA(a,.85)},0 0 48px ${hexA(a,.55)},0 4px 18px rgba(0,0,0,.4)`:st=='R'?`color:${a};text-shadow:0 0 8px ${hexA(a,.95)},0 0 26px ${hexA(a,.9)},0 0 60px ${hexA(a,.6)},0 4px 18px rgba(0,0,0,.4)`:'';
const SKM={Sans:'s','Red script':'r','White script':'w','Big red sans':'R'};
function capHTML(rows,t,W,H,pace,stagger,ac){const L=lay(W,H),lines=rows.map(r=>r.split('|').map(s=>s.trim())).filter(r=>r[0]).slice(0,4);let k=0;const DX=[-.3,.45,-.15,.3];
 const body=lines.map((r,i)=>{const st=SKM[r[1]]||'s',kz={s:1,r:1.32,w:1.22,R:1.75}[st],mt=st=='r'||st=='w'?-.22:0;
  return `<div class="gcl" style="left:${stagger?DX[i%4]:0}em">${r[0].split(/\s+/).slice(0,3).map(w=>{const a=t-(.35+(k++)*pace);if(a<0)return `<span class="gcw ${'g'+st}" style="font-size:${(L.capS*kz).toFixed(1)}px;margin-top:${mt}em;opacity:0;${glow(ac,st)}">${esc(w)}</span>`;
   const q=clamp(a/.2),sc=.62+.38*eBack(q,1.5),bl=(1-eOut(q))*9;let f=bl>.05?`blur(${bl.toFixed(2)}px)`:'';if((st=='r'||st=='R')&&a<.5)f+=(f?' ':'')+`brightness(${(1+.6*(1-clamp(a/.5))).toFixed(3)})`;
   return `<span class="gcw ${'g'+st}" style="font-size:${(L.capS*kz).toFixed(1)}px;margin-top:${mt}em;${glow(ac,st)};opacity:${clamp(a/.09).toFixed(3)};transform:translateY(${((1-eOut(q))*.38).toFixed(3)}em) scale(${sc.toFixed(4)});filter:${f||'none'}">${esc(w)}</span>`}).join('')}</div>`}).join('');
 return `<div class="gcap" style="top:${(L.cap-L.capS*.5*lines.length).toFixed(1)}px;font-size:${L.capS.toFixed(1)}px">${body}</div>`}
const speaker=(W,H)=>{const v=H>W,fh=H*(v?.34:.5),cx=W/2,cy=H*(v?.27:.32);return `<div style="${abs}inset:0;background:radial-gradient(ellipse at 50% 28%,#555a68 0%,#262a34 78%)"></div><div style="${abs}left:${cx-W*.4}px;top:${cy+fh*.5}px;width:${W*.8}px;height:${H}px;border-radius:50% 50% 0 0;background:#2e323e"></div><div style="${abs}left:${cx-fh*.36}px;top:${cy-fh*.5}px;width:${fh*.72}px;height:${fh}px;border-radius:50%;background:#3b404d"></div>`};

const CAPL={k:'lines',l:'Caption lines',t:'list',stack:true,sep:' | ',cols:[{ph:'1 to 3 words'},{t:'sel',o:Object.keys(SKM)}],max:4,add:'line',v:'A year ago | Sans\neverything | Sans\nchanged | Red script'};
const cardTpl=(name,desc,o,extra=[])=>({name,desc,fields:[{k:'title',l:'Title (use / for two lines)',v:o.title},{k:'sub',l:'Subtitle',v:o.sub||''},{k:'subStyle',l:'Subtitle style',t:'sel',o:['sans','hand'],v:o.hand?'hand':'sans'},{k:'subBig',l:'Large subtitle',t:'chk',v:!!o.big},{k:'obj',l:'3D object',t:'sel',o:OBJS,v:o.obj},...extra,{k:'swoosh',l:'Swoosh shape',t:'num',min:0,max:2,step:1,v:o.sw||0},{k:'pace',l:'Word delay (s)',t:'num',min:.12,max:.5,step:.01,v:.28}],
 draw:(p,t,a,W,H)=>({bg:'#dcdcdc',color:'#4a4a4a',html:cardHTML(p,t,W,H,t,2.4,p.obj)})});
const T={
caption:{name:'Caption',desc:'White sans, one red glowing word, on the speaker',
 fields:[CAPL,{k:'stagger',l:'Stagger the lines',t:'chk',v:true},{k:'pace',l:'Word delay (s)',t:'num',min:.12,max:.5,step:.01,v:.28}],
 draw:(p,t,a,W,H)=>({bg:'#262a34',color:'#fff',html:speaker(W,H)+capHTML(p.lines.split('\n'),t,W,H,+p.pace||.28,p.stagger,a)})},
cut:{name:'Hard cut',desc:'Speaker with captions, then a hard cut to a card',
 fields:[{...CAPL,k:'lines',v:'Everything | Sans\nchanged | Red script'},{k:'title',l:'Card title (use / for two lines)',v:'Millions of views'},{k:'sub',l:'Card subtitle',v:'in a week'},{k:'obj',l:'3D object',t:'sel',o:OBJS,v:'phone'},{k:'at',l:'Cut at (s)',t:'num',min:1,max:4,step:.1,v:2},{k:'pace',l:'Word delay (s)',t:'num',min:.12,max:.5,step:.01,v:.28}],
 draw:(p,t,a,W,H)=>t<p.at?{bg:'#262a34',color:'#fff',html:speaker(W,H)+capHTML(p.lines.split('\n'),t,W,H,+p.pace||.28,true,a)}:{bg:'#dcdcdc',color:'#4a4a4a',html:cardHTML({...p,subStyle:'hand'},t-p.at,W,H,t-p.at,2.4,p.obj)}},
tag:cardTpl('Price tag','A swinging price tag',{title:'Hiring an artist',sub:'didn’t come cheap.',hand:1,obj:'tag'},[{k:'big',l:'Tag price',v:'$$$'},{k:'small',l:'Tag label',v:'PRICE'}]),
free:cardTpl('Free tag','The same tag, saying free',{title:'Completely free',sub:'for everyone.',hand:1,obj:'free',sw:1},[{k:'big',l:'Tag word',v:'FREE'},{k:'small',l:'Tag label',v:'NEW SKILL'}]),
calendar:cardTpl('Calendar','Tear-off pages, faster and faster',{title:'Spending months',sub:'learning the tool',obj:'calendar',sw:2}),
phone:cardTpl('Phone views','A view counter climbs to 4.8 million',{title:'Millions of views',sub:'in a week',hand:1,obj:'phone'}),
tiles:cardTpl('App tiles','Three app tiles pop in a row',{title:'Build a story',sub:'with three apps',hand:1,obj:'tiles',sw:1}),
clock:cardTpl('Clock','Hands race through the night, then it rings',{title:'Go to sleep, / wake up',sub:'the next day',hand:1,obj:'clock',sw:2},[{k:'ring',l:'Rings at (s)',t:'num',min:.8,max:3,step:.1,v:1.6}]),
card:cardTpl('Metal card','A metal card spins in',{title:'Your subscription',sub:'',obj:'card'}),
eyes:cardTpl('Eyes','Two glowing eyes and one blink',{title:'Always watching',sub:'Eyeshine',big:1,obj:'eyes',sw:1})
};
const SKILL={id:'graphite',name:'Graphite',tagline:'Grey-card talking-head reels with a 3D object on every card.',accent:'#ff2a24',start:'tag',fmt:'9:16',ready:GK_READY,
 after(root){if(!G3)return;root.querySelectorAll('canvas.g3').forEach(c=>{const g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);g.drawImage(G3.renderObject(c.dataset.obj,+c.dataset.age,{big:c.dataset.big,small:c.dataset.small,ring:c.dataset.ring}),0,0,c.width,c.height)})},
 css:`.gcap{position:absolute;left:0;right:0;text-align:center}.gcl{position:relative;white-space:nowrap;line-height:1.02}.gcw{display:inline-block;white-space:nowrap;margin:0 .12em}
.gs{font-family:'PJS';font-weight:800;color:#fff;letter-spacing:-.035em;text-shadow:0 2px 4px rgba(0,0,0,.35),0 6px 26px rgba(0,0,0,.45)}
.gr{font-family:'Kaushan';color:#ff2a24;text-shadow:0 0 6px rgba(255,70,60,.95),0 0 22px rgba(255,20,20,.85),0 0 48px rgba(255,0,0,.55),0 4px 18px rgba(0,0,0,.4)}
.gw{font-family:'Kaushan';color:#fff;text-shadow:0 0 6px rgba(255,255,255,.9),0 0 20px rgba(255,255,255,.6),0 4px 18px rgba(0,0,0,.45)}
.gR{font-family:'PJS';font-weight:800;color:#ff2a24;letter-spacing:-.04em;text-shadow:0 0 8px rgba(255,90,80,.95),0 0 26px rgba(255,20,20,.9),0 0 60px rgba(255,0,0,.6),0 4px 18px rgba(0,0,0,.4)}
.gcard{position:absolute;inset:0;overflow:hidden;background:#dcdcdc}.gcin{position:absolute;inset:0;transform-origin:50% 50%}
.gcbg{position:absolute;inset:0;background:radial-gradient(ellipse 80% 65% at 50% 46%,#e8e8e8 0%,#dedede 55%,#cdcdcd 100%)}
.gstreak{position:absolute;left:-30%;top:-30%;width:160%;height:160%;filter:blur(16px);opacity:.9;background:repeating-linear-gradient(118deg,rgba(255,255,255,0) 0%,rgba(255,255,255,.55) 5%,rgba(255,255,255,0) 10%,rgba(0,0,0,.05) 15%,rgba(255,255,255,0) 21%,rgba(255,255,255,.35) 25%,rgba(255,255,255,0) 31%)}
.gtl,.gsub{position:absolute;left:0;right:0;text-align:center;white-space:nowrap;line-height:1}.gtw{display:inline-block;font-family:'PJS';font-weight:700;letter-spacing:-.045em;margin:0 .11em;color:#4a4a4a}
.ghw{display:inline-block;font-family:'Brush';color:#5c5c5c;margin:0 .12em}.tc *{color:var(--tc)!important}`,
 fontFiles:[{fam:'PJS',w:'200 800',st:'normal',src:'/fonts/plusjakartasans.woff2'},{fam:'Kaushan',w:400,st:'normal',src:'/fonts/kaushanscript.woff2'},{fam:'Brush',w:400,st:'normal',src:'/fonts/caveatbrush.woff2'}]};
