// Eclipse skill: moving minimalist posters in black, white and one red. 9:16 only.
// Skill by Final Phase (MIT). Art library: CC0 / public domain, see /art/CREDITS.txt.
const EINK='#0a0909',EWHITE='#f2f2f2',ELIGHT='radial-gradient(ellipse 78% 56% at 50% 46%,#ffffff 0%,#f6f4f5 22%,#dcd8d9 46%,#b3adad 70%,#8a8383 90%,#766d6d 100%)';
const FF="'Inter Tight',Arial,sans-serif";
const oe=x=>x>=1?1:x<=0?0:1-Math.pow(2,-10*x),io=x=>{x=clamp(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2};
const mixh=(a,b,k)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),x=p(a),y=p(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*k).toString(16).padStart(2,'0')).join('')};
const ART={bulb:['bulb',498,1000],watch:['watch_face',863,1000],helmet:['helmet',616,1000],tv:['tv',1000,952],gramophone:['gramo',1000,504],hourglass:['hourglass',1000,953],bust:['bust',710,1000],typewriter:['typew',1000,542],chimp:['chimp',1000,719],magnet:['magnet',1000,498],binoculars:['bino',1000,319],saturn:['saturn',1000,406],hand:['hand',1000,465],chair:['chair',549,1000],reel:['reel',1000,995],diver:['diver',229,710],jet:['sr71',1000,259]};
const G={dur:5,speed:1,anim:'blur',font:'Inter Tight',size:100,tcOn:false,tc:'#0a0909',bgOn:false,bg:'#000000',grain:false,vig:false,fps:'30',res:'1080p'};
const FONTS={'Inter Tight':FF};
const GF=[{k:'dur',l:'Duration (s)',t:'num',min:3,max:12,step:.5},{k:'speed',l:'Animation speed',t:'num',min:.5,max:2,step:.1},{k:'size',l:'Overall scale %',t:'num',min:60,max:140,step:5},
 {k:'grain',l:'Film grain',t:'chk'},{k:'vig',l:'Vignette',t:'chk'},{k:'fps',l:'Frame rate',t:'sel',o:['24','30','60']},{k:'res',l:'Export size',t:'sel',o:['720p','1080p']}];
const ENT=['right','left','up','down','rise'];
const PF=v=>({k:'pic',l:'Picture',t:'sel',o:Object.keys(ART),v}),EF=v=>({k:'enter',l:'Enters from',t:'sel',o:ENT,v}),GRF=(v,o=['light','dark'])=>({k:'ground',l:'Ground',t:'sel',o,v});
const TF=(s,b,w=160)=>[{k:'small',l:'Small line',v:s},{k:'big',l:'Big line',v:b},{k:'size',l:'Big line size',t:'num',min:110,max:190,step:2,v:w},{k:'pace',l:'Word delay (s)',t:'num',min:.12,max:.5,step:.01,v:.24}];

