(function(){'use strict';
var $=function(s,r){return(r||document).querySelector(s)},$$=function(s,r){return[].slice.call((r||document).querySelectorAll(s))};
var K=window.Kit={pv:self!==top,$:$,$$:$$},io;K.still=K.pv||matchMedia('(prefers-reduced-motion: reduce)').matches;
if(K.pv)document.documentElement.classList.add('preview');
K.w=function(t){return t.split('|').map(function(x,i){return'<span style="--i:'+i+'">'+x+'</span> '}).join('')};
K.num=function(n,s){return'<b class="rv" data-n="'+n+'" data-s="'+(s||'')+'">0</b>'};
K.head=function(e,t){return'<section class="top"><div class="wrap"><span class="eb">'+e+'</span><h1 style="font-size:clamp(38px,6vw,70px)">'+t+'</h1></div></section>'};
K.toast=function(s){var t=$('#toast');t.textContent=s;t.className='on';clearTimeout(K.tt);K.tt=setTimeout(function(){t.className=''},2200)};
K.fmt=function(n){return n.toLocaleString('en-US')};
K.dl=function(i){var d=new Date();d.setDate(d.getDate()+i+1);return d.toLocaleDateString('en-US',{weekday:'short',day:'numeric',month:'short'})};
K.confetti=function(cols){if(K.still)return;for(var i=0;i<60;i++){var c=document.createElement('i');c.className='cf';c.style.cssText='left:'+Math.random()*100+'vw;background:'+cols[i%cols.length]+';animation-delay:'+Math.random()*.6+'s';document.body.appendChild(c);setTimeout(function(x){x.remove()},3400,c)}};
function count(el){var n=parseFloat(el.dataset.n),s=el.dataset.s,dec=n%1?1:0,f=function(v){return v.toFixed(dec).replace(/\B(?=(\d{3})+(?!\d))/g,',')+s};if(K.still||!n){el.textContent=f(n);return}var t0=performance.now();(function g(t){var p=Math.min(1,(t-t0)/1400);el.textContent=f(n*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(g)})(t0)}
K.reveal=function(){if(io)io.disconnect();var els=$$('.rv,.bars,.pg');if(K.still||!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('in');if(e.dataset.n)count(e)});return}io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');if(x.target.dataset.n)count(x.target);io.unobserve(x.target)}})},{threshold:.15});els.forEach(function(e){io.observe(e)})};
K.run=function(c){var app=$('#app');
document.body.insertAdjacentHTML('afterbegin','<header id="hd"><a class="logo" href="#/">'+c.logo+'</a><nav id="nv">'+c.nav.map(function(n){return'<a data-p="'+n[0]+'" href="#/'+(n[0]==c.home?'':n[0])+'">'+n[1]+'</a>'}).join('')+(c.cta?'<a class="btn sm" data-p="'+c.cta[0]+'" href="#/'+c.cta[0]+'">'+c.cta[1]+'</a>':'')+'</nav></header><main id="app"></main><footer><span>© '+c.name+'. Sample project by buildIt. Names, prices and people are made up.</span><a href="../index.html#work">← Back to buildIt</a></footer><a class="gb" href="../index.html#plan">Get a site like this →</a><div id="toast"></div>');
app=$('#app');K.app=app;
function route(){var s=location.hash.replace(/^#\/?/,'').split('/'),p=s[0]||c.home;if(K.pv||!c.pages[p])p=c.home;app.innerHTML=c.pages[p](s[1]);$$('#nv a').forEach(function(a){a.classList.toggle('on',a.dataset.p==p||(c.alias&&c.alias[p]==a.dataset.p))});if(!K.pv)scrollTo(0,0);if(c.after)c.after(p,s[1]);K.reveal()}
K.route=route;
document.addEventListener('click',function(e){var x=e.target.closest('[data-tab],[data-a],.tr>button');if(!x)return;
if(x.matches('.tr>button')){x.parentNode.classList.toggle('open');return}
if(x.dataset.tab!==undefined){$$('.tabs button',x.parentNode).forEach(function(b){b.classList.toggle('on',b==x)});c.tab&&c.tab(x.dataset.tab,x);return}
c.click&&c.click(x.dataset.a,x,e)});
document.addEventListener('input',function(e){c.input&&c.input(e.target)});
addEventListener('scroll',function(){$('#hd').classList.toggle('solid',scrollY>20)},{passive:true});
addEventListener('hashchange',route);route()};
})();
