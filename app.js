(function(){
'use strict';
var d=document,b=d.body,$=function(s,r){return (r||d).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||d).querySelectorAll(s))};
var RM=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var TEL='+17147096946',STORE='burts-cart-v1';
function fmt(c){return '$'+(c/100).toFixed(2)}

/* ---------- worlds ---------- */
function setWorld(w,target,push){
  var go=function(){
    b.dataset.world=w;
    $$('[data-set-world]').forEach(function(x){x.setAttribute('aria-pressed',String(x.dataset.setWorld===w))});
    reveal();
  };
  if(b.dataset.world!==w){
    if(d.startViewTransition&&!RM){try{var vt=d.startViewTransition(go);['ready','finished','updateCallbackDone'].forEach(function(k){if(vt[k])vt[k].catch(function(){})})}catch(e){go()}}else go();
  }
  if(push!==false)history.replaceState(null,'',target||(w==='catering'?'#catering':'#main'));
  setTimeout(function(){var t=target&&$(target);if(t)t.scrollIntoView({behavior:RM?'auto':'smooth'});else window.scrollTo({top:0,behavior:RM?'auto':'smooth'})},RM?0:60);
}
$$('[data-set-world]').forEach(function(x){x.addEventListener('click',function(){setWorld(x.dataset.setWorld,null)})});
$$('[data-go-world]').forEach(function(a){a.addEventListener('click',function(e){
  e.preventDefault();var h=a.getAttribute('href');
  if(a.dataset.tab){var t=d.getElementById('t-'+a.dataset.tab);if(t)t.click()}
  setWorld(a.dataset.goWorld,h);
})});
$$('[data-set-world]').forEach(function(x){x.setAttribute('aria-pressed',String(x.dataset.setWorld===b.dataset.world))});

/* ---------- tabs ---------- */
$$('[data-tabs]').forEach(function(list){
  var tabs=$$('[role=tab]',list);
  tabs.forEach(function(t,i){
    t.addEventListener('click',function(){
      tabs.forEach(function(o){o.setAttribute('aria-selected','false');o.tabIndex=-1;d.getElementById(o.getAttribute('aria-controls')).hidden=true});
      t.setAttribute('aria-selected','true');t.tabIndex=0;var p=d.getElementById(t.getAttribute('aria-controls'));p.hidden=false;
      t.scrollIntoView({block:'nearest',inline:'center',behavior:RM?'auto':'smooth'});reveal();
    });
    t.addEventListener('keydown',function(e){var k=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(k){var n=tabs[(i+k+tabs.length)%tabs.length];n.focus();n.click()}});
    t.tabIndex=t.getAttribute('aria-selected')==='true'?0:-1;
  });
});
$$('.more').forEach(function(m){m.addEventListener('click',function(){var o=m.previousElementSibling.classList.toggle('open');m.textContent=o?'Less':'More'})});

