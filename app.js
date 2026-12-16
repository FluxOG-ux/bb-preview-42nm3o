(function(){
'use strict';
var d=document,b=d.body,$=function(s,r){return (r||d).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||d).querySelectorAll(s))};
var RM=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var DATA={};try{DATA=JSON.parse($('#bb-data').textContent)}catch(e){}
var TEL='+17147096946',STORE='burts-cart-v1',LAST='burts-last-order';
function fmt(c){return '$'+(c/100).toFixed(2)}
function ls(k,v){try{if(v===undefined){var x=localStorage.getItem(k);return x?JSON.parse(x):null}localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}}
function ss(k,v){try{if(v===undefined)return sessionStorage.getItem(k);sessionStorage.setItem(k,v)}catch(e){return null}}
var live=$('#announcer');function say(t){live.textContent='';setTimeout(function(){live.textContent=t},40)}
function buzz(){if(!RM&&navigator.vibrate){try{navigator.vibrate(12)}catch(e){}}}
var toastEl=$('#toast'),tT;function toast(t){toastEl.textContent=t;toastEl.hidden=false;clearTimeout(tT);tT=setTimeout(function(){toastEl.hidden=true},2600)}
function smooth(){return RM?'auto':'smooth'}

/* ---------- worlds ---------- */
var TITLE0=d.title,META={restaurant:['#401C10',TITLE0],catering:['#0f4f4b',"Gourmet Sliders Catering | Burt's Burgers"]};
function applyMeta(w){d.title=META[w][1];var t=$('#theme');if(t)t.setAttribute('content',META[w][0])}
function setWorld(w,target){
  var go=function(){b.dataset.world=w;$$('[data-set-world]').forEach(function(x){x.setAttribute('aria-pressed',String(x.dataset.setWorld===w))});applyMeta(w);reveal();};
  if(b.dataset.world!==w){if(d.startViewTransition&&!RM){try{var vt=d.startViewTransition(go);['ready','finished','updateCallbackDone'].forEach(function(k){if(vt[k])vt[k].catch(function(){})})}catch(e){go()}}else go()}
  history.replaceState(null,'',target||(w==='catering'?'#catering':'#main'));
  setTimeout(function(){var t=target&&$(target);if(t)t.scrollIntoView({behavior:smooth()});else window.scrollTo({top:0,behavior:smooth()})},RM?0:60);
}
$$('[data-set-world]').forEach(function(x){x.addEventListener('click',function(){setWorld(x.dataset.setWorld,null)});x.setAttribute('aria-pressed',String(x.dataset.setWorld===b.dataset.world))});
applyMeta(b.dataset.world);

/* ---------- tabs ---------- */
function selectTab(t){var list=t.closest('[data-tabs]'),tabs=$$('[role=tab]',list);
  tabs.forEach(function(o){o.setAttribute('aria-selected','false');o.tabIndex=-1;var p=d.getElementById(o.getAttribute('aria-controls'));if(p)p.hidden=true});
  t.setAttribute('aria-selected','true');t.tabIndex=0;var p=d.getElementById(t.getAttribute('aria-controls'));if(p)p.hidden=false;reveal();}
$$('[data-tabs]').forEach(function(list){var tabs=$$('[role=tab]',list);
  tabs.forEach(function(t,i){
    t.addEventListener('click',function(){selectTab(t);if(list.classList.contains('tabs'))t.scrollIntoView({block:'nearest',inline:'center',behavior:smooth()})});
    t.addEventListener('keydown',function(e){var k=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(k){var n=tabs[(i+k+tabs.length)%tabs.length];n.focus();n.click()}});
    t.tabIndex=t.getAttribute('aria-selected')==='true'?0:-1;});
});
function revealTarget(el){var p=el.closest('[role=tabpanel][hidden]');while(p){var t=d.getElementById(p.getAttribute('aria-labelledby'));if(t)selectTab(t);p=el.closest('[role=tabpanel][hidden]')}}

