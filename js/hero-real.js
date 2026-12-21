/* Hero «Seguir al sol», versión realista: una planta solar con seguidores de un eje
   que giran durante un día completo. Cielo físico, módulos con celdas y reflejos,
   tubos de torque, pilotes, terreno y sombras. three.js r149 */
(function(){
  var cont=document.querySelector('.hero-escena');
  if(!cont||!window.THREE){document.documentElement.classList.add('sin-3d');return;}
  var T=THREE, reducir=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var renderer;
  try{renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});}catch(e){document.documentElement.classList.add('sin-3d');return;}
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
  renderer.shadowMap.enabled=true; renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.outputEncoding=T.sRGBEncoding;
  renderer.toneMapping=T.ACESFilmicToneMapping; renderer.toneMappingExposure=0.82;
  cont.appendChild(renderer.domElement);

  var escena=new T.Scene();
  var cam=new T.PerspectiveCamera(34,1,0.5,900);
  var NIEBLA=new T.Color(0xE9E4D6);
  escena.fog=new T.Fog(NIEBLA,60,330);

  /* ---------- cielo ---------- */
  var cieloMat=new T.ShaderMaterial({
    side:T.BackSide, depthWrite:false, fog:false,
    uniforms:{sol:{value:new T.Vector3(0,1,0)},cenit:{value:new T.Color(0x8FB7DA)},horizonte:{value:new T.Color(0xF1E9D8)},calido:{value:new T.Color(0xFFD9A0)}},
    vertexShader:'varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:[
      'uniform vec3 sol,cenit,horizonte,calido;varying vec3 vD;',
      'void main(){vec3 d=normalize(vD);float h=max(d.y,0.0);',
      'vec3 c=mix(horizonte,cenit,pow(h,0.55));',
      'float s=max(dot(d,normalize(sol)),0.0);',
      'float bajo=1.0-smoothstep(0.0,0.45,sol.y);',
      'c=mix(c,calido,pow(s,6.0)*0.55*(0.4+bajo));',
      'c+=vec3(1.0,0.93,0.78)*pow(s,900.0)*3.0+vec3(1.0,0.9,0.7)*pow(s,60.0)*0.35;',
      'c=mix(c,horizonte*0.92,smoothstep(0.0,-0.08,d.y));',
      'gl_FragColor=vec4(c,1.0);}'
    ].join('\n')
  });
  var cielo=new T.Mesh(new T.SphereGeometry(700,48,24),cieloMat); escena.add(cielo);

  /* ---------- luces ---------- */
  var hemi=new T.HemisphereLight(0xCFE0EE,0x9C8F68,0.75); escena.add(hemi);
  var luz=new T.DirectionalLight(0xFFF1DA,2.4);
  luz.castShadow=true; luz.shadow.mapSize.set(2048,2048);
  var sc=luz.shadow.camera; sc.left=-34;sc.right=34;sc.top=34;sc.bottom=-34;sc.near=1;sc.far=160;
  luz.shadow.bias=-0.00035; luz.shadow.normalBias=0.02;
  escena.add(luz); escena.add(luz.target);

  /* ---------- texturas hechas en canvas ---------- */
  function lienzo(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c;}
  // módulo: 72 celdas monocristalinas (12 x 6), marco de aluminio, busbars
  var cm=lienzo(1024,512), g=cm.getContext('2d');
  g.fillStyle='#d9dde2'; g.fillRect(0,0,1024,512);              // marco
  g.fillStyle='#eef0f2'; g.fillRect(10,10,1004,492);            // backsheet entre celdas
  var cw=(1004-13*4)/12, ch=(492-7*4)/6;
  for(var i=0;i<12;i++)for(var j=0;j<6;j++){
    var x=10+4+i*(cw+4), y=10+4+j*(ch+4);
    var v=14+Math.random()*6|0;
    var gr=g.createLinearGradient(x,y,x+cw,y+ch);
    gr.addColorStop(0,'rgb('+v+','+(v+8)+','+(v+34)+')'); gr.addColorStop(1,'rgb('+(v+4)+','+(v+12)+','+(v+44)+')');
    g.fillStyle=gr; g.fillRect(x,y,cw,ch);
    g.fillStyle='rgba(185,195,215,.55)';                        // busbars
    for(var b=1;b<=4;b++) g.fillRect(x+cw*b/5-1,y,2,ch);
    g.fillStyle='rgba(120,130,160,.18)';                        // dedos finos
    for(var f=1;f<12;f++) g.fillRect(x,y+ch*f/12,cw,1);
    g.fillStyle='#eef0f2'; var k=7;                             // esquinas recortadas
    g.beginPath();g.moveTo(x,y);g.lineTo(x+k,y);g.lineTo(x,y+k);g.fill();
    g.beginPath();g.moveTo(x+cw,y);g.lineTo(x+cw-k,y);g.lineTo(x+cw,y+k);g.fill();
    g.beginPath();g.moveTo(x,y+ch);g.lineTo(x+k,y+ch);g.lineTo(x,y+ch-k);g.fill();
    g.beginPath();g.moveTo(x+cw,y+ch);g.lineTo(x+cw-k,y+ch);g.lineTo(x+cw,y+ch-k);g.fill();
  }
  var texMod=new T.CanvasTexture(cm); texMod.encoding=T.sRGBEncoding; texMod.anisotropy=renderer.capabilities.getMaxAnisotropy();

  // terreno: pasto seco y tierra, con manchas grandes y detalle fino
  var ct=lienzo(1024,1024), gt=ct.getContext('2d');
  gt.fillStyle='#8c8558'; gt.fillRect(0,0,1024,1024);
  var manchas=['#9c9161','#7b7a4c','#a3946a','#6f7246','#958a5d'];
  for(var n=0;n<260;n++){var rx=Math.random()*1024, ry=Math.random()*1024, rr=30+Math.random()*120;
    var gm=gt.createRadialGradient(rx,ry,0,rx,ry,rr); gm.addColorStop(0,manchas[n%5]); gm.addColorStop(1,'rgba(0,0,0,0)');
    gt.globalAlpha=.35; gt.fillStyle=gm; gt.fillRect(rx-rr,ry-rr,rr*2,rr*2);}
  var tonos=['#7d7a4e','#a69a6c','#8e8457','#666a40','#b5a67a','#857853','#5f6339'];
  for(n=0;n<90000;n++){gt.fillStyle=tonos[n%tonos.length];gt.globalAlpha=.22+Math.random()*.3;var s=1+Math.random()*2.2;gt.fillRect(Math.random()*1024,Math.random()*1024,s*.7,s*(1.5+Math.random()*2.5));}
  gt.globalAlpha=1;
  var texSuelo=new T.CanvasTexture(ct); texSuelo.encoding=T.sRGBEncoding; texSuelo.wrapS=texSuelo.wrapT=T.RepeatWrapping; texSuelo.repeat.set(36,36);
  texSuelo.anisotropy=renderer.capabilities.getMaxAnisotropy();
  // franja de tierra bajo cada fila
  var cf=lienzo(256,256), gf=cf.getContext('2d');
  gf.fillStyle='#968260'; gf.fillRect(0,0,256,256);
  for(n=0;n<9000;n++){gf.fillStyle=n%3?'#857254':'#ad9772';gf.globalAlpha=.35;gf.fillRect(Math.random()*256,Math.random()*256,2,2);}
  var texTierra=new T.CanvasTexture(cf); texTierra.encoding=T.sRGBEncoding; texTierra.wrapS=texTierra.wrapT=T.RepeatWrapping; texTierra.repeat.set(2,40);

  /* ---------- reflejos: entorno a partir del cielo ---------- */
  var pmrem=new T.PMREMGenerator(renderer);
  function actualizarEntorno(){
    var e=new T.Scene(); e.add(new T.Mesh(cielo.geometry,cieloMat));
    var rt=pmrem.fromScene(e,0.02); if(escena.environment) escena.environment.dispose(); escena.environment=rt.texture;
  }

  /* ---------- terreno ---------- */
  var suelo=new T.Mesh(new T.PlaneGeometry(1400,1400),new T.MeshStandardMaterial({map:texSuelo,roughness:1,envMapIntensity:.2}));
  suelo.rotation.x=-Math.PI/2; suelo.receiveShadow=true; escena.add(suelo);

  /* ---------- planta ---------- */
  var FILAS=11, PASO=6.2, LARGO=96, MOD_X=2.28, MOD_Z=1.134, HUB=1.75;
  var porFila=Math.floor(LARGO/(MOD_Z+0.025));
  var x0=-(FILAS-1)/2*PASO, z0=8;
  var matMod=[
    new T.MeshStandardMaterial({color:0xC9CDD2,metalness:.85,roughness:.35}), // canto
    new T.MeshStandardMaterial({color:0xC9CDD2,metalness:.85,roughness:.35}),
    new T.MeshPhysicalMaterial({map:texMod,roughness:.18,metalness:.25,clearcoat:1,clearcoatRoughness:.06,envMapIntensity:1.25}), // cara activa
    new T.MeshStandardMaterial({color:0xE8E8E4,roughness:.8}),                // backsheet
    new T.MeshStandardMaterial({color:0xC9CDD2,metalness:.85,roughness:.35}),
    new T.MeshStandardMaterial({color:0xC9CDD2,metalness:.85,roughness:.35})
  ];
  var geoMod=new T.BoxGeometry(MOD_X,0.035,MOD_Z);
  var modulos=new T.InstancedMesh(geoMod,matMod,FILAS*porFila);
  modulos.castShadow=true; modulos.receiveShadow=true; escena.add(modulos);

  var metal=new T.MeshStandardMaterial({color:0xA9AEB4,metalness:.9,roughness:.42});
  var acero=new T.MeshStandardMaterial({color:0x6F747A,metalness:.75,roughness:.55});
  var tierraMat=new T.MeshStandardMaterial({map:texTierra,roughness:1});
  var tubos=[], postes=[];
  var geoTubo=new T.CylinderGeometry(0.07,0.07,LARGO,12); geoTubo.rotateX(Math.PI/2);
  var geoPoste=new T.BoxGeometry(0.12,HUB,0.1);
  var nPostes=Math.floor(LARGO/7)+1;
  var postesIM=new T.InstancedMesh(geoPoste,acero,FILAS*nPostes); postesIM.castShadow=true; escena.add(postesIM);
  var m4=new T.Matrix4(), q=new T.Quaternion(), v3=new T.Vector3(), esc=new T.Vector3(1,1,1), eje=new T.Vector3(0,0,1);
  var pi=0;
  for(var r=0;r<FILAS;r++){
    var xr=x0+r*PASO, zc=z0-LARGO/2;
    var tubo=new T.Mesh(geoTubo,metal); tubo.position.set(xr,HUB,zc); tubo.castShadow=true; tubo.userData.x=xr; escena.add(tubo); tubos.push(tubo);
    var franja=new T.Mesh(new T.PlaneGeometry(3.2,LARGO+2),tierraMat); franja.rotation.x=-Math.PI/2; franja.position.set(xr,0.01,zc); franja.receiveShadow=true; escena.add(franja);
    for(var p=0;p<nPostes;p++){m4.makeTranslation(xr,HUB/2,z0-p*7);postesIM.setMatrixAt(pi++,m4);}
  }
  postesIM.instanceMatrix.needsUpdate=true;

  function inclinar(theta){
    q.setFromAxisAngle(eje,theta);
    var desp=new T.Vector3(0,0.1,0).applyQuaternion(q), k=0;
    for(var r=0;r<FILAS;r++){
      var xr=x0+r*PASO;
      for(var i=0;i<porFila;i++){
        v3.set(xr+desp.x,HUB+desp.y,z0-MOD_Z/2-i*(MOD_Z+0.025));
        m4.compose(v3,q,esc); modulos.setMatrixAt(k++,m4);
      }
      tubos[r].rotation.z=theta;
    }
    modulos.instanceMatrix.needsUpdate=true;
  }

  /* ---------- sol y día ---------- */
  var solDir=new T.Vector3();
  var cTibio=new T.Color(0xFFC98A), cBlanco=new T.Color(0xFFF4E2), cTmp=new T.Color();
  function dia(t){ // t: 0 amanecer .. 1 atardecer
    var a=(t-0.5)*2.5;                  // azimut este→oeste
    var elev=Math.sin(t*Math.PI)*0.95+0.06;
    solDir.set(Math.sin(a)*Math.cos(elev*0.9), Math.sin(elev), Math.cos(a)*0.55+0.25).normalize();
    cieloMat.uniforms.sol.value.copy(solDir);
    var alto=T.MathUtils.clamp(solDir.y*1.6,0,1);
    cTmp.copy(cTibio).lerp(cBlanco,alto); luz.color.copy(cTmp);
    luz.intensity=0.9+alto*1.9; hemi.intensity=0.45+alto*0.4;
    var foco=new T.Vector3(0,0,-14);
    luz.target.position.copy(foco); luz.position.copy(foco).addScaledVector(solDir,90);
    // seguimiento: la cara del módulo mira al sol en el plano este-oeste (límite ±55°)
    var theta=-Math.atan2(solDir.x,Math.max(solDir.y,0.05));
    inclinar(T.MathUtils.clamp(theta,-0.8,0.8));
  }

  /* ---------- cámara ---------- */
  var ancho=1, altoV=1;
  function medir(){
    ancho=cont.clientWidth; altoV=cont.clientHeight;
    renderer.setSize(ancho,altoV,false); cam.aspect=ancho/altoV;
    cam.fov=cam.aspect<0.8?52:34; cam.updateProjectionMatrix();
  }
  function encuadre(t){
    var movil=cam.aspect<0.8, d=Math.sin(t*0.05)*1.2;
    if(movil){cam.position.set(-7+d,4.4,15);cam.lookAt(5,8.0,-40);}
    else{cam.position.set(-15+d,4.6,15);cam.lookAt(8,5.6,-40);}
  }

  medir(); dia(0.5); actualizarEntorno();
  addEventListener('resize',medir);

  var visible=true;
  new IntersectionObserver(function(e){visible=e[0].isIntersecting;}).observe(cont);
  var t0=performance.now(), CICLO=22;
  function cuadro(ahora){
    requestAnimationFrame(cuadro);
    if(!visible) return;
    var s=(ahora-t0)/1000;
    var t=reducir?0.38:(0.08+0.84*((s/CICLO)%1));
    var fase=(s/CICLO)%1, borde=Math.min(fase,1-fase);
    renderer.toneMappingExposure=0.82*(0.25+0.75*T.MathUtils.smoothstep(borde,0,0.07));
    dia(t); encuadre(reducir?0:s);
    renderer.render(escena,cam);
  }
  if(reducir){dia(0.38);encuadre(0);renderer.render(escena,cam);addEventListener('resize',function(){renderer.render(escena,cam);});}
  else requestAnimationFrame(cuadro);
})();
