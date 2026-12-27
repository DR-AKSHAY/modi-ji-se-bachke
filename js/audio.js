const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const Sound={music:store.get('music',.5),sfx:store.get('sfx',.7),ac:null,
 files:{jump:'jump.wav',hit:'hit.wav'},bg:new Audio('assests/bg-music.mp3'),
 start(){this.ac=this.ac||new (window.AudioContext||window.webkitAudioContext)();this.ac.resume();this.bg.loop=true;this.bg.volume=this.music;this.bg.play().catch(()=>{})},
 tone(f,t=.1,type='square',end=f){if(!this.ac||!this.sfx)return;const o=this.ac.createOscillator(),g=this.ac.createGain(),n=this.ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(end,n+t);g.gain.setValueAtTime(this.sfx*.2,n);g.gain.exponentialRampToValueAtTime(.001,n+t);o.connect(g).connect(this.ac.destination);o.start(n);o.stop(n+t)},
 play(k){const s={jump:[300,.15,'square',600],slide:[200,.2,'sawtooth',80],coin:[900,.08,'square',1400],power:[400,.35,'triangle',1200],hit:[160,.4,'sawtooth',40],thud:[110,.25,'sine',40],click:[600,.05],step:[90,.04,'triangle',60],over:[300,.8,'triangle',70]}[k];
  if(!this.files[k])return this.tone(...s);const a=new Audio('assests/'+this.files[k]);a.volume=this.sfx;a.play().catch(()=>this.tone(...s))}};