function pic(n,cx,cy,bw,bh,x=''){const [f,w,h]=ART[n]||ART.bulb,r=w/h,pw=Math.min(bw,bh*r),ph=pw/r;return `<img src="/art/${f}.webp" width="${pw|0}" height="${ph|0}" alt="" style="position:absolute;left:${(cx-pw/2).toFixed(1)}px;top:${(cy-ph/2).toFixed(1)}px;width:${pw.toFixed(1)}px;height:${ph.toFixed(1)}px;${x}">`}
const camOf=(d,t)=>{const k=1-oe(t/.8),A=640;return {x:d=='right'?A*k:d=='left'?-A*k:0,y:d=='up'?A*k:d=='down'?-A*k:0}};
const lay=(h,d,c,t)=>`<div style="position:absolute;inset:0;transform:translate(${((c.x-t*9)*d).toFixed(1)}px,${(c.y*d).toFixed(1)}px)">${h}</div>`;
const hair=(x,y,w,h,o=.9)=>`<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:currentColor;opacity:${o}"></div>`;
const corners=()=>hair(890,96,270,2)+hair(1024,290,2,390)+hair(56,1600,2,400)+hair(150,1800,190,2);
const micro=(txt,x,y,head)=>`<div style="position:absolute;left:${x}px;top:${y}px;white-space:pre;font:${head?'800 42px/1.28':'700 14px/1.6'} ${FF};letter-spacing:${head?'-.01em':'.14em'};${head?'':'text-transform:uppercase'}">${esc(txt)}</div>`;
const roundel=(x,y,mid,t)=>`<svg style="position:absolute;left:${x-60}px;top:${y-60}px" width="120" height="120" viewBox="-60 -60 120 120"><defs><path id="rdp" d="M0,-45a45,45 0 1,1 0,90a45,45 0 1,1 0,-90"/></defs><g transform="rotate(${(t*24).toFixed(1)})"><text font-family="Inter Tight,Arial" font-size="12" font-weight="700" letter-spacing="2.4" fill="currentColor"><textPath href="#rdp">EDIT · EDIT · EDIT · EDIT · </textPath></text></g><text text-anchor="middle" y="9" font-family="Inter Tight,Arial" font-size="26" font-weight="800" fill="currentColor">${esc(mid)}</text></svg>`;
const disc=(cx,cy,r,col,sc=1,x='')=>`<div style="position:absolute;left:${cx-r}px;top:${cy-r}px;width:${2*r}px;height:${2*r}px;border-radius:50%;background:${col};transform:scale(${(+sc).toFixed(3)});${x}"></div>`;
const ring=(cx,cy,r,col,t,spin=9)=>`<svg style="position:absolute;left:${cx-r-4}px;top:${cy-r-4}px" width="${2*r+8}" height="${2*r+8}"><circle cx="${r+4}" cy="${r+4}" r="${r}" fill="none" stroke="${col}" stroke-width="3" stroke-dasharray="0 14" stroke-linecap="round" transform="rotate(${(t*spin).toFixed(1)} ${r+4} ${r+4})"/></svg>`;
function two(small,big,x,y,col,t,t0,o={}){const sw=(small||'').trim().split(/\s+/).filter(Boolean),bw=(big||'').trim().split(/\s+/).filter(Boolean),ss=o.s||84,bs=o.size||160;let k=0;
 const w=(wd,fs)=>{const on=t0+(k++)*(o.pace||.24),e=ease((t-on)/.24);return `<span class="ew" style="opacity:${e.toFixed(3)};transform:translateY(${((1-e)*.2*fs).toFixed(1)}px)">${esc(wd)} </span>`};
 return `<div style="position:absolute;left:${x}px;top:${y}px;color:${col};text-transform:lowercase"><div style="position:absolute;left:${o.sx??46}px;top:0;font:500 ${ss}px/1 ${FF};letter-spacing:-.06em;white-space:nowrap">${sw.map(q=>w(q,ss)).join('')}</div><div style="position:absolute;left:0;top:${Math.round(ss*(sw.length?.66:0))}px;font:${o.w||700} ${bs}px/1 ${FF};letter-spacing:-.066em;white-space:nowrap">${bw.map(q=>w(q,bs)).join('')}</div></div>`}
const wrapE=(W,bg,fg,inner)=>({bg,color:fg,html:`<div style="position:absolute;left:0;top:0;width:1080px;height:1920px;transform:scale(${W/1080});transform-origin:0 0;overflow:hidden;color:${fg}">${inner}</div>`});
const tone=(p)=>p.ground=='dark'?{dk:true,fg:EWHITE,bg:'#000'}:{dk:false,fg:EINK,bg:ELIGHT};
const shd='filter:drop-shadow(0 24px 30px rgba(0,0,0,.35))';

function poster(p,t,a,W,lamp){const k=tone(p),c=camOf(p.enter,t),rise=p.enter=='rise'?560*(1-io(t/.82)):0,lk=lamp?ease((t-.3)/1.1):1,red=lamp?mixh('#5a0000',a,lk):a;
 return wrapE(W,k.bg,k.fg,lay(micro(p.tag,80,112)+corners()+roundel(890,118,'1',t),0,c,t)+lay(ring(540,1010,440,red,t),.7,c,t)+lay(disc(540,880,380,red,.5+.5*oe((t-.1)/.5)),.8,c,t)+lay(pic(p.pic,540,1060+rise,860,1040,k.dk?'':shd),1,c,t)
  +(lamp?`<div style="position:absolute;inset:0;background:#000;opacity:${(1-lk).toFixed(3)}"></div>`:'')+lay(two(p.small,p.big,130,330,k.fg,t,.5,p),.95,c,t))}

