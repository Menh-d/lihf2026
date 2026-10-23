(()=>{
 let renderer,scene,camera,model,stage,frame=0,loaded=false,visible=false,logoMeshes=[],baseRotation=-Math.PI/2,observer;
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 function render(){if(!renderer||!loaded||!visible)return;renderer.render(scene,camera);positionControls();}
 function positionControls(){
  if(!model||!stage)return;
  const point=new THREE.Vector3(.55,.25,0);model.localToWorld(point);point.project(camera);
  const controls=stage.querySelector('.bb-center');if(controls){controls.style.left=((point.x+1)*50)+'%';controls.style.top=((-point.y+1)*50)+'%';}
 }
 function resize(){if(!renderer||!stage)return;const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;const tangent=Math.tan(THREE.MathUtils.degToRad(camera.fov/2));camera.position.z=Math.max(3.7/(2*tangent),5.9/(2*tangent*camera.aspect))+.25;camera.updateProjectionMatrix();render();}
 function animateIntro(){
  cancelAnimationFrame(frame);if(!loaded||!visible)return;
  if(reduced()){model.rotation.y=baseRotation;model.position.set(0,0,0);model.scale.setScalar(1);render();return;}
  const start=performance.now();
  function tick(now){if(!visible)return;const t=Math.min(1,(now-start)/850),ease=1-Math.pow(1-t,3);model.rotation.y=baseRotation-.35*(1-ease);model.position.y=-.5*(1-ease);model.position.z=-1.2*(1-ease);model.scale.setScalar(.88+.12*ease);render();if(t<1)frame=requestAnimationFrame(tick);}
  frame=requestAnimationFrame(tick);
 }
 window.lihfBoombox3D={
  show(){
   visible=true;
   if(stage){resize();animateIntro();return;}
   const intro=document.getElementById('page-intro');if(!intro||!window.THREE||!THREE.GLTFLoader)return;
   stage=document.createElement('div');stage.className='bb-model-stage';stage.setAttribute('aria-label','3D boombox');
   const radio=intro.querySelector('.bb-radio');radio.before(stage);
   try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});}catch(e){stage.remove();stage=null;console.warn('3D unavailable, using boombox fallback');return;}
   renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;
   stage.append(renderer.domElement);renderer.domElement.setAttribute('aria-hidden','true');
   scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(32,1,.1,100);camera.position.set(0,.7,7.2);camera.lookAt(0,.45,0);
   scene.add(new THREE.HemisphereLight(0xe7f2ff,0x63656a,1.25));
   const key=new THREE.DirectionalLight(0xffffff,1.4);key.position.set(3,6,6);scene.add(key);const fill=new THREE.DirectionalLight(0xdbe7ff,1.1);fill.position.set(-4,2,3);scene.add(fill);
   new THREE.GLTFLoader().load('assets/boombox/boombox.glb',gltf=>{
    model=gltf.scene;model.rotation.y=baseRotation;scene.add(model);
    // A small shared grain texture gives the paint a tactile matte finish.
    const grainData=new Uint8Array(128*128*4);let seed=26;
    for(let i=0;i<grainData.length;i+=4){seed=(seed*1664525+1013904223)>>>0;const value=105+(seed>>>24)%46;grainData[i]=grainData[i+1]=grainData[i+2]=value;grainData[i+3]=255;}
    const grain=new THREE.DataTexture(grainData,128,128,THREE.RGBAFormat);grain.wrapS=grain.wrapT=THREE.RepeatWrapping;grain.repeat.set(18,18);grain.magFilter=grain.minFilter=THREE.LinearFilter;grain.needsUpdate=true;
    model.traverse(o=>{
     if(!o.isMesh)return;
     o.frustumCulled=false;
     const paint=material=>{
      const m=material.clone();m.envMapIntensity=.8;
      // Paint the enclosure, retaining the glass, hardware and dark speaker fabric.
      if(['Material.001','Material.008'].includes(m.name)){
       m.map=null;m.color.set('#b50918').convertSRGBToLinear();m.metalness=.05;m.roughness=.92;m.bumpMap=grain;m.bumpScale=.0015;
      }
      if(['Cylinder003','Cylinder005','Cylinder.003','Cylinder.005'].includes(o.name)){
       m.map=null;m.color.set('#d98116').convertSRGBToLinear();m.metalness=.2;m.roughness=.72;
      }
      if(m.name==='Material.002'){m.metalness=.08;m.roughness=.95;m.bumpMap=grain;m.bumpScale=.001;}
      return m;
     };
     if(o.material)o.material=Array.isArray(o.material)?o.material.map(paint):paint(o.material);
    });
    // The asset faces +X; circular decals use the same front-facing axis.
    new THREE.TextureLoader().load('assets/logo.png',texture=>{texture.encoding=THREE.sRGBEncoding;texture.offset.y=135/1024;texture.repeat.y=889/1024;[1.77,-1.75].forEach(z=>{const logo=new THREE.Mesh(new THREE.CircleGeometry(.64,64),new THREE.MeshBasicMaterial({map:texture,transparent:true,side:THREE.DoubleSide,depthWrite:false}));logo.rotation.y=Math.PI/2;logo.position.set(.43,0,z);model.add(logo);logoMeshes.push(logo);});render();});
    loaded=true;intro.classList.add('bb-has-model');stage.append(radio.querySelector('.bb-center'));radio.style.display='none';
    observer=new ResizeObserver(resize);observer.observe(stage);resize();animateIntro();
   },undefined,error=>{console.warn('Boombox model could not load',error);stage.remove();stage=null;renderer.dispose();renderer=null;});
  },
  spin(){if(!loaded||reduced())return;cancelAnimationFrame(frame);const start=performance.now();function tick(now){if(!visible)return;const t=Math.min(1,(now-start)/2200);logoMeshes.forEach(m=>m.rotation.z=-Math.PI*4*(1-Math.pow(1-t,3)));render();if(t<1)frame=requestAnimationFrame(tick);}frame=requestAnimationFrame(tick);},
  hide(){visible=false;cancelAnimationFrame(frame);logoMeshes.forEach(m=>m.rotation.z=0);}
 };
})();
