'use strict';
const get = id => document.getElementById(id);
const track=get('wedding-music'), musicToggle=get('music-toggle');
let corkPointer=null;
function updateMusic(){
 const playing=!track.paused && !track.ended;
 const action=playing?'Mute background music':'Play background music';
 musicToggle.setAttribute('aria-label',action);
 musicToggle.title=action;
 musicToggle.classList.toggle('is-playing',playing);
}
function startMusic(){ if(!track.paused)return;track.play().catch(updateMusic); }
track.volume=.54;
musicToggle.hidden=false;
for(const type of ['play','pause','ended','error'])track.addEventListener(type,updateMusic);
musicToggle.addEventListener('click',()=>{if(track.paused)startMusic();else track.pause();});
window.addEventListener('pointerup',e=>{if(corkPointer===e.pointerId){corkPointer=null;startMusic();}},true);
window.addEventListener('pointercancel',e=>{if(corkPointer===e.pointerId)corkPointer=null;},true);
const intro=get('prelude'), site=get('site'), cork=get('cork'), reduce=matchMedia('(prefers-reduced-motion: reduce)');
let start=null, holding=false, popped=false, raf=0, holdTimer=0, doneTimer=0;
site.hidden=true;
document.body.classList.add('enhanced');
for(let i=0;i<24;i++){
 const a=document.createElement('i'), size=5+(i*19)%43; a.className='light';
 a.style.cssText='top:'+((i*21+17)%96)+'%;left:'+((i*47+6)%99)+'%;width:'+size+'px;height:'+size+'px;animation-delay:-'+(i%8)+'s;opacity:'+(0.14+(i%5)*.11);
 get('lights').append(a);
}
function release(){ holding=false;start=null;cancelAnimationFrame(raf);clearTimeout(holdTimer);cork.style.setProperty('--fill','0%'); }
function openInvite(animate){
 if(popped)return;
 popped=true;release();
 if(animate&&!reduce.matches){
  const r=cork.getBoundingClientRect();
  for(let i=0;i<38;i++){
   const p=document.createElement('i'), angle=i*2.39996, v=70+(i*31)%270;
   p.style.cssText='--x:'+(r.left+r.width/2)+'px;--y:'+(r.top+r.height/2)+'px;--dx:'+(Math.cos(angle)*v+60)+'px;--dy:'+(Math.sin(angle)*v-115)+'px;--size:'+(3+i%6)+'px;--color:'+['#e7bb62','#fff3cd','#b9c893','#f5e3b6'][i%4];
   get('burst').append(p);
  }
  intro.classList.add('popping');
  doneTimer=setTimeout(showInvite,1200);
 }else showInvite();
}
function showInvite(){
 site.hidden=false;intro.hidden=true;site.classList.add('warming');window.scrollTo(0,0);get('hero-title').focus({preventScroll:true});
}
function progress(v){
 if(!holding)return;
 if(start===null)start=v;
 const fraction=Math.min((v-start)/750,1);
 cork.style.setProperty('--fill',(fraction*100)+'%');
 if(fraction===1)openInvite(true);else raf=requestAnimationFrame(progress);
}
cork.addEventListener('pointerdown',e=>{if(popped||e.button!==0)return;corkPointer=e.pointerId;e.preventDefault();if(reduce.matches){openInvite(false);return;}release();holding=true;cork.setPointerCapture(e.pointerId);raf=requestAnimationFrame(progress);holdTimer=setTimeout(()=>{if(holding)openInvite(true);},750);});
for(const name of ['pointerup','pointercancel','lostpointercapture']) cork.addEventListener(name,release);
cork.addEventListener('click',e=>{startMusic();openInvite(true);});
get('skip').addEventListener('click',()=>openInvite(false));
get('replay').addEventListener('click',()=>{
 clearTimeout(doneTimer);track.pause();track.currentTime=0;corkPointer=null;popped=false;site.hidden=true;intro.hidden=false;intro.classList.remove('popping');site.classList.remove('warming');get('burst').replaceChildren();release();window.scrollTo(0,0);cork.focus({preventScroll:true});
});
const menu=get('menu'), nav=get('navlinks'), mobile=matchMedia('(max-width:680px)');
function navMode(){nav.hidden=mobile.matches;menu.setAttribute('aria-expanded',String(!mobile.matches));}
navMode();mobile.addEventListener('change',navMode);
menu.addEventListener('click',()=>{nav.hidden=!nav.hidden;menu.setAttribute('aria-expanded',String(!nav.hidden));});
nav.addEventListener('click',e=>{if(mobile.matches&&e.target.closest('a')){nav.hidden=true;menu.setAttribute('aria-expanded','false');}});
if('IntersectionObserver' in window&&!reduce.matches){
 site.classList.add('has-reveals');
 const observer=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target);}},{threshold:.12});
 for(const el of document.querySelectorAll('.reveal'))observer.observe(el);
}
const weddingDate=Date.parse('2027-01-14T10:30:00+05:30');
function clock(){ const t=Math.max(0,Math.floor((weddingDate-Date.now())/1000)); const v={days:Math.floor(t/86400),hours:Math.floor(t/3600)%24,minutes:Math.floor(t/60)%60,seconds:t%60};for(const key of Object.keys(v))get(key).textContent=String(v[key]).padStart(2,'0');}
clock();setInterval(clock,1000);
const frameControls=[...document.querySelectorAll('[data-frame]')];
for(const button of frameControls)button.addEventListener('click',()=>{
 get('frame-stage').dataset.active=button.dataset.frame;
 for(const control of frameControls)control.setAttribute('aria-pressed',String(control===button));
});
const keepsake=get('keepsake-book'), theatre=get('book-theatre'), reopen=get('reopen-book');
function playBook(again=false){
 if(reduce.matches)return;
 if(again){keepsake.classList.remove('turn-book');theatre.classList.remove('flight-active');void keepsake.offsetWidth;}
 keepsake.classList.add('turn-book');theatre.classList.add('flight-active');
}
if('IntersectionObserver' in window&&!reduce.matches){
 reopen.hidden=false;
 const bookObserver=new IntersectionObserver(entries=>{
  for(const e of entries)if(e.isIntersecting){playBook();bookObserver.unobserve(e.target);}
 },{threshold:.24});
 bookObserver.observe(keepsake);
 reopen.addEventListener('click',()=>{
  const top=keepsake.getBoundingClientRect().top;
  if(top < -90 || top > innerHeight*.6) keepsake.scrollIntoView({behavior:'smooth',block:'start'});
  playBook(true);
 });
}
