(function(){
var d=document,root=d.documentElement,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var bar=d.createElement('div');bar.id='fx-progress';d.body.appendChild(bar);
function prog(){var h=root.scrollHeight-innerHeight;bar.style.transform='scaleX('+(h>0?Math.min(1,scrollY/h):0)+')';}
addEventListener('scroll',prog,{passive:true});prog();
var hd=d.querySelector('header');function sc(){if(hd)hd.classList.toggle('scrolled',scrollY>8);}addEventListener('scroll',sc,{passive:true});sc();
d.addEventListener('pointermove',function(e){var c=e.target.closest&&e.target.closest('.card');if(!c)return;var r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px');});
window.nfgCount=function(el,n){if(reduce||!n){el.textContent=n;return;}var t0=null;function st(t){if(!t0)t0=t;var p=Math.min(1,(t-t0)/1100);el.textContent=Math.round(n*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(st);}requestAnimationFrame(st);};
if(reduce||!('IntersectionObserver' in window))return;
root.classList.add('fx');
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;var el=e.target,dl=parseInt(el.style.transitionDelay)||0;el.classList.add('in');io.unobserve(el);setTimeout(function(){el.classList.remove('rv','in');el.style.transitionDelay='';},1300+dl);});},{threshold:.1,rootMargin:'0px 0px -5% 0px'});
var SEL='.card,.np,.stats>div,section h2,section .lead,.about,.facts,table,.marquee,.editbar,.gallery,.links';
function scan(){d.querySelectorAll(SEL).forEach(function(el){if(el.dataset.rv)return;el.dataset.rv='1';el.classList.add('rv');var i=el.parentNode?[].indexOf.call(el.parentNode.children,el):0;el.style.transitionDelay=Math.min(i,8)*70+'ms';io.observe(el);});}
scan();var q=0;new MutationObserver(function(){if(q)return;q=requestAnimationFrame(function(){q=0;scan();});}).observe(d.body,{childList:true,subtree:true});
setTimeout(function(){d.querySelectorAll('.rv:not(.in)').forEach(function(e){if(e.getBoundingClientRect().top<innerHeight)e.classList.add('in');});},2500);
})();