/* ---------- global click delegation ---------- */
d.addEventListener('click',function(e){
  var t=e.target;
  var gw=t.closest('[data-go-world]');if(gw){e.preventDefault();if(gw.dataset.tab){var tb=d.getElementById('t-'+gw.dataset.tab);if(tb)selectTab(tb)}hideToast();setWorld(gw.dataset.goWorld,gw.getAttribute('href'));return}
  var ab=t.closest('.addbtn');if(ab){var h=ab.closest('[data-key]');add(h.dataset.key,1,ab,true);return}
  var oc=t.closest('[data-open-cart]');if(oc){openCart(oc);return}
  var mo=t.closest('.more');if(mo){var o=mo.previousElementSibling.classList.toggle('open');mo.textContent=o?'Less':'More';return}
  var cp=t.closest('[data-copy]');if(cp){copy(cp.dataset.copy,'Address copied');return}
});
function copy(txt,msg){(navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).then(function(){toast(msg||'Copied');say(msg||'Copied')},function(){toast('Copy not available')})}

/* ---------- hours / open-now (America/Los_Angeles) ---------- */
var DN=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
function ptNow(){var o={};new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).forEach(function(x){o[x.type]=x.value});return {wd:DN.indexOf(o.weekday),min:(+o.hour%24)*60+(+o.minute)}}
function toMin(s){var a=s.split(':');return +a[0]*60+(+a[1])}
function hm(m){m=((m%1440)+1440)%1440;var h=Math.floor(m/60),mm=m%60;return (h%12||12)+':'+(mm<10?'0':'')+mm+' '+(h<12?'AM':'PM')}
var IV=(DATA.hours||[]).map(function(h,i){var o=i*1440+toMin(h.o),c=i*1440+toMin(h.c);if(h.x||c<=o)c+=1440;return [o,c,i]});
function status(){var n=ptNow(),t=n.wd*1440+n.min,W=10080;
  for(var k=0;k<IV.length;k++){var a=IV[k];if((t>=a[0]&&t<a[1])||(t+W>=a[0]&&t+W<a[1]))return {open:true,close:a[1],cur:t,wd:n.wd}}
  var best=null;IV.forEach(function(a){var o=a[0];if(o<=t)o+=W;if(!best||o<best.o)best={o:o,c:a[1]+(o-a[0]),i:a[2]}});return {open:false,next:best,cur:t,wd:n.wd}}
function dayLabel(i,cur){return i===cur?'today':(i===(cur+1)%7?'tomorrow':DN[i])}
function renderStatus(){var s=status(),el=$('#open-status'),tx=$('#open-txt');if(!el||!IV.length)return;
  el.classList.toggle('is-open',s.open);
  tx.textContent=s.open?'Online ordering open now · until '+hm(s.close):'Online ordering opens '+dayLabel(s.next.i,s.wd)+' '+hm(s.next.o);
  var tr=$('.hours tr[data-day="'+s.wd+'"]');if(tr)tr.classList.add('now');}
function slots(){var s=status(),out=[],step=15,prep=DATA.prep||15,from,to,lab;
  if(s.open){out.push('ASAP (about '+prep+' min)');from=Math.ceil((s.cur+prep)/step)*step;to=s.close;lab=s.wd}
  else{from=s.next.o+prep;to=s.next.c;lab=s.next.i}
  for(var m=from;m<=to-step&&out.length<48;m+=step){var di=Math.floor(m/1440)%7;out.push((di===s.wd?'Today':(di===(s.wd+1)%7?'Tomorrow':DN[di]))+' '+hm(m))}
  return out}
function renderSlots(){var sel=$('#o-when'),cur=sel.value;sel.innerHTML='';slots().forEach(function(v){var o=d.createElement('option');o.textContent=v;sel.appendChild(o)});if(cur)sel.value=cur;if(!sel.value&&sel.options.length)sel.selectedIndex=0}
renderStatus();