/* ---------- cart ---------- */
var cart={};try{cart=JSON.parse(localStorage.getItem(STORE)||'{}')}catch(e){}
var catalog={};$$('[data-key][data-cents]').forEach(function(el){catalog[el.dataset.key]={name:el.dataset.name,cents:+el.dataset.cents}});
Object.keys(cart).forEach(function(k){if(!catalog[k])delete cart[k]});
function add(k,n,src){
  cart[k]=(cart[k]||0)+n;if(cart[k]<=0)delete cart[k];save();render();
  if(n>0){var c=$('#cart-n').parentNode;c.classList.remove('bump');void c.offsetWidth;c.classList.add('bump');
    if(src&&!RM){var p=d.createElement('span');p.className='plus1';p.textContent='+1';src.appendChild(p);setTimeout(function(){p.remove()},700)}
    if(src){src.classList.remove('pop');void src.offsetWidth;src.classList.add('pop')}}
}
function save(){try{localStorage.setItem(STORE,JSON.stringify(cart))}catch(e){}}
function summary(){
  var lines=[],tot=0,cnt=0;Object.keys(cart).forEach(function(k){var it=catalog[k],q=cart[k];tot+=it.cents*q;cnt+=q;lines.push(q+' x '+it.name+' ('+fmt(it.cents*q)+')')});
  return {lines:lines,tot:tot,cnt:cnt};
}
function orderText(){
  var s=summary(),nm=$('#o-name').value.trim(),nt=$('#o-notes').value.trim();
  return 'Hi Burt\'s! Pickup order for 221 Main Street, Huntington Beach:\n'+s.lines.join('\n')+'\nSubtotal (menu prices, before tax): '+fmt(s.tot)+(nm?'\nName: '+nm:'')+(nt?'\nNotes: '+nt:'');
}
function render(){
  var s=summary(),ul=$('#cart-lines');ul.innerHTML='';
  Object.keys(cart).forEach(function(k){
    var it=catalog[k],li=d.createElement('li');
    li.innerHTML='<span class="nm"></span><span class="stepper"><button type="button" data-d="-1" aria-label="Remove one">−</button><b></b><button type="button" data-d="1" aria-label="Add one">+</button></span><span class="lp"></span>';
    li.querySelector('.nm').textContent=it.name;li.querySelector('b').textContent=cart[k];li.querySelector('.lp').textContent=fmt(it.cents*cart[k]);
    $$('button',li).forEach(function(x){x.addEventListener('click',function(){add(k,+x.dataset.d)})});ul.appendChild(li);
  });
  $('#cart-empty').hidden=s.cnt>0;$('#cart-sub').textContent=fmt(s.tot);$('#cart-n').textContent=s.cnt;
  $('#bar-txt').textContent=s.cnt+(s.cnt===1?' item · ':' items · ')+fmt(s.tot);
  $('#cartbar').classList.toggle('show',s.cnt>0);
  $('#send-sms').href='sms:'+TEL+'?&body='+encodeURIComponent(s.cnt?orderText():'Hi Burt\'s!');
  
}
$$('.addbtn').forEach(function(x){x.addEventListener('click',function(){var h=x.closest('[data-key]');add(h.dataset.key,1,x)})});
['#o-name','#o-notes'].forEach(function(s){$(s).addEventListener('input',render)});
var cartEl=$('#cart'),scrim=$('#scrim');
function openCart(){if(window.innerWidth>=1080){cartEl.scrollIntoView({behavior:RM?'auto':'smooth',block:'center'});return}
  cartEl.classList.add('open');scrim.classList.add('open');b.style.overflow='hidden';cartEl.focus()}
function closeCart(){cartEl.classList.remove('open');scrim.classList.remove('open');b.style.overflow=''}
$$('[data-open-cart]').forEach(function(x){x.addEventListener('click',openCart)});
$('#cart-open').addEventListener('click',openCart);$('#cart-close').addEventListener('click',closeCart);scrim.addEventListener('click',closeCart);
d.addEventListener('keydown',function(e){if(e.key==='Escape'){closeCart();closeCal()}});
$('#copy-order').addEventListener('click',function(){var t=orderText(),x=this;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){x.textContent='Copied!'},function(){x.textContent='Copy failed'});setTimeout(function(){x.textContent='Copy order'},1600)});
render();

