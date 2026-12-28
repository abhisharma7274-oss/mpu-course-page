/* MPU course page template: form, tabs, jump menu. */
(function(){
// CONNECT THE FORM: put MPU's CRM / lead URL here. It must accept a JSON POST.
// While this is empty the form never claims to be sent; it offers WhatsApp instead.
var LEAD_URL = '';
var WHATSAPP = '919893043135';

var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var track=function(o){(window.dataLayer=window.dataLayer||[]).push(o)};
var course=document.body.dataset.course;

// campaign tags from the URL
var q=new URLSearchParams(location.search);
['utm_source','utm_medium','utm_campaign','utm_content','utm_term'].forEach(function(k){var i=$('[name='+k+']');if(i)i.value=q.get(k)||''});

var wa=function(text){return 'https://wa.me/'+WHATSAPP+'?text='+encodeURIComponent(text)};
function whats(text){var a=document.createElement('a');a.className='btn btn-main';a.target='_blank';a.rel='noopener';a.textContent='Continue on WhatsApp';a.href=wa(text);return a}

// one enquiry form, used in the banner and again in the pop-up
function setup(f){var st=$('.status',f);
 function bad(name,msg){var i=f.elements[name];i.setAttribute('aria-invalid',msg?'true':'false');$('[data-err='+name+']',f).textContent=msg||'';return !!msg}
 f.addEventListener('submit',function(e){
  e.preventDefault();
  if(f.elements.website.value)return;
  var v={};new FormData(f).forEach(function(x,k){v[k]=String(x).trim()});
  var ph=v.mobile.replace(/[\s-]/g,'').replace(/^(\+?91|0)(?=\d{10}$)/,'');
  var errs=[bad('name',v.name.length<2&&'Enter your full name'),bad('mobile',!/^[6-9]\d{9}$/.test(ph)&&'Enter a 10-digit mobile number'),bad('consent',!f.elements.consent.checked&&'Tick this so we can contact you')];
  if(errs.indexOf(true)>-1){$('[aria-invalid=true]',f).focus();return}
  v.mobile=ph;v.course=course;v.page=location.href.split('?')[0];delete v.website;
  var fail=function(msg){st.textContent=msg;st.append(document.createElement('br'),whats('Hello MPU, I am '+v.name+'. I want to know about '+course+'. Topic: '+v.topic+'.'))};
  if(!LEAD_URL){fail('One more step: send your enquiry to the admission team on WhatsApp.');track({event:'enquiry_whatsapp_offered',course:course,topic:v.topic});return}
  var b=$('button',f);b.disabled=true;st.textContent='Sending…';
  fetch(LEAD_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(v)}).then(function(r){
   if(!r.ok)throw 0;st.textContent='Thank you. The admission team will call you on '+ph+'.';track({event:'enquiry_submit',course:course,topic:v.topic});f.reset()
  }).catch(function(){fail('Your enquiry could not be sent. Please try again, or message us.')}).then(function(){b.disabled=false});
 })}
var f=$('#enquiry');

// pop-up: any link with data-call="topic" opens it. The topic goes to the CRM with the enquiry.
var pop=$('#pop');
if(pop&&pop.showModal){var pf=f.cloneNode(true);pf.id='enquiry-pop';
 $$('[id]',pf).forEach(function(x){x.id+='-pop'});$$('[for]',pf).forEach(function(x){x.htmlFor+='-pop'});$$('[aria-describedby]',pf).forEach(function(x){x.setAttribute('aria-describedby',x.getAttribute('aria-describedby')+'-pop')});
 pop.append(pf);setup(pf);
 $$('[data-call]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();pf.elements.topic.value=a.dataset.call;$('.status',pf).textContent='';pop.showModal();pf.elements.name.focus();track({event:'enquiry_open',course:course,topic:a.dataset.call})})});
 $('.x-close',pop).onclick=function(){pop.close()};pop.addEventListener('mousedown',function(e){if(e.target===pop)pop.close()})}
setup(f);

// WhatsApp message follows the section being read. EDIT the wording here.
var ASK={eligibility:'who can apply',fees:'fees and scholarships',syllabus:'the syllabus',labs:'the labs and workshops',placements:'placements',careers:'jobs and B.Tech after the diploma',campus:'the campus and hostel',parents:'admission for my child',visit:'visiting the campus',apply:'how to apply'};
if('IntersectionObserver' in window){var wo=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;var t=ASK[e.target.id];
  $$('[data-wa]').forEach(function(a){a.href=wa('Hello MPU, I am interested in '+course+'.'+(t?' I want to know about '+t+'.':' Please share the details.'))})})},{rootMargin:'-45% 0px -50%'});
 $$('#top,main section,.final').forEach(function(x){wo.observe(x)})}