/* ---------- cart ---------- */
var cart=ls(STORE)||{};var catalog={};
$$('[data-key][data-cents]').forEach(function(el){if(!catalog[el.dataset.key]){var im=el.querySelector('img');catalog[el.dataset.key]={name:el.dataset.name,cents:+el.dataset.cents,img:im?im.getAttribute('src'):'',desc:(el.querySelector('.desc p')||{}).textContent||''}}});
function grp(k){return (DATA.grp||[])[+k.split('-')[0]]}
Object.keys(cart).forEach(function(k){if(!catalog[k])delete cart[k]});
function save(){ls(STORE,cart)}
function count(){var c=0;for(var k in cart)c+=cart[k];return c}
function add(k,n,src,fromBtn){
  cart[k]=(cart[k]||0)+n;if(cart[k]<=0)delete cart[k];save();render();
  var it=catalog[k];
  if(n>0){buzz();var c=$('#cart-n').parentNode;c.classList.remove('bump');void c.offsetWidth;c.classList.add('bump');
    if(src&&!RM){var p=d.createElement('span');p.className='plus1';p.setAttribute('aria-hidden','true');p.textContent='+1';src.appendChild(p);setTimeout(function(){p.remove()},700)}
    if(src){src.classList.remove('pop');void src.offsetWidth;src.classList.add('pop')}
    say('Added '+it.name+'. '+count()+' in order, '+fmt(summary().tot)+'.');
    if(fromBtn)maybeUpsell(k);
    if(count()>=8)crowd();
  }else say('Removed one '+it.name+'.');
}
function summary(){var lines=[],tot=0,cnt=0;Object.keys(cart).forEach(function(k){var it=catalog[k],q=cart[k];tot+=it.cents*q;cnt+=q;lines.push(q+' x '+it.name+' ('+fmt(it.cents*q)+')')});return {lines:lines,tot:tot,cnt:cnt}}
function orderText(){var s=summary(),nm=$('#o-name').value.trim(),nt=$('#o-notes').value.trim(),w=$('#o-when').value;
  return "Hi Burt's! Pickup order for 221 Main Street, Huntington Beach:\n"+s.lines.join('\n')+'\nSubtotal (menu prices, before tax): '+fmt(s.tot)+(w?'\nPickup: '+w:'')+(nm?'\nName: '+nm:'')+(nt?'\nNotes: '+nt:'')}
var shownSub=0;
function animSub(to){var el=$('#cart-sub');if(RM||!window.requestAnimationFrame){el.textContent=fmt(to);shownSub=to;return}
  var from=shownSub,t0=performance.now();shownSub=to;(function f(t){var p=Math.min(1,(t-t0)/280);el.textContent=fmt(Math.round(from+(to-from)*(1-Math.pow(1-p,3))));if(p<1)requestAnimationFrame(f)})(t0)}
function missing(){var have={};Object.keys(cart).forEach(function(k){have[grp(k)]=1});var hasMain=have.main||have.combo;if(!hasMain)return [];
  var out=[];['side','shake','drink'].forEach(function(g){if(have[g]||(g==='side'&&have.combo)||(g==='drink'&&have.combo))return;var pk=(DATA.pick||{})[g]||[];if(pk[0])out.push(pk[0])});return out}
function render(){
  var s=summary(),ul=$('#cart-lines');ul.innerHTML='';
  Object.keys(cart).forEach(function(k){var it=catalog[k],li=d.createElement('li');
    li.innerHTML='<span class="nm"></span><span class="stepper"><button type="button" data-d="-1">−</button><b></b><button type="button" data-d="1">+</button></span><span class="lp"></span>';
    li.querySelector('.nm').textContent=it.name;li.querySelector('b').textContent=cart[k];li.querySelector('.lp').textContent=fmt(it.cents*cart[k]);
    var bs=$$('button',li);bs[0].setAttribute('aria-label','Remove one '+it.name);bs[1].setAttribute('aria-label','Add one more '+it.name);
    bs.forEach(function(x){x.addEventListener('click',function(){add(k,+x.dataset.d)})});ul.appendChild(li)});
  $('#cart-empty').hidden=s.cnt>0;animSub(s.tot);$('#cart-n').textContent=s.cnt;
  $('#bn-n').textContent=s.cnt;$('#bn-t').textContent=s.cnt?('Order · '+fmt(s.tot)):'Order';
  b.classList.toggle('has-cart',s.cnt>0);
  $('#send-sms').href='sms:'+TEL+'?&body='+encodeURIComponent(s.cnt?orderText():"Hi Burt's!");
  var cu=$('#cart-upsell'),ms=missing();cu.hidden=!ms.length;cu.innerHTML=ms.length?'<p>Complete your meal</p>':'';
  ms.forEach(function(k){var it=catalog[k],bt=d.createElement('button');bt.type='button';bt.className='chip';bt.textContent='+ '+it.name+' '+fmt(it.cents);bt.setAttribute('aria-label','Add '+it.name+' '+fmt(it.cents));bt.addEventListener('click',function(){add(k,1,bt)});cu.appendChild(bt)});
  renderReorder();
}
['#o-name','#o-notes','#o-when'].forEach(function(s){$(s).addEventListener('input',render);$(s).addEventListener('change',render)});

