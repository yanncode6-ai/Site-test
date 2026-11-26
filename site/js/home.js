(function(){
  var $=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
  var pre=document.querySelector('.pre');

  /* Découpe des mots pour le texte qui se révèle */
  var st=document.getElementById('statement');
  function splitWords(node){
    Array.prototype.slice.call(node.childNodes).forEach(function(n){
      if(n.nodeType===3){
        var f=document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(function(w){
          if(!w)return;
          if(/^\s+$/.test(w)){f.appendChild(document.createTextNode(' '));return}
          var s=document.createElement('span');s.className='w';s.textContent=w;f.appendChild(s);
        });
        node.replaceChild(f,n);
      }else if(n.nodeType===1&&!n.classList.contains('w')){splitWords(n)}
    });
  }
  splitWords(st);

  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!window.gsap||!window.ScrollTrigger||reduce){
    if(pre)pre.style.display='none';
    $('.statement .w').forEach(function(w){w.style.opacity=1});
    $('.statement .hl').forEach(function(h){h.style.backgroundSize='100% 36%'});
    $('[data-n]').forEach(function(e){e.textContent=e.dataset.n+(e.dataset.s||'')});
    /* Sans animation : les cartes projets se lisent l'une sous l'autre */
    if(reduce){$('.work-pin').forEach(function(w){w.style.height='auto'});$('.stack').forEach(function(s){s.style.height='auto';s.style.display='grid';s.style.gap='16px'});$('.pcard').forEach(function(c){c.style.position='relative'})}
    return;
  }
  gsap.registerPlugin(ScrollTrigger);
  document.body.style.overflow='hidden';

  /* ---------- Intro ---------- */
  var cnt=document.getElementById('cnt'),o={v:0};
  var panels=$('.pre-panel'),center=$('.pre-center')[0];
  gsap.set('.hero h1 .ln span',{yPercent:110});
  gsap.set('.hero-r',{autoAlpha:0,y:24});
  gsap.set('.nav-in',{yPercent:-160,autoAlpha:0});
  gsap.set('.hero .layer',{autoAlpha:0});
  gsap.set('.hero-bg',{scale:1.2,autoAlpha:0});

  var intro=gsap.timeline({defaults:{ease:'power3.out'}});
  intro
    .from('.pre-word span',{yPercent:110,duration:1,ease:'expo.out'},0.15)
    .to('.pre-bar i',{scaleX:1,duration:1.5,ease:'power2.inOut'},0.1)
    .to(o,{v:100,duration:1.5,ease:'power2.inOut',onUpdate:function(){cnt.textContent=Math.round(o.v)}},0.1)
    .to(center,{autoAlpha:0,y:-30,duration:.45,ease:'power2.in'},1.75)
    .to(panels[0],{yPercent:-100,duration:1.05,ease:'expo.inOut'},2.05)
    .to(panels[1],{yPercent:-100,duration:1.05,ease:'expo.inOut'},2.15)
    .to(panels[2],{yPercent:-100,duration:1.05,ease:'expo.inOut'},2.25)
    .to('.hero-bg',{autoAlpha:1,scale:1,duration:2,ease:'expo.out'},2.35)
    .fromTo('.hero .layer',{autoAlpha:0,y:80,rotation:function(i){return i%2?-8:8}},{autoAlpha:1,y:0,rotation:0,duration:1.4,stagger:.1,ease:'expo.out',clearProps:'rotation'},2.45)
    .to('.hero h1 .ln span',{yPercent:0,duration:1.2,stagger:.12,ease:'expo.out'},2.55)
    .to('.hero-r',{autoAlpha:1,y:0,duration:1,stagger:.1},2.95)
    .to('.nav-in',{yPercent:0,autoAlpha:1,duration:1,ease:'expo.out'},3)
    .add(function(){pre.style.display='none';document.body.style.overflow='';ScrollTrigger.refresh();setupScroll()},3.3);

  /* Arrivée depuis une autre page : pas de préchargeur, on saute au hero */
  var fast=false;try{fast=sessionStorage.getItem('pt')==='1'}catch(e){}
  if(fast){pre.style.display='none';intro.seek(2.35)}

  /* Sécurité : si l'intro bloque, on libère la page */
  setTimeout(function(){if(pre.style.display!=='none'){pre.style.display='none';document.body.style.overflow=''}},6500);

  /* ---------- Souris : profondeur dans le hero ---------- */
  var hero=document.querySelector('.hero');
  var layers=$('.hero .layer').map(function(l){return{el:l,d:parseFloat(l.dataset.depth)||20,x:null,y:null}});
  if(window.matchMedia('(pointer:fine)').matches){
    layers.forEach(function(L){L.x=gsap.quickTo(L.el,'x',{duration:1.2,ease:'power3.out'});L.y=gsap.quickTo(L.el,'y',{duration:1.2,ease:'power3.out'})});
    hero.addEventListener('mousemove',function(e){
      var r=hero.getBoundingClientRect(),nx=(e.clientX-r.left)/r.width-.5,ny=(e.clientY-r.top)/r.height-.5;
      layers.forEach(function(L){L.x(nx*L.d*2);L.y(ny*L.d*2)});
    });
  }

  var done=false;
  function setupScroll(){
    if(done)return;done=true;

    /* Hero : le texte monte et s'efface, le fond respire */
    var h=gsap.timeline({scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
    h.to('.hero-inner',{yPercent:-18,autoAlpha:.15,ease:'none'},0)
     .to('.hero-bg',{yPercent:12,scale:1.08,ease:'none'},0)
     .to('.s1',{yPercent:-40,rotation:-8,ease:'none'},0)
     .to('.s2',{yPercent:60,rotation:10,ease:'none'},0)
     .to('.s3',{yPercent:-70,rotation:-6,ease:'none'},0)
     .to('.s4',{yPercent:-120,ease:'none'},0)
     .to('.scrollhint',{autoAlpha:0,ease:'none'},0);

    /* Marquee : défile en continu, accélère avec le scroll */
    var mq=document.getElementById('marq');
    var tw=gsap.to(mq,{xPercent:-50,ease:'none',duration:32,repeat:-1});
    ScrollTrigger.create({start:0,end:'max',onUpdate:function(s){
      var v=Math.min(Math.abs(s.getVelocity()/450),5);
      gsap.to(tw,{timeScale:1+v,duration:.2,overwrite:true});
      gsap.to(tw,{timeScale:1,duration:1.2,delay:.2});
    }});

    /* Texte qui se révèle mot à mot */
    gsap.to('.statement .w',{opacity:1,stagger:.12,ease:'none',scrollTrigger:{trigger:'#statement',start:'top 80%',end:'bottom 45%',scrub:true}});
    gsap.to('.statement .hl',{backgroundSize:'100% 36%',ease:'none',scrollTrigger:{trigger:'.statement .hl',start:'top 65%',end:'top 35%',scrub:true}});

    /* Titres de section */
    $('[data-split]').forEach(function(t){
      var words=t.textContent.split(' ');t.innerHTML=words.map(function(w){return '<span style="display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.1em"><span class="sw" style="display:inline-block">'+w+'</span></span>'}).join(' ');
      gsap.from(t.querySelectorAll('.sw'),{yPercent:110,duration:1.1,stagger:.07,ease:'expo.out',scrollTrigger:{trigger:t,start:'top 88%'}});
    });

    /* Cartes services */
    gsap.from('#cards .card',{y:90,rotation:function(i){return (i%2?1:-1)*3},autoAlpha:0,duration:1.1,stagger:.1,ease:'expo.out',scrollTrigger:{trigger:'#cards',start:'top 85%'}});

    /* Réalisations : cartes qui se superposent pendant le scroll */
    var cards=$('.pcard');
    gsap.set(cards.slice(1),{yPercent:110,rotation:3});
    var wt=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:'.work-pin',start:'top top',end:'+=170%',scrub:.6,pin:true,anticipatePin:1,onUpdate:function(s){
      var i=Math.min(2,Math.floor(s.progress*3+.001));document.getElementById('pn').textContent='0'+(i+1);
    }}});
    wt.to(cards[0],{scale:.94,yPercent:-4,duration:1},1)
      .to(cards[1],{yPercent:0,rotation:0,duration:1},0.2)
      .to(cards[1],{scale:.97,yPercent:-2,duration:1},2)
      .to(cards[2],{yPercent:0,rotation:0,duration:1},1.2)
      .to({}, {duration:.3});
    $('.pcard .art').forEach(function(a){
      gsap.from(a.children,{y:60,rotation:function(i){return i*6-6},stagger:.1,scrollTrigger:{trigger:'.work-pin',start:'top top',end:'+=170%',scrub:true}});
    });

    /* Chiffres */
    $('[data-n]').forEach(function(e){
      var o={v:0},end=parseFloat(e.dataset.n),s=e.dataset.s||'';
      gsap.to(o,{v:end,duration:2,ease:'power2.out',onUpdate:function(){e.textContent=Math.round(o.v)+s},scrollTrigger:{trigger:e,start:'top 90%',once:true}});
    });
    gsap.from('.stat',{y:40,autoAlpha:0,stagger:.12,duration:1,ease:'expo.out',scrollTrigger:{trigger:'.stats',start:'top 85%'}});

    /* Citation */
    gsap.from('#quote',{y:80,rotation:-1.5,autoAlpha:0,duration:1.3,ease:'expo.out',scrollTrigger:{trigger:'#quote',start:'top 85%'}});
    gsap.to('#quote',{rotation:.6,ease:'none',scrollTrigger:{trigger:'#quote',start:'top bottom',end:'bottom top',scrub:true}});

    /* Contact : formes en parallaxe et titre */
    gsap.to('.cta .s1',{yPercent:-40,rotation:-10,ease:'none',scrollTrigger:{trigger:'.cta',start:'top bottom',end:'bottom top',scrub:true}});
    gsap.to('.cta .s2',{yPercent:50,rotation:12,ease:'none',scrollTrigger:{trigger:'.cta',start:'top bottom',end:'bottom top',scrub:true}});
    gsap.from('.cta .wrap > *',{y:50,autoAlpha:0,stagger:.12,duration:1.1,ease:'expo.out',scrollTrigger:{trigger:'.cta .wrap',start:'top 80%'}});

    /* Liens d'ancre fluides */
    $('a[href^="#"]').forEach(function(a){a.addEventListener('click',function(e){
      var id=a.getAttribute('href');if(id.length<2)return;var t=document.querySelector(id);if(!t)return;
      e.preventDefault();window.scrollTo({top:t.getBoundingClientRect().top+window.scrollY-(id==='#accueil'?0:20),behavior:'smooth'});
    })});
  }
})();