/* ---------- calendar ---------- */
var cal=$('#cal'),cbtn=$('#f-date-btn'),cin=$('#f-date'),ctx=$('#f-date-txt'),today=new Date();today.setHours(0,0,0,0);
var view=new Date(today.getFullYear(),today.getMonth(),1),M=['January','February','March','April','May','June','July','August','September','October','November','December'];
function iso(x){return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')}
function setDate(s){cin.value=s;var p=s.split('-');var x=new Date(+p[0],p[1]-1,+p[2]);ctx.textContent=x.toLocaleDateString('en-US',{weekday:'short',month:'long',day:'numeric',year:'numeric'});view=new Date(x.getFullYear(),x.getMonth(),1)}
function drawCal(){
  var h='<div class="cal-h"><button type="button" data-m="-1" aria-label="Previous month">‹</button><b>'+M[view.getMonth()]+' '+view.getFullYear()+'</b><button type="button" data-m="1" aria-label="Next month">›</button></div><div class="cal-g">';
  'SMTWTFS'.split('').forEach(function(c){h+='<span class="dow" aria-hidden="true">'+c+'</span>'});
  for(var i=0;i<view.getDay();i++)h+='<span></span>';
  var n=new Date(view.getFullYear(),view.getMonth()+1,0).getDate();
  for(var day=1;day<=n;day++){var x=new Date(view.getFullYear(),view.getMonth(),day),s=iso(x);
    h+='<button type="button" data-d="'+s+'"'+(x<today?' disabled':'')+' aria-pressed="'+(cin.value===s)+'"'+(+x===+today?' class="today"':'')+' aria-label="'+x.toDateString()+'">'+day+'</button>'}
  cal.innerHTML=h+'</div>';
  $$('[data-m]',cal).forEach(function(x){x.addEventListener('click',function(){var t=new Date(view.getFullYear(),view.getMonth()+(+x.dataset.m),1);if(t>=new Date(today.getFullYear(),today.getMonth(),1)){view=t;drawCal()}})});
  $$('[data-d]',cal).forEach(function(x){x.addEventListener('click',function(){setDate(x.dataset.d);closeCal();cbtn.focus()})});
}
function closeCal(){if(cal&&!cal.hidden){cal.hidden=true;cbtn.setAttribute('aria-expanded','false')}}
cbtn.addEventListener('click',function(){if(cal.hidden){drawCal();cal.hidden=false;cbtn.setAttribute('aria-expanded','true');var f=$('[aria-pressed=true],button.today:not([disabled])',cal)||$('.cal-g button:not([disabled])',cal);if(f)f.focus()}else closeCal()});
d.addEventListener('click',function(e){if(!cal.hidden&&!cal.contains(e.target)&&!cbtn.contains(e.target))closeCal()});
var qd=$('#q-date');qd.min=iso(today);$('#f-date').dataset.min=iso(today);
$('#quick-cat').addEventListener('submit',function(e){e.preventDefault();
  if(qd.value&&qd.value>=iso(today))setDate(qd.value);var g=$('#q-guests').value;if(g)$('#f-guests').value=g;$('#f-type').value=$('#q-type').value;
  $('#book').scrollIntoView({behavior:RM?'auto':'smooth'});setTimeout(function(){$('#f-name').focus({preventScroll:true})},RM?0:500)});
$('#book-form').addEventListener('submit',function(e){e.preventDefault();var f=this,bad=[];
  ['f-name','f-email','f-phone','f-city'].forEach(function(id){var el=d.getElementById(id);var ok=el.value.trim()&&(el.type!=='email'||/.+@.+\..+/.test(el.value));el.setAttribute('aria-invalid',String(!ok));if(!ok)bad.push(el)});
  if(!cin.value){bad.push(cbtn);cbtn.setAttribute('aria-invalid','true')}else cbtn.removeAttribute('aria-invalid');
  var m=$('#book-msg');
  if(bad.length){bad[0].focus();m.innerHTML='<b>Almost:</b> please fill in the required fields marked *.';return}
  m.innerHTML='<b>Demo: not sent.</b> Your inquiry for '+ctx.textContent+' is ready. Once connected it would go to Burt’s catering booking form and eat@burtsburgersoc.com.';
});

/* ---------- hours highlight ---------- */
var wd=(new Date().getDay()+6)%7,tr=$('.hours tr[data-day="'+wd+'"]');if(tr)tr.classList.add('now');

/* ---------- map ---------- */
$('#load-map').addEventListener('click',function(){$('#mapbox').innerHTML='<iframe title="Map of 221 Main Street, Huntington Beach" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=221+Main+Street,+Huntington+Beach,+CA&output=embed"></iframe>'});

/* ---------- reveal ---------- */
var io='IntersectionObserver' in window&&!RM?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'}):null;
function reveal(){$$('.rv:not(.in)').forEach(function(el){if(io)io.observe(el);else el.classList.add('in')})}
reveal();
})();
