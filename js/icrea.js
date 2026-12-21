(function(){
  var d=document, cab=d.querySelector('.cab'), ult=0;
  function alScroll(){
    var y=scrollY;
    if(cab){
      cab.classList.toggle('solida',y>30);
      cab.classList.toggle('oculta',y>ult&&y>500&&!d.body.classList.contains('menu-abierto'));
    }
    ult=y;
  }
  addEventListener('scroll',alScroll,{passive:true}); alScroll();

  var btn=d.querySelector('.menu-btn');
  if(btn)btn.addEventListener('click',function(){
    var ab=d.body.classList.toggle('menu-abierto'); btn.setAttribute('aria-expanded',ab);
  });
  d.querySelectorAll('.nav a').forEach(function(a){a.addEventListener('click',function(){d.body.classList.remove('menu-abierto');});});

  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('visto');io.unobserve(e.target);}});},{threshold:.14,rootMargin:'0px 0px -40px 0px'});
  d.querySelectorAll('.rev').forEach(function(el){io.observe(el);});

  // manifiesto: las palabras se encienden con el scroll
  var man=d.querySelector('.manifiesto p');
  if(man){
    var ps=[].slice.call(man.querySelectorAll('.p'));
    function enc(){
      var r=man.getBoundingClientRect(), h=innerHeight;
      var prog=Math.min(1,Math.max(0,(h*.85-r.top)/(r.height+h*.35)));
      var n=Math.round(prog*ps.length);
      ps.forEach(function(p,i){p.classList.toggle('on',i<n);});
    }
    addEventListener('scroll',enc,{passive:true}); enc();
  }

  // subrayado amarillo del hero
  var pal=d.querySelector('.sol-palabra');
  if(pal&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    pal.style.setProperty('--subr',0);
    var t0=null;function an(t){if(!t0)t0=t;var u=Math.min(1,(t-t0-500)/900);if(u>0)pal.style.setProperty('--subr',1-Math.pow(1-u,3));if(u<1)requestAnimationFrame(an);}
    requestAnimationFrame(an);
  }

  // formulario: arma un correo con lo escrito
  var f=d.querySelector('form.formulario');
  if(f)f.addEventListener('submit',function(e){
    e.preventDefault();
    var v=function(n){var el=f.elements[n];return el?el.value.trim():'';};
    var cuerpo='Nombre: '+v('nombre')+'\nEmpresa: '+v('empresa')+'\nCorreo: '+v('correo')+'\nTeléfono: '+v('telefono')+'\nFase del proyecto: '+v('fase')+'\nCapacidad aproximada: '+v('capacidad')+'\n\n'+v('mensaje');
    location.href='mailto:gerencia@ingenieriacreativa.com.co?subject='+encodeURIComponent('Proyecto solar · '+(v('empresa')||v('nombre')))+'&body='+encodeURIComponent(cuerpo);
  });

  var an=d.querySelectorAll('.anio');an.forEach(function(e){e.textContent=new Date().getFullYear();});
})();