// parents section: Hindi / English
$$('.langs button').forEach(function(b){b.onclick=function(){$$('.langs button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});$$('.lang').forEach(function(x){x.hidden=x.dataset.show!==b.dataset.lang})}});

// campus visit: builds a WhatsApp message
var vf=$('#visitform');
if(vf){var dt=vf.elements.date,iso=function(n){var d=new Date();d.setDate(d.getDate()+n);return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};dt.min=iso(1);
 vf.onsubmit=function(e){e.preventDefault();var no=!dt.value||dt.value<dt.min;$('#e-date').textContent=no?'Choose a day from tomorrow onwards':'';dt.setAttribute('aria-invalid',no);if(no){dt.focus();return}
  var day=new Date(dt.value+'T12:00').toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  track({event:'visit_request',course:course});window.open(wa('Hello MPU, I want to visit the campus on '+day+'. Number of people: '+vf.elements.people.value+'. Course: '+course+'. Please confirm the time.'),'_blank','noopener')}}

// semester tabs
$$('[role=tablist]').forEach(function(l){var t=$$('[role=tab]',l).filter(function(x){return x.offsetParent});
 function go(i,focus){t.forEach(function(x,j){x.setAttribute('aria-selected',i===j);x.tabIndex=i===j?0:-1;document.getElementById(x.getAttribute('aria-controls')).hidden=i!==j});if(focus)t[i].focus()}
 t.forEach(function(x,i){x.onclick=function(){go(i)};x.onkeydown=function(e){var d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();go((i+d+t.length)%t.length,true)}}});go(0)});

// highlight current section in the jump menu
var links=$$('.jump a[href^="#"]:not(.btn)');
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)links.forEach(function(a){var on=a.hash==='#'+e.target.id;a.classList.toggle('on',on);if(on)a.parentNode.scrollTo({left:a.offsetLeft-a.parentNode.offsetLeft-40,behavior:'smooth'})})})},{rootMargin:'-25% 0px -65%'});
 links.forEach(function(a){var s=$(a.hash);if(s)io.observe(s)})}

$$('[data-track]').forEach(function(a){a.addEventListener('click',function(){track({event:a.dataset.track,course:course})})});

// scholarship calculator. EDIT: yearly fee, share of it that is tuition, and slabs [minimum 10th marks, % off tuition]
var FEE=56000,TUITION=.85,SLABS=[[90,50],[80,30],[70,20],[60,10],[35,0]],GIRL=5;
var m=$('#marks');
if(m){var g=$('#girl'),rs=function(n){return '\u20b9'+Math.round(n).toLocaleString('en-IN')},shown=FEE,raf;
 $('#slabs').innerHTML=SLABS.map(function(x,i){return '<li><span>'+(i?x[0]+'% to '+(SLABS[i-1][0]-1)+'%':x[0]+'% and above')+'</span><span>'+(x[1]?x[1]+'% off tuition':'Full fee')+'</span></li>'}).join('');
 var calc=function(){var v=+m.value,i=SLABS.findIndex(function(x){return v>=x[0]}),off=SLABS[i][1]+(g.checked?GIRL:0),save=FEE*TUITION*off/100,to=FEE-save;
  m.style.setProperty('--p',(v-35)/65*100+'%');$('#marksOut').textContent=v+'%';$$('#slabs li').forEach(function(l,j){l.classList.toggle('on',j===i)});
  $('#off').textContent=off+'%';$('#save').textContent=rs(save*3);$('#total').textContent=rs(to*3);
  $('#feewa').href=wa('Hello MPU, I scored '+v+'% in 10th'+(g.checked?' (girl student)':'')+'. The website shows my fee for '+course+' as '+rs(to)+' a year with '+off+'% scholarship on tuition. Please confirm.');
  cancelAnimationFrame(raf);var from=shown,t0=performance.now(),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  (function f(t){var k=still?1:Math.min(1,Math.max(0,(t-t0)/450));k=1-Math.pow(1-k,3);shown=from+(to-from)*k;$('#pay').textContent=rs(shown);if(k<1)raf=requestAnimationFrame(f)})(t0)};
 m.oninput=calc;g.onchange=calc;calc()}

// lab photo rail
var rail=$('.rail');$$('.arrows button').forEach(function(b){b.onclick=function(){rail.scrollBy({left:(b.dataset.d*1)*($('figure',rail).offsetWidth+20),behavior:'smooth'})}});

// gentle entrance and banner movement
var calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
if('IntersectionObserver' in window&&!calm){var ro=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');ro.unobserve(e.target)}})},{rootMargin:'0px 0px -8%'});$$('.rv').forEach(function(x){ro.observe(x)});
 var hi=$('.hero picture img'),busy;addEventListener('scroll',function(){if(!busy){busy=1;requestAnimationFrame(function(){busy=0;if(scrollY<1000)hi.style.transform='translateY('+(-scrollY*.09)+'px)'})}},{passive:true})
}else $$('.rv').forEach(function(x){x.classList.add('in')});

// preview bar: hides only the "Sample" tags, for judging the design
var d=$('.draftbar button');if(d)d.onclick=function(){d.textContent=document.body.classList.toggle('clean')?'Show sample tags':'Hide sample tags'};
})();
