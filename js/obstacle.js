// h: height that must be cleared by jumping; bar: must slide under
const MODELS={};
const loadModels=()=>Promise.all(Object.entries(MODELS_B64).map(([k,v])=>new Promise((ok,no)=>new THREE.GLTFLoader().parse(Uint8Array.from(atob(v),c=>c.charCodeAt(0)).buffer,'',g=>{g.scene.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});g.scene.animations=g.animations;MODELS[k]=g.scene;ok()},no))));
// clone scaled so its largest side is `size`, centred, standing on the ground
const fit=(name,size)=>{const m=MODELS[name].clone(),b=new THREE.Box3().setFromObject(m),d=b.getSize(new THREE.Vector3()),c=b.getCenter(new THREE.Vector3()),k=size/Math.max(d.x,d.y,d.z),g=new THREE.Group();m.position.set(-c.x,-b.min.y,-c.z);g.add(m);g.scale.setScalar(k);const w=new THREE.Group();w.add(g);return w};
const prop=(name,size,h,d=1)=>({h,d,make:g=>g.add(fit(name,size))});
const TYPES={
 boulder:prop('boulder',2.2,.9,1.4),tank:prop('propane_tank',1.6,1.1),tin:prop('oil_tin',1.4,.9),trash:prop('trashbag',1.7,.9),rat:prop('street_rat',2.3,.5,1.2),
 barrier:{h:1,d:.6,make:g=>g.add(box(2.4,.5,.3,0xff6d00,0,.7),box(.6,.52,.32,0xffffff,0,.7),box(.2,.6,.3,0x444444,-1,.3),box(.2,.6,.3,0x444444,1,.3))},
 cones:{h:.9,d:.6,make:g=>[-.8,0,.8].forEach(x=>g.add(box(.5,.1,.5,0x222222,x,.05),box(.3,.8,.3,0xff5722,x,.5),box(.32,.15,.32,0xffffff,x,.55)))},
 pothole:{h:.2,d:1.6,make:g=>g.add(box(2.2,.06,1.6,0x050505,0,.04),box(1.4,.07,1,0x3e2723,0,.04))},
 bar:{h:2.6,d:.6,bar:true,make:g=>g.add(box(2.8,.9,.3,0xd4145a,0,1.95),box(.15,2.4,.15,0x999999,-1.35,1.2),box(.15,2.4,.15,0x999999,1.35,1.2))},
 car:{h:1.5,d:3,make:g=>g.add(box(2.1,.7,3,0x1e88e5,0,.65),box(1.8,.6,1.5,0xb3e5fc,0,1.25),box(2.2,.4,.6,0x111111,0,.25,1),box(2.2,.4,.6,0x111111,0,.25,-1))},
 bus:{h:4,d:6,make:g=>g.add(box(2.4,2.6,6,0xc62828,0,1.7),box(2.42,.8,5.4,0xb3e5fc,0,2.2),box(2.5,.6,4.6,0x111111,0,.3))},
 modi:{h:4,d:.6,make:g=>{const s=cutout(ASSETS.obstacle,2.5,3);s.position.y=1.5;g.add(s)}}
};
class Obstacles{
 constructor(scene){this.scene=scene;this.live=[];this.pool={}}
 spawn(type,lane,z){const m=(this.pool[type]||[]).pop()||(()=>{const g=new THREE.Group();TYPES[type].make(g);g.userData.type=type;this.scene.add(g);return g})();m.visible=true;m.position.set(lane*LANE,0,z);m.userData.near=false;this.live.push(m)}
 remove(i){const m=this.live.splice(i,1)[0];m.visible=false;(this.pool[m.userData.type]||=[]).push(m)}
 clear(){while(this.live.length)this.remove(0)}
}
