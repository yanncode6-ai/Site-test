/* Commun à toutes les pages : bords déchirés, menu mobile, transitions entre pages */
(function(){
  var $=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
  var seed=7;function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
  function jag(n,a){var r=[];for(var i=0;i<=n;i++)r.push(rnd()*a);return r}
  $('[data-torn]').forEach(function(el){
    var n=14,p=[],t=jag(n,2.2),r=jag(n,2.2),b=jag(n,2.2),l=jag(n,2.2),i;
    for(i=0;i<=n;i++)p.push((i/n*100)+'% '+t[i]+'%');
    for(i=1;i<=n;i++)p.push((100-r[i])+'% '+(i/n*100)+'%');
    for(i=n-1;i>=0;i--)p.push((i/n*100)+'% '+(100-b[i])+'%');
    for(i=n-1;i>0;i--)p.push(l[i]+'% '+(i/n*100)+'%');
    el.style.clipPath='polygon('+p.join(',')+')';
  });
  $('[data-edge]').forEach(function(el){
    var n=40,p,i;
    if(el.classList.contains('edge-top')){p=['0% 0%'];for(i=0;i<=n;i++)p.push((i/n*100)+'% '+(30+rnd()*55)+'%');p.push('100% 0%')}
    else{p=['0% 100%'];for(i=0;i<=n;i++)p.push((i/n*100)+'% '+(15+rnd()*55)+'%');p.push('100% 100%')}
    el.style.clipPath='polygon('+p.join(',')+')';
  });

  /* Menu mobile */
  var bg=document.querySelector('.burger'),mm=document.querySelector('.mmenu');
  if(bg&&mm)bg.addEventListener('click',function(){
    var o=mm.classList.toggle('open');bg.setAttribute('aria-expanded',o?'true':'false');
  });

  /* Transitions de page (rideau de trois papiers) */
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce||!window.gsap)return;
  var cur=document.createElement('div');cur.className='curtain';cur.innerHTML='<i></i><i></i><i></i>';
  document.body.appendChild(cur);
  var ps=$('i',cur);
  var arrived=false;try{arrived=sessionStorage.getItem('pt')==='1'}catch(e){}
  if(arrived){
    gsap.set(ps,{yPercent:-100});
    gsap.set(ps,{yPercent:0});
    gsap.to(ps,{yPercent:-100,duration:.9,stagger:.08,ease:'expo.inOut',delay:.05,onComplete:function(){cur.style.display='none'}});
    try{sessionStorage.removeItem('pt')}catch(e){}
    document.documentElement.classList.add('arrived');
  }
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[href]');
    if(!a||e.metaKey||e.ctrlKey||e.shiftKey||a.target==='_blank')return;
    var h=a.getAttribute('href');
    if(!h||h.charAt(0)==='#'||/^(https?:|mailto:|tel:)/.test(h))return;
    if(a.pathname===location.pathname&&a.hash)return;
    e.preventDefault();
    try{sessionStorage.setItem('pt','1')}catch(x){}
    cur.style.display='block';cur.classList.add('on');
    gsap.set(ps,{yPercent:100});
    gsap.to(ps,{yPercent:0,duration:.8,stagger:.08,ease:'expo.inOut',onComplete:function(){location.href=a.href}});
  });
  /* Retour arrière : on retire le rideau s'il reste affiché */
  window.addEventListener('pageshow',function(e){if(e.persisted){cur.style.display='none'}});
})();
