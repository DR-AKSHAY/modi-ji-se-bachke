const POWERS={shield:[0x40c4ff,12],magnet:[0xff4081,8],double:[0xffea00,10],slow:[0xb388ff,6],boost:[0x00e676,5]};
const DAMAGE={rat:20,tank:50,car:80,tin:50,boulder:15,trash:30,modi:100}; // anything else: 30
class Game{
 constructor(){const r=this.renderer=new THREE.WebGLRenderer({canvas:document.getElementById('gameCanvas'),antialias:true});
  r.setPixelRatio(Math.min(devicePixelRatio,1.5));r.shadowMap.enabled=innerWidth>700;r.shadowMap.type=THREE.PCFSoftShadowMap;r.outputEncoding=THREE.sRGBEncoding;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.1;
  this.scene=new THREE.Scene();this.camera=new THREE.PerspectiveCamera(65,1,.1,200);
  this.background=new Background(this.scene);this.player=new Player(this.scene);this.obstacles=new Obstacles(this.scene);
  const disc=new THREE.CylinderGeometry(.4,.4,.1,16).rotateX(Math.PI/2),gem=new THREE.OctahedronGeometry(.6);
  const item=(g,c)=>{const m=new THREE.Mesh(g,new THREE.MeshPhongMaterial({color:c,emissive:c,emissiveIntensity:.3}));m.visible=false;this.scene.add(m);return m};
  this.coins=Array.from({length:40},()=>item(disc,0xffc107));this.gems=Object.entries(POWERS).map(([k,v])=>Object.assign(item(gem,v[0]),{name:k}));
  this.bananas=Array.from({length:8},()=>{const b=fit('bananas',2);b.add(glow(0xffe135,.9,.45));b.children[1].position.y=.5;b.visible=false;this.scene.add(b);return b});
  this.save=Object.assign({coins:0,xp:0,level:1},store.get('save',{}));this.ui=new UI(this);this.state='menu';this.mode='endless';this.reset();this.ui.menu();this.resize()}
 resize(){this.renderer.setSize(innerWidth,innerHeight);this.camera.aspect=innerWidth/innerHeight;this.camera.fov=this.camera.aspect<1?80:65;this.camera.updateProjectionMatrix()}
 setHealth(v){this.health=Math.max(0,Math.min(100,v));const e=document.getElementById('power');e.querySelector('span').textContent=`Power ${this.health}`;const b=e.querySelector('b');b.style.width=this.health+'%';b.style.background=this.health>50?'#00e676':this.health>20?'#ffb000':'#ff1744'}
 reset(){this.setHealth(100);this.player.reset();this.obstacles.clear();[...this.coins,...this.gems,...this.bananas].forEach(m=>m.visible=false);
  this.dist=this.score=this.got=this.time=this.shake=this.combo=this.comboT=0;this.next=10;this.power={}}
 action(a){if(['endless','levels','time'].includes(a)){this.mode=a;this.reset();this.state='run';this.ui.hide();this.ui.hud.hidden=false}
  else if(a=='again')this.action(this.mode);
  else if(a=='pause'&&this.state=='run'){this.state='pause';Sound.bg.pause();this.ui.show('Paused','',[['resume','Resume'],['menu','Main menu']])}
  else if(a=='resume'){this.state='run';this.ui.hide()}
  else if(a=='menu'){this.state='menu';this.reset();this.ui.menu()}
  else if(a=='help'||a=='settings')this.ui[a]()}
 key(c){if(c=='Escape')return this.action(this.state=='pause'?'resume':'pause');
  if(c=='KeyR'&&this.state!='menu')return this.action('again');if(this.state!='run')return;const p=this.player;
  if(c=='ArrowLeft'||c=='KeyA')p.move(-1);if(c=='ArrowRight'||c=='KeyD')p.move(1);
  if(['ArrowUp','KeyW','Space'].includes(c))p.jump();if(c=='ArrowDown'||c=='KeyS')p.slide()}
 coin(lane,z){const c=this.coins.find(c=>!c.visible);if(c){c.visible=true;c.position.set(lane*LANE,1,z)}}
 spawn(z){const lanes=[-1,0,1].sort(()=>Math.random()-.5),free=lanes.pop(),names=Object.keys(TYPES);
  const count=Math.random()<Math.min(.7,.2+this.dist/1500)?2:1;
  lanes.slice(0,count).forEach(l=>this.obstacles.spawn(names[Math.random()*names.length|0],l,z));
  for(let i=0;i<5;i++)this.coin(free,z+4-i*2);
  const b=this.bananas.find(b=>!b.visible);if(b&&Math.random()<.55){b.visible=true;b.children[0].rotation.x=.6;b.position.set((Math.random()*3|0)*LANE-LANE,.4,z-7-Math.random()*4)}
  const g=this.gems[Math.random()*5|0];if(Math.random()<.15&&!g.visible){g.visible=true;g.position.set(free*LANE,1.3,z-10)}}
 end(won){this.state='over';Sound.bg.pause();if(!won){this.shake=.5;this.player.mesh.rotation.x=-1.2;setTimeout(()=>Sound.play('over'),350)}else Sound.play('power');
  const s=Math.floor(this.score);if(s>this.ui.highScore){this.ui.highScore=s;store.set('highScore',s)}
  this.save.coins+=this.got;this.save.xp+=s+(won?500:0);if(won&&this.mode=='levels')this.save.level++;store.set('save',this.save);
  this.ui.show(won?(this.mode=='time'?'Time survived':'Level complete'):'Game over',`Score ${s}. Best ${this.ui.highScore}.
Coins ${this.got}. Distance ${Math.floor(this.dist)} m.`,[['again',won&&this.mode=='levels'?'Next level':'Play again'],['menu','Main menu']])}
 update(dt){const pw=this.power,p=this.player;for(const k in pw)if((pw[k]-=dt)<=0)delete pw[k];
  this.time+=dt;const lv=this.save.level,base=Math.min(34,15+this.time*.2+(this.mode=='levels'?lv*1.5:0));
  const speed=base*(pw.boost?1.35:1)*(pw.slow?.6:1),move=speed*dt;this.dist+=move;this.score+=move;
  if((this.comboT-=dt)<0)this.combo=0;
  const step=this.time*4|0;if(step!=this.step&&p.y==0){this.step=step;Sound.play('step')}
  p.update(dt,this.time);if((this.next-=move)<=0){this.spawn(-110);this.next=Math.max(18,speed*1.1)}
  const px=p.mesh.position.x,list=this.obstacles.live;
  for(let i=list.length-1;i>=0;i--){const o=list[i],t=TYPES[o.userData.type];o.position.z+=move;const z=o.position.z,dx=Math.abs(o.position.x-px);
   if(Math.abs(z)<t.d/2+.3&&dx<1.8&&(t.bar?p.slideT<=0&&p.y<2.4:p.y<t.h)){
    const type=o.userData.type;this.shake=.3;this.obstacles.remove(i);Sound.play(type=='modi'?'hit':'thud');
    if(pw.shield){delete pw.shield;continue}
    this.setHealth(this.health-(DAMAGE[type]??30));if(this.health<=0)return this.end(false);continue}
   if(!o.userData.near&&z>t.d/2){o.userData.near=true;if(dx<3.5){this.combo++;this.comboT=4;this.score+=10*Math.min(5,this.combo)}}
   if(z>12)this.obstacles.remove(i)}
  for(const c of this.coins){if(!c.visible)continue;c.position.z+=move;c.rotation.y+=dt*5;
   if(pw.magnet&&c.position.z>-18)c.position.lerp(p.mesh.position,Math.min(1,dt*8));
   if(Math.abs(c.position.z)<1&&Math.abs(c.position.x-px)<1.2&&Math.abs(c.position.y-p.y-1)<1.3){c.visible=false;const n=pw.double?2:1;this.got+=n;this.score+=10*n;Sound.play('coin')}
   if(c.position.z>10)c.visible=false}
  for(const b of this.bananas){if(!b.visible)continue;b.position.z+=move;b.rotation.y+=dt*2.5;
   if(Math.abs(b.position.z)<1&&Math.abs(b.position.x-px)<1.3&&p.y<1.6){b.visible=false;this.setHealth(this.health+50);const n=pw.double?4:2;this.got+=n;this.score+=10*n;Sound.play('coin')}
   if(b.position.z>10)b.visible=false}
  for(const g of this.gems){if(!g.visible)continue;g.position.z+=move;g.rotation.y+=dt*3;
   if(Math.abs(g.position.z)<1.2&&Math.abs(g.position.x-px)<1.3&&p.y<2){g.visible=false;this.setHealth(this.health+20);pw[g.name]=POWERS[g.name][1];Sound.play('power')}
   if(g.position.z>10)g.visible=false}
  const goal=300+lv*200;
  this.ui.stats.textContent=`Score ${Math.floor(this.score)}\nCoins ${this.got}\n${Math.floor(this.dist)} m`+(this.mode=='levels'?` of ${goal} m`:this.mode=='time'?`\n${Math.ceil(60-this.time)} s left`:'')+(this.combo>1?`\nCombo x${Math.min(5,this.combo)}`:'')+Object.entries(pw).map(([k,v])=>`\n${k} ${Math.ceil(v)} s`).join('');
  if(this.mode=='levels'&&this.dist>=goal||this.mode=='time'&&this.time>=60)this.end(true);
  return move}
 frame(dt){const move=this.state=='run'?this.update(dt)||0:0;
  if(this.state!='pause')this.background.update(move,this.dist,this.mode=='levels'?(this.save.level%3)/2:undefined);
  this.player.shield.visible=!!this.power.shield;this.shake=Math.max(0,this.shake-dt);
  const c=this.camera,x=this.player.mesh.position.x;c.position.x+=(x*.6-c.position.x)*Math.min(1,dt*6);
  c.position.set(c.position.x+(Math.random()-.5)*this.shake,4.5+(Math.random()-.5)*this.shake,7.5);c.lookAt(c.position.x*.5,1.5,-6);
  this.renderer.render(this.scene,c)}
}
let game,last=0;const animate=(t=0)=>{const dt=Math.min(.05,(t-last)/1000);last=t;game.frame(dt);requestAnimationFrame(animate)};
document.getElementById('screen').textContent='Loading models…';
loadModels().then(()=>{game=new Game();animate()}).catch(e=>{document.getElementById('screen').textContent='Models failed to load: '+e.message});
addEventListener('resize',()=>game?.resize());
addEventListener('keydown',e=>{if(e.code.startsWith('Arrow')||e.code=='Space')e.preventDefault();if(!e.repeat)game?.key(e.code)});
addEventListener('blur',()=>game?.action('pause'));
let touch;addEventListener('pointerdown',e=>touch=[e.clientX,e.clientY]);
addEventListener('pointerup',e=>{if(!touch||e.pointerType=='mouse')return;const x=e.clientX-touch[0],y=e.clientY-touch[1];if(Math.max(Math.abs(x),Math.abs(y))>30)game?.key(Math.abs(x)>Math.abs(y)?(x>0?'ArrowRight':'ArrowLeft'):(y>0?'ArrowDown':'ArrowUp'))});
