const LANE=3;
const box=(w,h,d,c,x=0,y=0,z=0)=>{const m=new THREE.Mesh(box.geo,box.mats[c]||(box.mats[c]=new THREE.MeshLambertMaterial({color:new THREE.Color(c).convertSRGBToLinear()})));m.scale.set(w,h,d);m.position.set(x,y,z);m.castShadow=true;return m};
box.geo=new THREE.BoxGeometry(1,1,1);box.mats={};
const cutout=(src,w,h)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.TextureLoader().load(src,x=>{x.encoding=THREE.sRGBEncoding;x.needsUpdate=true}),toneMapped:false,alphaTest:.3}));s.scale.set(w,h,1);return s};
const ball=(r,c,x,y,z)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,20,16),box(1,1,1,c).material);m.position.set(x,y,z);m.castShadow=true;return m};
class Player{
 constructor(scene){this.mesh=new THREE.Group();const body=this.body=new THREE.Group(),skin=0xc68a63,hoodie=0x151b33,blue=0x2979ff,hair=0x1c100b;
  const limb=(x,y,len,w,c,end)=>{const g=new THREE.Group();g.position.set(x,y,0);g.add(box(w,len,w,c,0,-len/2),box(w*1.1,.18,w*1.5,end,0,-len,-.05));body.add(g);return g};
  this.legs=[-.22,.22].map(x=>limb(x,.95,.85,.28,0x2b2f45,0xffffff));this.arms=[-.55,.55].map(x=>limb(x,1.75,.75,.22,hoodie,skin));
  body.add(box(.85,.95,.45,hoodie,0,1.38),box(.1,.9,.47,blue,-.3,1.38),box(.1,.9,.47,blue,.3,1.38),box(.55,.22,.55,blue,0,1.82),box(.2,.2,.2,skin,0,1.95),
   ball(.32,skin,0,2.25,0),ball(.34,hair,0,2.33,.05),box(.84,.09,.12,0x111111,0,2.66),box(.09,.34,.12,0x111111,-.4,2.48),box(.09,.34,.12,0x111111,.4,2.48),
   box(.18,.36,.3,0x111111,-.39,2.25),box(.18,.36,.3,0x111111,.39,2.25),box(.04,.24,.2,blue,-.49,2.25),box(.04,.24,.2,blue,.49,2.25),box(.08,.07,.04,hair,-.11,2.27,-.31),box(.08,.07,.04,hair,.11,2.27,-.31));
  this.shield=new THREE.Mesh(new THREE.SphereGeometry(1.6,20,16),new THREE.MeshBasicMaterial({color:0x40c4ff,transparent:true,opacity:.25}));this.shield.position.y=1.4;
  this.mesh.add(body,this.shield);scene.add(this.mesh);
  if(MODELS.hero){this.hero=fit('hero',2.4);this.hero.rotation.y=Math.PI;this.mesh.add(this.hero);this.body.visible=false;
   const clip=MODELS.hero.animations[0];if(clip){this.mixer=new THREE.AnimationMixer(this.hero);this.mixer.clipAction(clip).play()}}
  this.reset()}
 reset(){this.lane=0;this.y=this.vy=this.slideT=this.jumps=0;this.mesh.position.set(0,0,0);this.mesh.rotation.set(0,0,0)}
 move(d){this.lane=Math.max(-1,Math.min(1,this.lane+d))}
 jump(){if(this.jumps<2){this.vy=9;this.jumps++;this.slideT=0;Sound.play('jump')}}
 slide(){this.slideT=.7;if(this.y>0)this.vy=-14;Sound.play('slide')}
 update(dt,t){this.vy-=25*dt;this.y+=this.vy*dt;if(this.y<=0){this.y=this.vy=this.jumps=0}
  this.slideT-=dt;const sl=this.slideT>0,p=this.mesh.position;p.x+=(this.lane*LANE-p.x)*Math.min(1,dt*14);p.y=this.y;
  if(this.mixer)this.mixer.update(dt);if(this.hero)this.hero.scale.y=sl?.5:1;
  this.body.scale.y=sl?.45:1;this.body.rotation.x=sl?.35:-.1;this.body.rotation.z=(p.x-this.lane*LANE)*.08;
  const w=this.y>0?.9:Math.sin(t*13)*.9;this.legs.forEach((l,i)=>l.rotation.x=i?-w:w);this.arms.forEach((l,i)=>l.rotation.x=i?w:-w)}
}