const T={
poster:{name:'Poster',desc:'One picture, one red disc, two lines of type',
 fields:[...TF('a lot of','hours'),PF('hourglass'),{k:'tag',l:'Margin note',v:'still rendering'},GRF('light'),EF('right')],
 draw:(p,t,a,W)=>poster(p,t,a,W,false)},

lamp:{name:'Lamp',desc:'The poster starts in the dark and the light comes up',
 fields:[...TF('and it builds','the whole edit',140),PF('bust'),{k:'tag',l:'Margin note',v:'a message for editors'},EF('up')],
 draw:(p,t,a,W)=>poster({...p,ground:'light'},t,a,W,true)},

timer:{name:'Timer',desc:'A red pie drains while the clock counts down',
 fields:[...TF('takes','two minutes',150),PF('bulb'),{k:'total',l:'Timer (seconds)',t:'num',min:10,max:600,step:5,v:120},GRF('light'),EF('left')],
 draw(p,t,a,W){const k=tone(p),c=camOf(p.enter,t),f=1-.78*io((t-.6)/3.6),s=Math.ceil(p.total*f),rt=`${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
  return wrapE(W,k.bg,k.fg,lay(micro('timer',80,112,1)+micro(rt,820,112,1)+corners(),0,c,t)+lay(ring(540,1010,440,a,t),.7,c,t)+lay(`<div style="position:absolute;left:110px;top:580px;width:860px;height:860px;border-radius:50%;background:conic-gradient(${a} 0deg ${(f*360).toFixed(1)}deg,transparent ${(f*360).toFixed(1)}deg)"></div>`,.8,c,t)+lay(pic(p.pic,540,1050,560,1000,k.dk?'':shd),1,c,t)+lay(two(p.small,p.big,130,330,k.fg,t,.5,p),.95,c,t))}},

giant:{name:'Giant word',desc:'A grey word behind, a blurred one in front',
 fields:[{k:'word',l:'Giant word',v:'deeper'},...TF('go','deep',170),PF('helmet'),EF('left')],
 draw(p,t,a,W){const c=camOf(p.enter,t),rep=((p.word||'deeper').toLowerCase()+' ').repeat(4),gw=(x,y,sz,col,ex)=>`<div style="position:absolute;left:${x}px;top:${y}px;font:800 ${sz}px/1 ${FF};letter-spacing:-.05em;color:${col};white-space:nowrap;${ex}">${esc(rep)}</div>`;
  return wrapE(W,'#000',EWHITE,lay(corners()+micro('shot 04',80,112),0,c,t)+lay(gw(-160-t*60,780,430,'#585858',''),.55,c,t)+lay(pic(p.pic,610,1330+(p.enter=='rise'?560*(1-io(t/.82)):0),760,980),1,c,t)+lay(gw(-t*170,1500,540,EWHITE,'filter:blur(9px);opacity:.92'),1.3,c,t)+lay(two(p.small,p.big,270,430,EWHITE,t,.5,p),.95,c,t))}},

space:{name:'Negative space',desc:'A tiny figure on a huge block, one small line',
 fields:[{k:'small',l:'Small line',v:'so most people'},PF('chair'),{k:'tag',l:'Margin note',v:'text 1 / 003'},EF('right')],
 draw(p,t,a,W){const c=camOf(p.enter,t);
  return wrapE(W,ELIGHT,EINK,lay(micro(p.tag,80,1690)+hair(150,1800,190,2),0,c,t)+lay(`<div style="position:absolute;left:310px;top:1200px;width:780px;height:800px;background:#000"></div>`,.9,c,t)+lay(pic(p.pic,690,985,260,430),1,c,t)+lay(two(p.small,'',330,640,EINK,t,.7,{pace:.3}),.95,c,t))}},

multiply:{name:'Multiply',desc:'Copies of one picture turn round a red hub',
 fields:[...TF('and then','everywhere',150),PF('tv'),{k:'n',l:'Copies',t:'num',min:3,max:12,step:1,v:8},GRF('light'),EF('right')],
 draw(p,t,a,W){const k=tone(p),c=camOf(p.enter,t),N=p.n|0,R=300+N*14,bs=Math.min(300,2*Math.PI*R/N*.9);let cp='';
  for(let i=0;i<N;i++){const e=oe((t-(.4+i*.14))/.35),an=i/N*2*Math.PI-Math.PI/2+t*.35;cp+=pic(p.pic,540+Math.cos(an)*R,1020+Math.sin(an)*R,bs,bs,`transform:scale(${e.toFixed(3)});${k.dk?'':shd}`)}
  return wrapE(W,k.bg,k.fg,lay(micro('x '+N,80,112,1)+corners(),0,c,t)+lay(ring(540,1020,R+90,a,t),.7,c,t)+lay(disc(540,1020,230,a,.4+.6*oe((t-.1)/.5)),.8,c,t)+lay(cp,1,c,t)+lay(two(p.small,p.big,130,330,k.fg,t,.5,p),.95,c,t))}},

numbered:{name:'Numbered discs',desc:'Red discs pop in, one number per word',
 fields:[...TF('three','things',160),{k:'n',l:'Discs',t:'num',min:2,max:6,step:1,v:3},EF('down')],
 draw(p,t,a,W){const c=camOf(p.enter,t),N=p.n|0;let d='';
  for(let i=0;i<N;i++){const e=oe((t-(.6+i*.45))/.4),x=400+(i%2)*280,y=800+i*(N>4?170:230);d+=disc(x,y,110,a,.3+.7*e,`opacity:${e.toFixed(3)}`)+`<div style="position:absolute;left:${x-110}px;top:${y-110}px;width:220px;height:220px;display:flex;align-items:center;justify-content:center;font:800 110px/1 ${FF};letter-spacing:-.05em;color:#fff;opacity:${e.toFixed(3)}">${i+1}</div>`}
  return wrapE(W,'#000',EWHITE,lay(micro('no. '+String(N).padStart(2,'0'),80,112,1)+corners()+roundel(890,118,String(N),t),0,c,t)+lay(d,.9,c,t)+lay(two(p.small,p.big,130,330,EWHITE,t,.5,p),.95,c,t))}},

eclipse:{name:'Eclipse',desc:'A black disc closes over the red one. Once, at the end',
 fields:[...TF('the','eclipse',170),{k:'at',l:'Eclipse starts (s)',t:'num',min:1,max:5,step:.1,v:2.6},EF('right')],
 draw(p,t,a,W){const c=camOf(p.enter,t),k=io((t-p.at)/.7),m=io((t-p.at+.5)/.9),fx=900+(540-900)*m,fy=-520+(700+520)*m,co=oe((t-p.at-.3)/.6),fg=mixh(EINK,EWHITE,k);
  return wrapE(W,ELIGHT,fg,`<div style="position:absolute;inset:0;background:#000;opacity:${k.toFixed(3)}"></div>`+lay(micro('last word',80,112)+corners(),0,c,t)+lay(disc(540,700,430,a,.5+.5*oe((t-.1)/.5))+disc(fx,fy,430,'#000',1,`box-shadow:0 0 ${(70*co).toFixed(0)}px ${(10*co).toFixed(0)}px ${a}`),.8,c,t)+lay(two(p.small,p.big,130,1130,fg,t,.5,p),.95,c,t))}}
};
const SKILL={id:'eclipse',name:'Eclipse',tagline:'Moving minimalist posters in black, white and one red.',accent:'#d30d0f',start:'poster',fmt:'9:16',lock:'9:16',
 css:`.ew{display:inline-block;white-space:pre}.tc *{color:var(--tc)!important}`,
 fontFiles:[{fam:'Inter Tight',w:'100 900',st:'normal',src:'/fonts/intertight.woff2'}]};
