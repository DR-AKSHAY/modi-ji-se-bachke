class UI{
 constructor(game){this.game=game;this.el=document.getElementById('screen');this.hud=document.getElementById('hud');this.stats=document.getElementById('stats');
  this.highScore=+store.get('highScore',0);
  document.addEventListener('click',e=>{const a=e.target.dataset.a;if(a){Sound.start();Sound.play('click');game.action(a)}});
  this.el.addEventListener('input',e=>{const k=e.target.name;Sound[k]=+e.target.value;store.set(k,Sound[k]);Sound.bg.volume=Sound.music})}
 show(title,text,buttons,extra=''){this.el.innerHTML=`<h1>${title}</h1><p>${text}</p>${extra}`+buttons.map(([a,l])=>`<button data-a="${a}">${l}</button>`).join('')}
 hide(){this.el.innerHTML=''}
 menu(){this.hud.hidden=true;const g=this.game;this.show('Modi Ji Se Bach Ke',`A fictional political-satire runner
Best ${this.highScore}. Coins ${g.save.coins}. Player level ${1+Math.floor(g.save.xp/1000)}.`,[['endless','Play endless'],['levels',`Play level ${g.save.level}`],['time','60-second challenge'],['help','How to play'],['settings','Settings']])}
 help(){this.show('How to play',`Arrows or WASD to change lane, jump and slide. Space also jumps, twice for a double jump. On phones, swipe.
Jump barriers, cones, potholes, boulders, tanks, tins, trash bags and rats. Slide under pink boards. Dodge cars, buses and Modi ji.
Glowing gems: blue shield, pink magnet, yellow double coins, purple slow motion, green speed boost.
You start with 100 power and lose some on each crash. Bananas restore 50 and count as two coins. Gems restore 20.
Esc pauses. R restarts.`,[['menu','Back']])}
 settings(){this.show('Settings','',[['menu','Back']],['music','sfx'].map(k=>`<label>${k=='sfx'?'Effects':'Music'}<input type="range" name="${k}" min="0" max="1" step=".1" value="${Sound[k]}"></label>`).join(''))}
}
