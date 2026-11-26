/* Animations des pages intérieures */
(function(){
  var $=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Formulaire (démonstration : rien n'est envoyé) */
  var f=document.getElementById('cform');
  if(f){
    f.addEventListener('submit',function(e){
      e.preventDefault();
      var ok=true;
      $('.field[data-req]',f).forEach(function(w){
        var i=w.querySelector('input,textarea'),v=i.value.trim(),bad=!v;
        if(!bad&&i.type==='email')bad=!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
        w.classList.toggle('bad',bad);if(bad)ok=false;
      });
      if(!ok)return;
      document.getElementById('who').textContent=document.getElementById('nom').value.trim();
      f.classList.add('done');
      if(window.gsap&&!reduce)gsap.from('.sent > *',{y:30,autoAlpha:0,stagger:.1,duration:.9,ease:'expo.out'});
    });
    var again=document.getElementById('again');
    if(again)again.addEventListener('click',function(){f.reset();f.classList.remove('done')});
  }

  if(!window.gsap||!window.ScrollTrigger||reduce){
    $('.tl-line i').forEach(function(i){i.style.transform='scaleY(1)'});
    $('.tl-item').forEach(function(i){i.classList.add('on')});
    return;
  }
  gsap.registerPlugin(ScrollTrigger);

  /* Hero de page */
  var arrived=document.documentElement.classList.contains('arrived');
  var d=arrived?.55:.1;
  var tl=gsap.timeline({defaults:{ease:'expo.out'},delay:d});
  tl.from('.phero .hero-bg',{scale:1.2,autoAlpha:0,duration:2},0)
    .from('.phero .layer',{y:80,autoAlpha:0,rotation:function(i){return i%2?-8:8},duration:1.4,stagger:.1,clearProps:'rotation'},0.1)
    .from('.phero h1 .ln span',{yPercent:110,duration:1.2,stagger:.12},0.15)
    .from('.phero .wrap > :not(h1)',{y:24,autoAlpha:0,duration:1,stagger:.1},0.5)
    .from('.nav-in',{yPercent:-160,autoAlpha:0,duration:1},0.2);

  gsap.to('.phero .wrap',{yPercent:-14,autoAlpha:.2,ease:'none',scrollTrigger:{trigger:'.phero',start:'top top',end:'bottom top',scrub:true}});
  gsap.to('.phero .s1',{yPercent:-60,rotation:-8,ease:'none',scrollTrigger:{trigger:'.phero',start:'top top',end:'bottom top',scrub:true}});
  gsap.to('.phero .s2',{yPercent:70,rotation:10,ease:'none',scrollTrigger:{trigger:'.phero',start:'top top',end:'bottom top',scrub:true}});

  /* Titres découpés */
  $('[data-split]').forEach(function(t){
    t.innerHTML=t.textContent.split(' ').map(function(w){return '<span style="display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.1em"><span class="sw" style="display:inline-block">'+w+'</span></span>'}).join(' ');
    gsap.from(t.querySelectorAll('.sw'),{yPercent:110,duration:1.1,stagger:.07,ease:'expo.out',scrollTrigger:{trigger:t,start:'top 88%'}});
  });

  /* Révélations génériques */
  ScrollTrigger.batch('[data-reveal]',{start:'top 88%',once:true,onEnter:function(b){
    gsap.fromTo(b,{y:70,autoAlpha:0},{y:0,autoAlpha:1,duration:1.1,stagger:.1,ease:'expo.out',overwrite:true});
  }});
  $('[data-reveal]').forEach(function(e){e.style.opacity=0});

  /* Parallaxe douce sur les visuels */
  $('[data-speed]').forEach(function(e){
    gsap.fromTo(e,{yPercent:-1*parseFloat(e.dataset.speed)},{yPercent:parseFloat(e.dataset.speed),ease:'none',scrollTrigger:{trigger:e,start:'top bottom',end:'bottom top',scrub:true}});
  });
  $('.collage .c').forEach(function(c,i){
    gsap.from(c,{y:90,rotation:(i%2?1:-1)*8,autoAlpha:0,duration:1.3,ease:'expo.out',delay:i*.1,scrollTrigger:{trigger:'.collage',start:'top 80%'}});
  });
  $('.svc-art').forEach(function(a){
    gsap.from(a.querySelectorAll('.a,.b,.c'),{y:70,rotation:function(i){return i*5-5},autoAlpha:0,duration:1.2,stagger:.12,ease:'expo.out',scrollTrigger:{trigger:a,start:'top 80%'}});
    gsap.fromTo(a.querySelector('.bgc'),{scale:1.15},{scale:1,ease:'none',scrollTrigger:{trigger:a,start:'top bottom',end:'bottom top',scrub:true}});
  });

  /* Frise : le trait se dessine, les points s'allument */
  var line=document.querySelector('.tl-line i');
  if(line){
    gsap.to(line,{scaleY:1,ease:'none',scrollTrigger:{trigger:'.tl',start:'top 70%',end:'bottom 70%',scrub:true}});
    $('.tl-item').forEach(function(it){
      ScrollTrigger.create({trigger:it,start:'top 70%',onEnter:function(){it.classList.add('on')},onLeaveBack:function(){it.classList.remove('on')}});
    });
  }

  /* Compteurs */
  $('[data-n]').forEach(function(e){
    var o={v:0},end=parseFloat(e.dataset.n),s=e.dataset.s||'';
    gsap.to(o,{v:end,duration:2,ease:'power2.out',onUpdate:function(){e.textContent=Math.round(o.v)+s},scrollTrigger:{trigger:e,start:'top 90%',once:true}});
  });

  /* Section contact finale */
  if(document.querySelector('.cta')){
    gsap.to('.cta .s1',{yPercent:-40,rotation:-10,ease:'none',scrollTrigger:{trigger:'.cta',start:'top bottom',end:'bottom top',scrub:true}});
    gsap.to('.cta .s2',{yPercent:50,rotation:12,ease:'none',scrollTrigger:{trigger:'.cta',start:'top bottom',end:'bottom top',scrub:true}});
    gsap.from('.cta .wrap > *',{y:50,autoAlpha:0,stagger:.12,duration:1.1,ease:'expo.out',scrollTrigger:{trigger:'.cta .wrap',start:'top 80%'}});
  }
  window.addEventListener('load',function(){ScrollTrigger.refresh()});
})();
