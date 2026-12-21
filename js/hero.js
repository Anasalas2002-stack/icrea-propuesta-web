/* Hero «Seguir al sol»: filas de seguidores solares que giran siguiendo al sol,
   que recorre los arcos concéntricos del logo de ICREA. three.js r149 */
(function(){
  var cont=document.querySelector('.hero-escena');
  if(!cont||!window.THREE){document.documentElement.classList.add('sin-3d');return;}
  var T=THREE, reducir=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var renderer;
  try{renderer=new T.WebGLRenderer({antialias:true,alpha:true});}catch(e){document.documentElement.classList.add('sin-3d');return;}
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  renderer.shadowMap.enabled=true; renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.outputEncoding=T.sRGBEncoding;
  cont.appendChild(renderer.domElement);

  var escena=new T.Scene();
  var cam=new T.PerspectiveCamera(30,1,0.1,200);

  var NAVY=0x1A137D, AZUL=0x549BDC, SOL=0xFDDD00;

  // luz
  escena.add(new T.HemisphereLight(0xffffff,0xd9d4c4,0.95));
  var luz=new T.DirectionalLight(0xfff3d6,1.15);
  luz.castShadow=true; luz.shadow.mapSize.set(2048,2048);
  var sc=luz.shadow.camera; sc.left=-9;sc.right=9;sc.top=9;sc.bottom=-9;sc.near=1;sc.far=40;
  luz.shadow.bias=-0.0008; luz.shadow.radius=4;
  escena.add(luz); escena.add(luz.target);

  // suelo
  var suelo=new T.Mesh(new T.CircleGeometry(8.6,96),new T.MeshStandardMaterial({color:0xEDEADF,roughness:1}));
  suelo.rotation.x=-Math.PI/2; suelo.receiveShadow=true; escena.add(suelo);
  var anillo=new T.Mesh(new T.RingGeometry(8.6,8.66,128),new T.MeshBasicMaterial({color:AZUL,transparent:true,opacity:.35}));
  anillo.rotation.x=-Math.PI/2; anillo.position.y=.002; escena.add(anillo);

  // textura de celdas
  function texturaCeldas(){
    var c=document.createElement('canvas'); c.width=256; c.height=512; var g=c.getContext('2d');
    g.fillStyle='#e9edf5'; g.fillRect(0,0,256,512);
    var cols=6, filas=12, m=4, w=(256-m*2)/cols, h=(512-m*2)/filas;
    for(var i=0;i<cols;i++)for(var j=0;j<filas;j++){
      var gr=g.createLinearGradient(0,m+j*h,0,m+j*h+h);
      gr.addColorStop(0,'#241c93'); gr.addColorStop(1,'#16106a');
      g.fillStyle=gr; g.fillRect(m+i*w+1.5,m+j*h+1.5,w-3,h-3);
    }
    var t=new T.CanvasTexture(c); t.encoding=T.sRGBEncoding; t.anisotropy=8; return t;
  }
  var tex=texturaCeldas();
  var matPanel=new T.MeshStandardMaterial({map:tex,roughness:.32,metalness:.35});
  var matMarco=new T.MeshStandardMaterial({color:0xc9ccd6,roughness:.5,metalness:.6});
  var matAcero=new T.MeshStandardMaterial({color:0x9aa0b0,roughness:.6,metalness:.5});

  var movil=innerWidth<700;
  var FILAS=4, MODULOS=movil?6:8, SEP=2.7, ALTO=1.15;
  var seguidores=[];
  for(var f=0;f<FILAS;f++){
    var x=(f-(FILAS-1)/2)*SEP;
    var fila=new T.Group(); fila.position.set(x,ALTO,0); escena.add(fila);
    var largo=MODULOS*1.02;
    var tubo=new T.Mesh(new T.CylinderGeometry(.06,.06,largo+.4,12),matAcero);
    tubo.rotation.x=Math.PI/2; tubo.position.y=ALTO; tubo.position.x=x; tubo.castShadow=true; escena.add(tubo);
    for(var p=0;p<=MODULOS;p+=2){
      var poste=new T.Mesh(new T.BoxGeometry(.12,ALTO,.12),matAcero);
      poste.position.set(x,ALTO/2,(p-MODULOS/2)*1.02); poste.castShadow=true; poste.receiveShadow=true; escena.add(poste);
    }
    for(var k=0;k<MODULOS;k++){
      var z=(k-(MODULOS-1)/2)*1.02;
      var mod=new T.Group(); mod.position.z=z;
      var marco=new T.Mesh(new T.BoxGeometry(1.96,.05,.99),matMarco); marco.castShadow=true; marco.receiveShadow=true; mod.add(marco);
      var vidrio=new T.Mesh(new T.PlaneGeometry(1.9,.95),matPanel); vidrio.rotation.x=-Math.PI/2; vidrio.rotation.z=Math.PI/2; vidrio.position.y=.027; vidrio.receiveShadow=true; mod.add(vidrio);
      mod.position.y=.08; fila.add(mod);
    }
    seguidores.push(fila);
  }

  // arcos del logo
  var CENTRO_Z=-3.4, RADIOS=[6.4,7.3,8.2];
  var arcos=[];
  RADIOS.forEach(function(r,i){
    var curva=new T.EllipseCurve(0,0,r,r,0,Math.PI,false,0);
    var pts=curva.getPoints(160).map(function(v){return new T.Vector3(v.x,v.y,CENTRO_Z);});
    var geo=new T.BufferGeometry().setFromPoints(pts);
    var tuboArco=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),200,.035+i*.006,8,false),
      new T.MeshBasicMaterial({color:AZUL,transparent:true,opacity:[.75,.45,.25][i]}));
    escena.add(tuboArco); arcos.push(tuboArco);
  });

  // sol
  var sol=new T.Mesh(new T.SphereGeometry(.42,48,32),new T.MeshBasicMaterial({color:SOL}));
  escena.add(sol);
  function halo(){
    var c=document.createElement('canvas'); c.width=c.height=256; var g=c.getContext('2d');
    var gr=g.createRadialGradient(128,128,0,128,128,128);
    gr.addColorStop(0,'rgba(253,221,0,.55)'); gr.addColorStop(.35,'rgba(253,221,0,.18)'); gr.addColorStop(1,'rgba(253,221,0,0)');
    g.fillStyle=gr; g.fillRect(0,0,256,256); return new T.CanvasTexture(c);
  }
  var resplandor=new T.Sprite(new T.SpriteMaterial({map:halo(),transparent:true,depthWrite:false}));
  resplandor.scale.set(4.2,4.2,1); escena.add(resplandor);

  function encuadre(){
    var w=cont.clientWidth, h=cont.clientHeight; if(!w||!h)return;
    renderer.setSize(w,h,false); cam.aspect=w/h;
    // que quepan arcos y suelo sin importar el formato
    var aspecto=w/h, dist=aspecto<1?34:aspecto<1.6?27:23;
    cam.fov=aspecto<1?34:28;
    cam.position.set(dist*.12,dist*.58,dist*.82);
    cam.lookAt(0,aspecto<1?2.6:2.9,-1.6);
    cam.updateProjectionMatrix();
  }
  encuadre(); addEventListener('resize',encuadre);

  var DIA=14; // segundos por recorrido
  var t0=performance.now(), visible=true, angAct=0;
  new IntersectionObserver(function(e){visible=e[0].isIntersecting;},{threshold:0}).observe(cont);

  function cuadro(ahora){
    var t=reducir?DIA*.38:((ahora-t0)/1000)%DIA;
    var u=t/DIA;                       // 0 amanecer → 1 atardecer
    var a=Math.PI*(1-u);               // ángulo sobre el arco del medio
    var r=RADIOS[1];
    var sx=Math.cos(a)*r, sy=Math.sin(a)*r;
    sol.position.set(sx,sy,CENTRO_Z); resplandor.position.copy(sol.position);
    var borde=Math.min(u/.08,(1-u)/.08,1); // aparece y se oculta en los extremos
    sol.material.opacity=borde; sol.material.transparent=true; resplandor.material.opacity=borde;
    luz.position.set(sx*1.2,Math.max(sy,1.2)*1.4,CENTRO_Z+9); luz.target.position.set(0,0,0);
    luz.intensity=.35+.85*Math.sin(Math.PI*u);
    // el seguidor apunta al sol (eje norte-sur), con límite de ±55°
    var objetivo=Math.max(-0.8,Math.min(0.8,Math.atan2(-sx,Math.max(sy,.3))));
    angAct+= (objetivo-angAct)*(reducir?1:.06);
    for(var i=0;i<seguidores.length;i++){ seguidores[i].rotation.z=angAct; }
    renderer.render(escena,cam);
  }
  function bucle(ahora){ if(visible) cuadro(ahora); if(!reducir) requestAnimationFrame(bucle); }
  requestAnimationFrame(bucle);
  if(reducir) cuadro(0);
  window.__heroCuadro=cuadro;
})();
