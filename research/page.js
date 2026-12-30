/* MPU course page: enquiry form, fee calculator, year tabs. */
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
var ASK={why:'the course',placements:'placements',fees:'fees and scholarships',curriculum:'the syllabus',careers:'jobs after this course',practical:'labs and internships',people:'the faculty',life:'the campus and hostel',admission:'admission',compare:'which course to choose'};
if('IntersectionObserver' in window){var wo=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;var t=ASK[e.target.id];
  $$('[data-wa]').forEach(function(a){a.href=wa('Hello MPU, I am interested in '+course+'.'+(t?' I want to know about '+t+'.':' Please share the details.'))})})},{rootMargin:'-45% 0px -50%'});
 $$('#top,main section[id],.final').forEach(function(x){wo.observe(x)})}

$$('[data-track]').forEach(function(a){a.addEventListener('click',function(){track({event:a.dataset.track,course:course})})});

// year tabs
var tabs=$$('[role=tab]');function tab(i,f){tabs.forEach(function(t,k){t.setAttribute('aria-selected',k===i);t.tabIndex=k===i?0:-1;$('#'+t.getAttribute('aria-controls')).hidden=k!==i});if(f)tabs[i].focus()}
tabs.forEach(function(t,i){t.onclick=function(){tab(i)};t.onkeydown=function(e){var d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d)tab((i+d+tabs.length)%tabs.length,true)}});tab(0);

// fee calculator. EDIT the two approved amounts each year (rupees per year).
var TUITION=56950,OTHER=10050,sch=$('#sch'),yrs=1;
function rs(n){return '₹'+Math.round(n).toLocaleString('en-IN')}
function calc(){var off=TUITION*sch.value/100,t=TUITION-off,all=TUITION+OTHER;
 $('#pay').textContent=rs((t+OTHER)*yrs);$('#tu').textContent=rs(t*yrs);$('#ot').textContent=rs(OTHER*yrs);$('#sv').textContent=(off?'−':'')+rs(off*yrs);
 $('#save').textContent=off?(yrs>1?'You save '+rs(off*yrs)+' if it is renewed every year.':'You save '+rs(off)+' this year.'):'Pick a scholarship to compare.';
 $('#m1').style.width=t/all*100+'%';$('#m2').style.width=OTHER/all*100+'%';$('#m3').style.width=off/all*100+'%'}
sch.onchange=function(){calc();track({event:'fee_calculator',course:course,scholarship:sch.options[sch.selectedIndex].text})};
$$('.seg button').forEach(function(b){b.onclick=function(){yrs=+b.dataset.y;$$('.seg button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});calc()}});
$('.pick').addEventListener('submit',function(e){e.preventDefault()});calc();
// a year with only sample subjects gets no tab on the live page
if(!document.body.classList.contains('draft'))$$('[role=tab]').forEach(function(t){if(!$('#'+t.getAttribute('aria-controls')+' .sems>div:not([data-sample])'))t.hidden=true});
// section menu: mark the section on screen
var ja=$$('.jump a'),bar=$('.jump .wrap');
function spy(){var cur=null;ja.forEach(function(a){if($(a.hash).getBoundingClientRect().top<140)cur=a});ja.forEach(function(a){if(a===cur){if(!a.hasAttribute('aria-current')){a.setAttribute('aria-current','true');bar.scrollLeft=a.offsetLeft-bar.offsetLeft-20}}else a.removeAttribute('aria-current')})}
addEventListener('scroll',spy,{passive:true});spy();

// preview bar: hides only the "Sample" tags, for judging the design
var d=$('.draftbar button');if(d)d.onclick=function(){d.textContent=document.body.classList.toggle('clean')?'Show sample tags':'Hide sample tags'};
})();