/* reorder (last sent order) */
function renderReorder(){var last=ls(LAST),show=last&&!count()&&last.items&&Object.keys(last.items).some(function(k){return catalog[k]});
  ['#reorder','#reorder-cart'].forEach(function(id){var el=$(id);el.hidden=!show;if(!show){el.innerHTML='';return}
    var names=Object.keys(last.items).filter(function(k){return catalog[k]}).map(function(k){return last.items[k]+' x '+catalog[k].name});
    el.innerHTML='<p><b>Order again?</b> <span></span></p><button type="button" class="btn btn-mustard btn-sm">Add my last order</button>';
    el.querySelector('span').textContent=names.join(', ');
    el.querySelector('button').addEventListener('click',function(){Object.keys(last.items).forEach(function(k){if(catalog[k])cart[k]=last.items[k]});save();render();say('Last order added.');toast('Last order added')})})}
function remember(){if(count())ls(LAST,{items:JSON.parse(JSON.stringify(cart)),at:Date.now()})}
$('#send-sms').addEventListener('click',remember);
$$('.handoff a[target]').forEach(function(a){a.addEventListener('click',remember)});

/* share order */
$('#share-order').addEventListener('click',function(){if(!count()){toast('Add something first');return}
  var code=Object.keys(cart).map(function(k){return k+':'+cart[k]}).join(','),url=location.origin+location.pathname+'#o='+code;
  if(navigator.share){navigator.share({title:"My Burt's order",text:orderText(),url:url}).catch(function(){})}else copy(url,'Order link copied')});
