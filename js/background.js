const BUILDING_HEIGHT=7,BUILDING_WIDTH=9; // change these to resize the buildings
const glowMap=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
const glow=(color,size,opacity=1)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowMap,color,opacity,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));s.scale.set(size,size,1);return s};
const sized=name=>{const g=fit(name,1),d=new THREE.Box3().setFromObject(g).getSize(new THREE.Vector3()),k=Math.min(BUILDING_HEIGHT/d.y,BUILDING_WIDTH/Math.max(d.x,d.z));g.scale.multiplyScalar(k);g.userData.depth=d.z*k;return g};
class Background{
 constructor(scene){this.scene=scene;scene.fog=new THREE.Fog(0x87ceeb,40,130);scene.background=new THREE.Color();
  this.sky=new THREE.HemisphereLight(0xffffff,0x665544,.8);this.sun=new THREE.DirectionalLight(0xffeecc,.8);this.sun.position.set(12,25,10);this.sun.castShadow=true;this.sun.shadow.mapSize.set(2048,2048);this.sun.shadow.bias=-.0005;
  Object.assign(this.sun.shadow.camera,{left:-25,right:25,top:30,bottom:-30});this.sun.shadow.camera.updateProjectionMatrix();scene.add(this.sky,this.sun);
  const ground=(w,c,y)=>{const m=box(w,.2,220,c,0,y,-90);m.castShadow=false;m.receiveShadow=true;scene.add(m)};
  ground(80,0x8d7b68,-.25);ground(10,0x37363f,-.1);this.props=[];
  const add=(o,x,z)=>{o.position.set(x,0,z);scene.add(o);this.props.push(o)};
  for(let i=0;i<30;i++)add(box(.12,.02,3,0xffffff),(i%2?1:-1)*1.5,-Math.floor(i/2)*10);
  const names=Object.keys(MODELS).filter(k=>k.startsWith('building'));
  for(const s of [-1,1]){ground(1.6,0xb9aa97,0);scene.children[scene.children.length-1].position.x=s*5.8;
   for(let i=0;i<15;i++){const g=new THREE.Group(),h=sized(names[(i*3+(s>0?1:0))%names.length]);h.rotation.y=-s*Math.PI/2;h.position.x=s*(h.userData.depth/2-3.5);g.add(h);
    if(i%4==1){const c=fit('chimney_medium',11);c.position.set(s*11,0,-5);g.add(c)}
    const lamp=box(.6,.25,.4,0xfff59d,-s*4.6,5);lamp.material=this.lamp||(this.lamp=new THREE.MeshLambertMaterial({color:0xfff59d,emissive:0xffcc55}));g.add(box(.15,5,.15,0x555555,-s*4.3,2.5),lamp);
    for(const [y,size,flat] of [[5,2.6],[.05,4.5,1]]){const m=flat?new THREE.Mesh(new THREE.PlaneGeometry(size,size).rotateX(-Math.PI/2),this.pool||(this.pool=new THREE.MeshBasicMaterial({map:glowMap,color:0xffb347,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}))):glow(0xffcc66,size);m.position.set(-s*4.8,y,0);g.add(m);this.glows=(this.glows||[]).concat(m)}
    add(g,s*10.5,-i*10)}}
  const stars=new THREE.BufferGeometry();stars.setAttribute('position',new THREE.Float32BufferAttribute(Array.from({length:600},(_,i)=>i%3==0?Math.random()*240-120:i%3==1?25+Math.random()*50:-125),3));
  this.stars=new THREE.Points(stars,new THREE.PointsMaterial({size:.6,fog:false,transparent:true}));scene.add(this.stars);
  this.top=new THREE.Color();this.dome=new THREE.Mesh(new THREE.SphereGeometry(160,24,12),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{top:{value:this.top},low:{value:scene.background}},
   vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'uniform vec3 top,low;varying float h;void main(){gl_FragColor=vec4(mix(low,top,smoothstep(0.,.5,h)),1.);}'}));
  this.dome.renderOrder=-1;this.disc=glow(0xffd27f,34);this.disc.material.fog=false;this.disc.position.set(30,28,-120);scene.add(this.dome,this.disc);
  this.day=new THREE.Color(0x87ceeb);this.night=new THREE.Color(0x14123a)}
 update(move,dist,env){this.props.forEach(p=>{p.position.z+=move;if(p.position.z>14)p.position.z-=150});
  const n=env??(1-Math.cos(dist/250))/2;this.scene.background.copy(this.day).lerp(this.night,n);this.scene.background.lerp(new THREE.Color(0xff9e6d),Math.max(0,1-Math.abs(n-.45)*3));this.scene.fog.color.copy(this.scene.background);
  this.top.set(0x2f7fe0).lerp(new THREE.Color(0x070620),n);this.disc.material.color.set(0xffd27f).lerp(new THREE.Color(0x9fb8ff),n);this.sun.color.set(0xfff0d0).lerp(new THREE.Color(0x8fa8ff),n);
  if(this.pool)this.pool.opacity=n*.6;this.glows?.forEach(g=>{if(g.isSprite)g.material.opacity=n});this.stars.material.opacity=n;if(this.lamp)this.lamp.emissiveIntensity=n;this.sun.intensity=1.6-1.25*n;this.sky.intensity=.9-.45*n}
}
