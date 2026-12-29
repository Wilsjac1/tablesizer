/* The planner's brain: what is in the room, whether it works, and every control. The 3D model lives in studio.js and listens to this. */
(function(){
var $=function(s){return document.querySelector(s)},$$=function(s){return Array.prototype.slice.call(document.querySelectorAll(s))},D=document;
var CHAIR=26; // inches from the table edge to the back of an occupied chair
var S={l:252,w:168,n:10,s:36,c:48,sh:'rectangle',wall:false,u:'imp',tl:0,tw:0,ox:0,oy:0,door:'2.-94.1',win:true,scr:true,rug:true,plant:true,top:'walnut',base:'black',chair:'cream',floor:'oak',paint:'white',name:''};
var START=JSON.parse(JSON.stringify(S)),NUM=['l','w','n','s','c','tl','tw','ox','oy'],YES=['wall','win','scr','rug','plant'],TXT=['door','top','base','chair','floor','paint'];
function read(search){var q=new URLSearchParams(search),o=JSON.parse(JSON.stringify(START));
 NUM.forEach(function(k){if(q.has(k)&&q.get(k)!==''&&!isNaN(+q.get(k)))o[k]=+q.get(k)});YES.forEach(function(k){if(q.has(k))o[k]=q.get(k)==='1'});
 TXT.forEach(function(k){if(/^[a-z0-9.-]{1,16}$/i.test(q.get(k)||''))o[k]=q.get(k)});if(TP.SHAPES.indexOf(q.get('sh'))>-1)o.sh=q.get('sh');if(q.get('u')==='met')o.u='met';
 if(q.get('n')==='0'){o.n=0}if(q.has('name'))o.name=q.get('name').slice(0,60);o.l=Math.min(720,Math.max(96,o.l));o.w=Math.min(720,Math.max(96,o.w));if(o.w>o.l){var x=o.l;o.l=o.w;o.w=x}return o}
function write(o){var p=new URLSearchParams({l:o.l,w:o.w,n:o.n,s:o.s,c:o.c,sh:o.sh});NUM.concat(YES,TXT,['name']).forEach(function(k){if(!p.has(k)&&o[k]!==START[k])p.set(k,o[k]===true?'1':o[k]===false?'0':o[k])});if(o.u==='met')p.set('u','met');return p.toString()}
S=read(location.search);
var met=function(){return S.u==='met'};
function fmt(i){if(met()){var cm=i*2.54;return cm>=100?(cm/100).toFixed(2)+' m':Math.round(cm)+' cm'}var f=Math.floor(i/12),r=Math.round(i%12);if(r===12){f++;r=0}return f?(f+'′'+(r?' '+r+'″':'')):r+'″'}
/** Reads 20, 20.5, 20' 6", 20 6, 6.1 m, 610 cm or 246 in. A plain number is feet, or meters in metric. */
function parse(v){v=String(v).trim().toLowerCase().replace(/[′’]/g,"'").replace(/[″”]/g,'"');var m;if((m=v.match(/^([\d.]+)\s*cm$/)))return m[1]/2.54;if((m=v.match(/^([\d.]+)\s*mm$/)))return m[1]/25.4;if((m=v.match(/^([\d.]+)\s*m$/)))return m[1]/.0254;if((m=v.match(/^([\d.]+)\s*(?:in|")$/)))return +m[1];
 if((m=v.match(/^([\d.]+)\s*(?:'|ft|\s)\s*(?:([\d.]+)\s*(?:"|in)?)?$/)))return m[1]*12+(+m[2]||0);if(/^[\d.]+$/.test(v))return met()?v/.0254:v*12;return NaN}
var short=function(sh){return TP.LABEL[sh].toLowerCase()};

/* ---------- does it work? ---------- */
function solve(S){
 var auto=!S.n&&!S.tl,r=TP.plan({roomL:S.l,roomW:S.w,seats:S.tl||auto?0:S.n,spacing:S.s,clearance:S.c,shape:S.sh,wall:S.wall}),RL=S.l,RW=S.w,notes=[],t;
 if(S.tl)t={L:S.tl,W:S.sh==='round'||S.sh==='v'?S.tl:S.tw||TP.widthFor(S.tl)[1]};
 else if(r.fits&&r.table)t=r.table;
 else if(r.max)t={L:r.max.L,W:r.max.W};
 else t=S.sh==='round'?{L:42,W:42}:S.sh==='u'?{L:60,W:72}:S.sh==='v'?{L:60,W:60}:{L:Math.max(48,Math.floor((RL-84)/6)*6),W:36};
 var f=TP.footprint(S.sh,t),cz=S.wall?20:0,turn=S.sh==='u'||S.sh==='v';
 var mx=Math.max(0,(RL-cz-f.x)/2-4),mz=Math.max(0,(RW-f.y)/2-4),x=Math.max(-mx,Math.min(mx,S.ox)),z=Math.max(-mz,Math.min(mz,S.oy)),at=[cz/2+x,z];
 var chairs=TP.chairs(S.sh,t,S.s).map(function(c){var a=c.x-f.x/2,b=c.y-f.y/2;return turn?{x:-a,y:-b,a:c.a+180}:{x:a,y:b,a:c.a}});
 var ask=!S.tl&&S.n&&r.fits?Math.min(S.n,chairs.length):0;
 if(ask&&ask<chairs.length)chairs=S.sh==='round'?chairs.slice(0,ask).map(function(c,i){var q=2*Math.PI*i/ask,d=t.L/2+14;return{x:d*Math.cos(q),y:d*Math.sin(q),a:q*180/Math.PI+90}}):chairs.slice(0,ask); // set out exactly the seats asked for
 var clear={left:RL/2+at[0]-f.x/2-cz,right:RL/2-at[0]-f.x/2,back:RW/2+at[1]-f.y/2,front:RW/2-at[1]-f.y/2},sat={left:!turn,right:true,back:true,front:true},low=1e9,side='';
 Object.keys(clear).forEach(function(k){clear[k]=Math.round(clear[k]*10)/10;if(sat[k]&&clear[k]<low){low=clear[k];side=k}});
 var seats=chairs.length,used=seats;
 if(!S.tl&&S.n&&!r.fits){var need=TP.tableFor(S.sh,S.n,S.s),nf=TP.footprint(S.sh,need),gl=Math.ceil((nf.x+2*S.c+cz)/12)*12,gw=Math.ceil((nf.y+2*S.c)/12)*12;
  notes.push({bad:1,text:S.n+' seats need '+(/^(8|11|18)(?!\d)/.test(fmt(need.L))?'an ':'a ')+fmt(need.L)+' '+short(S.sh)+' table. This room takes '+(r.max?r.max.seats:'fewer')+'.',fix:'Grow the room to '+fmt(Math.max(RL,gl,gw))+' × '+fmt(Math.max(RW,Math.min(gl,gw))),set:{l:Math.max(RL,gl,gw),w:Math.max(RW,Math.min(gl,gw)),ox:0,oy:0}})}
 if(low<S.c-.6)notes.push({bad:low<30,text:'Only '+fmt(low)+' from the table to the '+({left:S.wall?'credenza':'left wall',right:'right wall',back:'back wall',front:'front wall'})[side]+'. '+(low<30?'Chairs cannot pull out.':'Chairs pull out, but nobody can pass.'),fix:S.ox||S.oy?'Center the table':S.tl?'Fit the table to the room':'',set:S.ox||S.oy?{ox:0,oy:0}:{tl:0,tw:0,n:0}});
 var d=door(S);if(d){var c=Math.cos,q=[[0,-1],[1,0],[0,1],[-1,0]][d.wall],cx=d.wall%2?q[0]*RL/2:(d.wall===0?d.at:-d.at),czz=d.wall%2?(d.wall===1?d.at:-d.at):q[1]*RW/2,ix=cx-q[0]*18,iz=czz-q[1]*18;
  if(chairs.some(function(h){return Math.abs(at[0]+h.x-ix)<31&&Math.abs(at[1]+h.y-iz)<31}))notes.push({text:'The door swings into a chair.',fix:'Swing it the other way',set:{door:d.wall+'.'+d.at+'.'+(-d.hinge)}});}
 return {sh:S.sh,t:t,f:f,at:at,turn:turn,chairs:chairs,clear:clear,low:low,side:side,pass:Math.max(0,low-CHAIR),seats:used,capacity:seats,max:r.maxSeats,notes:notes,options:r.options||[],door:d,plan:r}}
function door(S){var m=/^([0-3])\.(-?\d+)\.(-?1)$/.exec(S.door);if(!m)return null;var w=+m[1],len=w%2?S.w:S.l,lim=len/2-22;return{wall:w,at:Math.max(-lim,Math.min(lim,+m[2])),hinge:+m[3],w:36}}

/* ---------- changing things ---------- */
var past=[],next=[],R=null,ears=[],held=null,flip=null; // flip = the one room side just typed that made length and width trade places
function set(patch,live){ // live = still dragging: one undo step for the whole drag
 var before=JSON.stringify(S);if(!held)held=before;var one='l' in patch!==('w' in patch)?('l' in patch?'l':'w'):'';
 if(!live&&flip&&one&&one!==flip.k&&S.l===flip.l&&S.w===flip.w)S[flip.k]=flip.v; // the other side was typed next: keep the first number
 Object.keys(patch).forEach(function(k){S[k]=patch[k]});
 S.l=Math.min(720,Math.max(96,S.l));S.w=Math.min(720,Math.max(96,S.w));if(!live){flip=null;if(S.w>S.l){var x=S.l;S.l=S.w;S.w=x;if(one)flip={k:one,v:one==='l'?S.w:S.l,l:S.l,w:S.w}}}
 if(!live){if(held!==JSON.stringify(S)){past.push(held);if(past.length>80)past.shift();next=[]}held=null}go(live)}
function step(a,b){if(!a.length)return;b.push(JSON.stringify(S));S=JSON.parse(a.pop());api.S=S;go()}
var _pt;function track(n,d){clearTimeout(_pt);_pt=setTimeout(function(){var tries=0;(function go2(){if(window.tsTrack)window.tsTrack(n,d||{shape:S.sh,seats:S.n,room_in:[S.l,S.w]});else if(++tries<20)setTimeout(go2,500)})()},900)}

function text(sel,v){var e=$(sel);if(e&&e.textContent!==v)e.textContent=v}
function val(sel,v){var e=$(sel);if(e&&D.activeElement!==e)e.value=v}
function size(t,sh){return sh==='round'?fmt(t.L)+' round':sh==='v'?'2 × '+fmt(t.L):fmt(t.L)+' × '+fmt(t.W)}
function go(live){R=api.R=solve(S);var t=R.t;
 R.options=[{shape:S.sh,label:TP.LABEL[S.sh],L:t.L,W:t.W,seats:R.seats}].concat(R.options.filter(function(o){return o.shape!==S.sh})); // the table on screen comes first
 val('#rl',fmt(S.l));val('#rw',fmt(S.w));val('#tl',fmt(t.L));val('#tw',fmt(t.W));val('#planName',S.name);text('#seatsN',String(S.tl||!S.n?R.seats:S.n));
 $$('[data-set]').forEach(function(b){var k=b.getAttribute('data-set'),v=b.getAttribute('data-v');b.setAttribute('aria-pressed',String(v===null?(k==='door'?!!R.door:!!S[k]):v===String(S[k])))});
 $$('[data-name]').forEach(function(e){var b=$('.sw [data-set='+e.getAttribute('data-name')+'][data-v="'+S[e.getAttribute('data-name')]+'"]');e.textContent=b?b.getAttribute('title'):''});var tw=$('#twField');if(tw)tw.hidden=S.sh==='round'||S.sh==='v';text('#tlLabel',S.sh==='round'?'Diameter':S.sh==='v'?'Each run':'Table length');
 text('#rTable',size(t,S.sh));text('#rSeats',String(R.seats));text('#rClear',fmt(Math.max(0,R.low)));text('#rBehind',fmt(Math.round(R.pass)));
 text('#rPass',R.low>=S.c-.6?(R.pass>=35.5?'Room for a wheelchair behind seated guests':R.pass>=23.5?'Room to walk behind seated guests':'A squeeze behind seated guests'):R.low>=30?'Tight':'Blocked');
 var st=$('#rState');if(st)st.setAttribute('data-ok',R.low>=S.c-.6?(R.pass>=23.5?'yes':'close'):R.low>=30?'tight':'no');
 var nb=$('#notes');if(nb){var note=R.notes[0];nb.hidden=!note;if(note){text('#noteText',note.text);var fx=$('#noteFix');fx.hidden=!note.fix;fx.textContent=note.fix||''}}
 var un=$('#undo'),re=$('#redo');if(un)un.disabled=!past.length;if(re)re.disabled=!next.length;
 var qs=write(S);if(!live)try{history.replaceState(null,'','?'+qs+(location.hash||''))}catch(e){}
 // Save form: only text and hidden values change here, so a typed name or email is never wiped.
 var sizeLabel=fmt(t.L)+' \u00d7 '+fmt(t.W);
 var planState={tableSize:sizeLabel,sizeLabel:sizeLabel,seats:R.seats,shape:S.sh,roomSize:(fmt(S.l)+' \u00d7 '+fmt(S.w)),planUrl:location.href};
 window.TABLESIZER_PLAN=planState;
 $$('[data-save-size]').forEach(function(e){e.textContent=sizeLabel+' '+short(S.sh)+' table'});$$('[data-save-seats]').forEach(function(e){e.textContent=R.seats+' people'});$$('[data-save-room]').forEach(function(e){e.textContent=fmt(S.l)+' \u00d7 '+fmt(S.w)+' room'});
 $$('form.save-form').forEach(function(f){f.setAttribute('data-size-label',sizeLabel);f.querySelectorAll('[data-plan-field]').forEach(function(h){var k=h.getAttribute('data-plan-field');if(planState[k]!=null)h.value=planState[k]})});
 var qt=$('#quote');if(qt)qt.href='https://fargowoodworks.com/?'+new URLSearchParams({utm_source:'tablesizer',utm_medium:'referral',utm_campaign:'planner',shape:S.sh,length_in:t.L,width_in:t.W,seats:R.seats,size:t.L+'x'+t.W+'in'}).toString();
 var opt=$('#options');if(opt&&!live){opt.innerHTML=R.options.map(function(x,i){return '<button type="button" data-opt="'+i+'"><canvas width="720" height="500"></canvas><b>'+x.label+'</b><span>'+size(x,x.shape)+'</span><span>'+x.seats+' seats</span></button>'}).join('')}
 text('#whySize',R.seats+' people at '+S.s+'\u2033 of table edge each, with '+fmt(Math.max(0,R.low))+' from the table to the nearest wall. '+({rectangle:'A rectangle gives the most seats per foot of room.',boat:'The boat shape widens the middle so people can see down the table.',racetrack:'Rounded ends soften the table and keep the straight-side seats.',round:'At a round table every seat is the same distance from the middle.',u:'The U seats the outside edge only and opens toward the screen.',v:'The V angles both runs toward the screen.'})[S.sh]);
 text('#ph',TP.LABEL[S.sh]+' table '+size(t,S.sh)+', '+R.seats+' seats, in a '+fmt(S.l)+' by '+fmt(S.w)+' room. '+(R.notes[0]?R.notes[0].text:'It fits, with '+fmt(R.low)+' to the nearest wall.'));
 ears.forEach(function(f){f(S,R,!!live)});if(used)track('planner_used')}
var used=false;

/* ---------- controls ---------- */
var api=window.TableSizer={S:S,R:null,set:function(p,l){used=true;set(p,l)},fmt:fmt,size:size,alt:function(o){var s=Object.assign({},S,{sh:o.shape,tl:0,tw:0,ox:0,oy:0});return{S:s,R:solve(s),size:size,quiet:true}},door:door,write:write,read:read,on:function(f){ears.push(f);if(R)f(S,R,false)},toast:toast};
function field(id,fn){var e=$(id);if(!e)return;e.addEventListener('focus',function(){if(e.select)e.select()});e.addEventListener('keydown',function(v){if(v.key==='Enter')e.blur();if(v.key==='ArrowUp'||v.key==='ArrowDown'){v.preventDefault();var i=parse(e.value);if(i){fn(Math.round(i)+(v.key==='ArrowUp'?6:-6));var k={'#rl':S.l,'#rw':S.w,'#tl':R.t.L,'#tw':R.t.W}[id];e.value=fmt(k)}}});e.addEventListener('change',function(){var i=parse(e.value);if(i>0)fn(Math.round(i));else toast('Try a size like 20 or 20\u2032 6\u2033');setTimeout(function(){e.value=fmt({'#rl':S.l,'#rw':S.w,'#tl':R.t.L,'#tw':R.t.W}[id])})})}
field('#rl',function(i){api.set({l:i})});field('#rw',function(i){api.set({w:i})});
field('#tl',function(i){api.set({tl:Math.max(30,Math.min(S.l-24,i)),tw:S.sh==='round'||S.sh==='v'?0:R.t.W})});field('#tw',function(i){api.set({tl:R.t.L,tw:Math.max(24,Math.min(S.w-24,i))})});
function seat(d){var n=S.tl||!S.n?R.seats:S.n;api.set({n:Math.max(2,Math.min(40,n+d)),tl:0,tw:0})}
if(D.addEventListener)D.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button,[data-close]');
 $$('details.menu[open]').forEach(function(m){if(!m.contains(e.target)||(b&&b.hasAttribute('data-act')))m.open=false});if(!b)return;
 var k=b.getAttribute('data-set');if(k){var v=b.getAttribute('data-v'),p={};if(v===null){if(k==='door')p.door=R.door?'no':START.door;else p[k]=!S[k]}else p[k]=typeof START[k]==='number'?+v:v;if(k==='sh'){p.tl=0;p.tw=0;p.ox=0;p.oy=0;if(!S.n)p.n=R.seats}if(k==='wall'&&p.wall)p.scr=true;api.set(p);return}
 if(b.id==='less')seat(-1);if(b.id==='more')seat(1);if(b.id==='undo')step(past,next);if(b.id==='redo')step(next,past);
 if(b.id==='noteFix'&&R.notes[0])api.set(R.notes[0].set);
 if(b.id==='fill')api.set({n:0,tl:0,tw:0,ox:0,oy:0});
 if(b.hasAttribute('data-opt')){var o=R.options[+b.getAttribute('data-opt')];if(o&&o.shape!==S.sh)api.set({sh:o.shape,tl:0,tw:0,ox:0,oy:0})}
 if(b.hasAttribute('data-room')){var q=TP.PRESETS[+b.getAttribute('data-room')];api.set({l:q.roomL,w:q.roomW,n:q.seats,sh:q.shape,wall:!!q.wall,c:q.clearance||48,s:q.id==='huddle'||q.id==='training'?30:36,tl:0,tw:0,ox:0,oy:0});track('preset',{preset:q.id});if(b.hasAttribute('data-open'))$('#planner').scrollIntoView()}
 if(b.hasAttribute('data-tab')){$$('[data-tab]').forEach(function(x){x.setAttribute('aria-selected',String(x===b))});$$('[data-pane]').forEach(function(x){x.hidden=x.getAttribute('data-pane')!==b.getAttribute('data-tab')})}
 if(b.id==='share'){(navigator.clipboard?navigator.clipboard.writeText(location.href):Promise.reject()).then(function(){toast('Link copied. It opens this exact room.')},function(){toast('Copy the address from your browser bar.')})}
 if(b.id==='keep')keep();if(b.hasAttribute('data-load')){var row=shelf()[+b.getAttribute('data-load')];if(row){held=JSON.stringify(S);S=api.S=read('?'+row.q);past.push(held);held=null;next=[];go()}}
 if(b.hasAttribute('data-drop')){var a=shelf();a.splice(+b.getAttribute('data-drop'),1);store(a)}});
if(D.addEventListener)D.addEventListener('keydown',function(e){if(/INPUT|TEXTAREA/.test((e.target||{}).tagName))return;if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?step(next,past):step(past,next)}});
var nm=$('#planName');if(nm)nm.addEventListener('change',function(){api.set({name:nm.value.slice(0,60)})});
var tt;function toast(m){var e=$('#toast');if(!e)return;e.textContent=m;e.hidden=false;clearTimeout(tt);tt=setTimeout(function(){e.hidden=true},3200)}
/* Saved layouts stay in this browser. */
function shelf(){try{return JSON.parse(localStorage.getItem('tablesizer_layouts')||'[]')}catch(e){return[]}}
function store(a){try{localStorage.setItem('tablesizer_layouts',JSON.stringify(a.slice(0,8)))}catch(e){}show()}
function keep(){var q=write(S),r=R,s=JSON.parse(JSON.stringify(S));Promise.resolve(api.thumb?api.thumb():'').then(function(pic){shelve(q,r,s,pic)})}
function shelve(q,R,S,pic){var a=shelf();a.unshift({q:q,name:S.name||fmt(S.l)+' × '+fmt(S.w)+' room',size:size(R.t,S.sh),seats:R.seats,low:fmt(Math.max(0,R.low)),pic:pic});store(a);toast('Layout kept. Change anything, then compare.')}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function show(){var e=$('#shelf'),a=shelf();if(!e)return;text('#keptN',a.length?String(a.length):'');e.innerHTML=a.length?a.map(function(x,i){return '<li><button type="button" data-load="'+i+'">'+(/^data:image\/jpeg;base64,[\w+\/=]+$/.test(x.pic)?'<img src="'+x.pic+'" alt="" width="160" height="104">':'<i></i>')+'<b>'+esc(x.name)+'</b><span>'+esc(x.size)+', '+(+x.seats)+' seats, '+esc(x.low)+' clear</span></button><button type="button" class="drop" data-drop="'+i+'" aria-label="Remove '+esc(x.name)+'">Remove</button></li>'}).join(''):'<li class="none">Keep a layout, change the room or the table, then keep another to compare them side by side.</li>'}
show();go();
})();