(function(){var m=/[#&]o=([0-9:,-]+)/.exec(location.hash);if(!m)return;var c={};m[1].split(',').forEach(function(p){var a=p.split(':');if(catalog[a[0]]&&+a[1]>0)c[a[0]]=Math.min(99,+a[1])});
  if(Object.keys(c).length){cart=c;save();history.replaceState(null,'','#order');setTimeout(function(){toast('Shared order loaded');say('Shared order loaded into your cart.')},400)}})();

/* copy */
$('#copy-order').addEventListener('click',function(){copy(orderText(),'Order copied')});

/* ---------- cart drawer + focus trap ---------- */
var cartEl=$('#cart'),scrim=$('#scrim'),opener=null;
function isSheet(){return window.innerWidth<1080}
function openCart(src){closeUpsell();renderSlots();if(!isSheet()){cartEl.scrollIntoView({behavior:smooth(),block:'center'});return}
  opener=src||d.activeElement;cartEl.classList.add('open');scrim.classList.add('open');b.style.overflow='hidden';cartEl.focus()}
function closeCart(){if(!cartEl.classList.contains('open'))return;cartEl.classList.remove('open');scrim.classList.remove('open');b.style.overflow='';if(opener&&opener.focus)opener.focus()}
$('#cart-open').addEventListener('click',function(){openCart(this)});$('#cart-close').addEventListener('click',closeCart);scrim.addEventListener('click',closeCart);
cartEl.addEventListener('keydown',function(e){if(e.key!=='Tab'||!cartEl.classList.contains('open'))return;var f=$$('button,a[href],input,select,textarea',cartEl).filter(function(x){return x.offsetParent!==null});if(!f.length)return;
  var a=f[0],z=f[f.length-1];if(e.shiftKey&&d.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&d.activeElement===z){e.preventDefault();a.focus()}});

/* ---------- upsell sheet ---------- */
var upEl=$('#upsell');
function closeUpsell(){if(!upEl.hidden){upEl.hidden=true;ss('bb-up','1')}}
function maybeUpsell(k){if(grp(k)!=='main'||ss('bb-up'))return;var list=[],cb=(DATA.combo||{})[k];
  var hasCombo=Object.keys(cart).some(function(x){return grp(x)==='combo'});if(cb&&!hasCombo)list.push([cb,'Prefer a combo?']);
  [['side','Add a side'],['shake','Add a shake'],['drink','Add a drink']].forEach(function(p){var inCart=Object.keys(cart).some(function(x){return grp(x)===p[0]});if(inCart||(hasCombo&&p[0]==='side'))return;var pk=((DATA.pick||{})[p[0]]||[]).filter(function(x){return catalog[x]})[0];if(pk)list.push([pk,p[1]])});
  if(!list.length)return;
  $('#up-added').textContent='Added '+catalog[k].name;var ul=$('#up-list');ul.innerHTML='';
  list.slice(0,4).forEach(function(r){var it=catalog[r[0]],li=d.createElement('li');
    li.innerHTML='<img alt="" width="56" height="56"><div><span class="up-tag"></span><b></b><small></small></div><button type="button" class="btn btn-red btn-sm">Add</button>';
    var im=li.querySelector('img');if(it.img)im.src=it.img;else im.remove();
    li.querySelector('.up-tag').textContent=r[1];li.querySelector('b').textContent=it.name;li.querySelector('small').textContent=fmt(it.cents)+(r[1]==='Prefer a combo?'&&it.desc?' · '+it.desc:'');
    var bt=li.querySelector('button');bt.setAttribute('aria-label','Add '+it.name);
    bt.addEventListener('click',function(){add(r[0],1,bt);bt.textContent='Added ✓';bt.disabled=true});ul.appendChild(li)});
  upEl.hidden=false;setTimeout(function(){var f=$('button',ul);if(f)f.focus({preventScroll:true})},50)}
$('#up-no').addEventListener('click',function(){closeUpsell()});

/* ---------- menu search ---------- */
var q=$('#menu-search'),otabs=$('#order .tabs');
q.addEventListener('input',function(){var v=q.value.trim().toLowerCase(),panels=$$('#order .panel'),n=0;
  if(!v){otabs.hidden=false;var sel=$('#order .tab[aria-selected=true]');panels.forEach(function(p){p.hidden=p.id!==sel.getAttribute('aria-controls');$$('.item',p).forEach(function(i){i.hidden=false})});$('#search-count').textContent='';return}
  otabs.hidden=true;panels.forEach(function(p){var any=0;$$('.item',p).forEach(function(i){var m=i.textContent.toLowerCase().indexOf(v)>-1;i.hidden=!m;if(m){any++;n++}});p.hidden=!any});
  $('#search-count').textContent=n?(n+(n===1?' match':' matches')):'No matches. Try “slider”.';reveal()});
$('#print-menu').addEventListener('click',function(){window.print()});

/* ---------- catering crowd toast (scroll depth / big order) ---------- */
var ct=$('#crowd-toast');function crowd(){if(ss('bb-crowd')||b.dataset.world!=='restaurant')return;ct.hidden=false;ss('bb-crowd','1')}
function hideToast(){ct.hidden=true}
$('#crowd-x').addEventListener('click',hideToast);
var tt=$('#totop'),ticking=false;
window.addEventListener('scroll',function(){if(ticking)return;ticking=true;requestAnimationFrame(function(){ticking=false;var y=window.scrollY,h=d.documentElement.scrollHeight-innerHeight;
  tt.classList.toggle('show',y>1400);if(h>0&&y/h>0.55)crowd()})},{passive:true});

/* ---------- calendar ---------- */
var cal=$('#cal'),cbtn=$('#f-date-btn'),cin=$('#f-date'),ctx=$('#f-date-txt'),today=new Date();today.setHours(0,0,0,0);
var view=new Date(today.getFullYear(),today.getMonth(),1),M=['January','February','March','April','May','June','July','August','September','October','November','December'];
function iso(x){return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')}
function setDate(s){cin.value=s;var p=s.split('-'),x=new Date(+p[0],p[1]-1,+p[2]);ctx.textContent=x.toLocaleDateString('en-US',{weekday:'short',month:'long',day:'numeric',year:'numeric'});view=new Date(x.getFullYear(),x.getMonth(),1);$('#e-f-date').hidden=true;cbtn.removeAttribute('aria-invalid');draft()}
function drawCal(){var h='<div class="cal-h"><button type="button" data-m="-1" aria-label="Previous month">‹</button><b>'+M[view.getMonth()]+' '+view.getFullYear()+'</b><button type="button" data-m="1" aria-label="Next month">›</button></div><div class="cal-g">';
  'SMTWTFS'.split('').forEach(function(c){h+='<span class="dow" aria-hidden="true">'+c+'</span>'});for(var i=0;i<view.getDay();i++)h+='<span></span>';
  var n=new Date(view.getFullYear(),view.getMonth()+1,0).getDate();
  for(var day=1;day<=n;day++){var x=new Date(view.getFullYear(),view.getMonth(),day),s=iso(x);h+='<button type="button" data-d="'+s+'"'+(x<today?' disabled':'')+' aria-pressed="'+(cin.value===s)+'"'+(+x===+today?' class="today"':'')+' aria-label="'+x.toDateString()+'">'+day+'</button>'}
  cal.innerHTML=h+'</div>';
  $$('[data-m]',cal).forEach(function(x){x.addEventListener('click',function(){var t=new Date(view.getFullYear(),view.getMonth()+(+x.dataset.m),1);if(t>=new Date(today.getFullYear(),today.getMonth(),1)){view=t;drawCal()}})});
  $$('[data-d]',cal).forEach(function(x){x.addEventListener('click',function(){setDate(x.dataset.d);closeCal();cbtn.focus()})})}
function closeCal(){if(!cal.hidden){cal.hidden=true;cbtn.setAttribute('aria-expanded','false')}}
cbtn.addEventListener('click',function(){if(cal.hidden){drawCal();cal.hidden=false;cbtn.setAttribute('aria-expanded','true');var f=$('[aria-pressed=true],button.today:not([disabled])',cal)||$('.cal-g button:not([disabled])',cal);if(f)f.focus()}else closeCal()});
d.addEventListener('click',function(e){if(!cal.hidden&&!cal.contains(e.target)&&!cbtn.contains(e.target))closeCal()});
d.addEventListener('keydown',function(e){if(e.key==='Escape'){closeCart();closeCal();closeUpsell();closeOwn()}});
var qd=$('#q-date');qd.min=iso(today);

/* ---------- catering draft autosave ---------- */
var DF='bb-cat-draft',FIELDS=['f-name','f-email','f-phone','f-city','f-guests','f-type'];
function draft(){var o={};FIELDS.forEach(function(id){o[id]=d.getElementById(id).value});o.date=cin.value;ls(DF,o)}
(function(){var o=ls(DF);if(!o)return;FIELDS.forEach(function(id){if(o[id])d.getElementById(id).value=o[id]});if(o.date&&o.date>=iso(today))setDate(o.date)})();
FIELDS.forEach(function(id){d.getElementById(id).addEventListener('input',function(){draft();var e=d.getElementById('e-'+id);if(e&&!e.hidden&&this.value.trim()){e.hidden=true;this.removeAttribute('aria-invalid')}})});

function goBook(){$('#book').scrollIntoView({behavior:smooth()});setTimeout(function(){$('#f-name').focus({preventScroll:true})},RM?0:500)}
$('#quick-cat').addEventListener('submit',function(e){e.preventDefault();if(qd.value&&qd.value>=iso(today))setDate(qd.value);var g=$('#q-guests').value;if(g)$('#f-guests').value=g;$('#f-type').value=$('#q-type').value;draft();goBook()});
$('#book-form').addEventListener('submit',function(e){e.preventDefault();var bad=[];
  ['f-name','f-email','f-phone','f-city'].forEach(function(id){var el=d.getElementById(id),ok=el.value.trim()&&(el.type!=='email'||/.+@.+\..+/.test(el.value));el.setAttribute('aria-invalid',String(!ok));d.getElementById('e-'+id).hidden=!!ok;if(!ok)bad.push(el)});
  if(!cin.value){bad.push(cbtn);cbtn.setAttribute('aria-invalid','true');$('#e-f-date').hidden=false}
  var m=$('#book-msg');
  if(bad.length){bad[0].focus();m.innerHTML='<b>Almost:</b> please fill in the fields marked *.';return}
  m.innerHTML='<b>Demo: not sent.</b> Your inquiry for '+ctx.textContent+' is ready. Once connected it would go to Burt’s catering booking form and eat@burtsburgersoc.com.'});

/* ---------- slider calculator ---------- */
var cg=$('#c-guests');
function calc(){var g=Math.max(0,Math.min(5000,parseInt(cg.value,10)||0)),r=$('input[name=c-style]:checked'),rate=parseFloat(r.value),n=Math.ceil(g*rate);
  $('#c-n').textContent=n.toLocaleString('en-US');$('#c-l').textContent=' sliders for '+g.toLocaleString('en-US')+(g===1?' guest':' guests')+' · '+r.dataset.l;return {g:g,n:n,l:r.dataset.l}}
cg.addEventListener('input',calc);$$('input[name=c-style]').forEach(function(x){x.addEventListener('change',calc)});
$$('.cstep button').forEach(function(x){x.addEventListener('click',function(){cg.value=Math.max(1,(parseInt(cg.value,10)||0)+(+x.dataset.c));calc();buzz()})});
$('#calc-form').addEventListener('submit',function(e){e.preventDefault();var c=calc();if(c.g)$('#f-guests').value=c.g;var ch=$('#est-chip');ch.hidden=false;ch.textContent='Estimate from the Slider Calculator: about '+c.n.toLocaleString('en-US')+' sliders ('+c.l+'). Burt’s team confirms quantities.';draft();goBook()});
calc();

/* ---------- map ---------- */
$('#load-map').addEventListener('click',function(){$('#mapbox').innerHTML='<iframe title="Map of 221 Main Street, Huntington Beach" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=221+Main+Street,+Huntington+Beach,+CA&output=embed"></iframe>'});

/* ---------- scrollspy ---------- */
if('IntersectionObserver' in window){var links=$$('.nav a[href^="#"], .bnav a[href^="#"]');var spy=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;var id='#'+e.target.id;links.forEach(function(a){if(a.getAttribute('href')===id)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')})})},{rootMargin:'-45% 0px -50% 0px'});
  ['order','more-menu','about','cat-menu','calc','cat-reviews','cat-faq','book','visit'].forEach(function(id){var el=d.getElementById(id);if(el)spy.observe(el)})}

/* ---------- owner review layer ---------- */
var notes=$$('.owner-note'),fab=$('#own-fab'),panel=$('#own-panel'),sw=$('#own-switch'),DONE=ls('bb-own-done')||{};
$('#own-n').textContent=notes.length;
function closeOwn(){if(!panel.hidden){panel.hidden=true;fab.setAttribute('aria-expanded','false')}}
fab.addEventListener('click',function(){var o=panel.hidden;panel.hidden=!o;fab.setAttribute('aria-expanded',String(o));if(o)$('#own-x').focus()});
$('#own-x').addEventListener('click',function(){closeOwn();fab.focus()});
function setClean(on){b.classList.toggle('clean',on);sw.setAttribute('aria-checked',String(on));ls('bb-clean',on)}
sw.addEventListener('click',function(){setClean(sw.getAttribute('aria-checked')!=='true')});
setClean(!!ls('bb-clean'));
var ol=$('#own-list');
function upd(){var left=notes.filter(function(n){return !DONE[n.id]}).length;$('#own-n').textContent=left;fab.classList.toggle('all-done',!left)}
notes.forEach(function(n){var li=d.createElement('li'),id='chk-'+n.id;
  li.innerHTML='<input type="checkbox" id="'+id+'"><label for="'+id+'" class="sr"></label><button type="button"></button>';li.querySelector('label').textContent='Decided: '+n.dataset.title;
  li.querySelector('button').textContent=n.dataset.title+(n.dataset.w?' · '+(n.dataset.w==='catering'?'Catering':'Restaurant'):'');
  var cb=li.querySelector('input');cb.checked=!!DONE[n.id];li.classList.toggle('done',cb.checked);
  cb.addEventListener('change',function(){DONE[n.id]=cb.checked;ls('bb-own-done',DONE);li.classList.toggle('done',cb.checked);upd()});
  li.querySelector('button').addEventListener('click',function(){setClean(false);closeOwn();var w=n.dataset.w||b.dataset.world;revealTarget(n);setWorld(w,'#'+n.id);
    n.classList.remove('flash');void n.offsetWidth;n.classList.add('flash');setTimeout(function(){n.scrollIntoView({block:'center',behavior:smooth()});n.setAttribute('tabindex','-1');n.focus({preventScroll:true})},RM?80:450)});
  ol.appendChild(li)});
upd();

/* ---------- reveal + lazy image fade ---------- */
var io='IntersectionObserver' in window&&!RM?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'}):null;
function reveal(){$$('.rv:not(.in)').forEach(function(el){if(io)io.observe(el);else el.classList.add('in')})}
$$('img[loading=lazy]').forEach(function(im){if(im.complete)im.classList.add('ld');else im.addEventListener('load',function(){im.classList.add('ld')},{once:true})});

/* ---------- PWA ---------- */
var deferred=null,ib=$('#install-app');
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferred=e;ib.hidden=false});
ib.addEventListener('click',function(){if(!deferred)return;deferred.prompt();deferred=null;ib.hidden=true});
if('serviceWorker' in navigator&&location.protocol!=='file:'){window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){})})}

render();renderSlots();reveal();
setInterval(renderStatus,60000);
})();
