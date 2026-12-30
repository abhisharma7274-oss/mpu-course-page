/* MPU course page, enquiry form, pop-up, language switch. */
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
function whats(text){var a=document.createElement('a');a.className='btn wa';a.target='_blank';a.rel='noopener';a.textContent='Continue on WhatsApp';a.href=wa(text);return a}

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
var ASK={learn:'what I will learn',years:'the syllabus',after:'diploma and B.Tech lateral entry',fees:'fees and scholarships',placements:'placements',campus:'the campus and hostel',parents:'admission for my child',apply:'how to apply'};
if('IntersectionObserver' in window){var wo=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;var t=ASK[e.target.id];
  $$('[data-wa]').forEach(function(a){a.href=wa('Hello MPU, I am interested in '+course+'.'+(t?' I want to know about '+t+'.':' Please share the details.'))})})},{rootMargin:'-45% 0px -50%'});
 $$('#top,main section[id],.final').forEach(function(x){wo.observe(x)})}

// parents section: Hindi / English
$$('.langs button').forEach(function(b){b.onclick=function(){$$('.langs button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});$$('.lang').forEach(function(x){x.hidden=x.dataset.show!==b.dataset.lang})}});

$$('[data-track]').forEach(function(a){a.addEventListener('click',function(){track({event:a.dataset.track,course:course})})});

// three years: show the photo that matches the text on screen
var pics=$$('.pics span'),arts=$$('.steps article');
if('IntersectionObserver' in window){var po=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var i=arts.indexOf(e.target);pics.forEach(function(p,k){p.classList.toggle('on',k===i)})}})},{rootMargin:'-58% 0px -40%'});arts.forEach(function(a){po.observe(a)})}
// campus photos
var rail=$('.rail');$$('.arrows button').forEach(function(b){b.onclick=function(){rail.scrollBy({left:b.dataset.d*rail.clientWidth*.55,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}});
// fee switch
$$('.switch button').forEach(function(b){b.onclick=function(){$$('.switch button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});$('.amount').textContent=b.dataset.fee}});

// preview bar: hides only the "Sample" tags, for judging the design
var d=$('.draftbar button');if(d)d.onclick=function(){d.textContent=document.body.classList.toggle('clean')?'Show sample tags':'Hide sample tags'};
})();
