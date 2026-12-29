(()=>{const $=id=>document.getElementById(id),stage=$('stage'),status=$('status'),open=$('open'),skip=$('skip'),again=$('again'),greet=$('greet'),petals=$('petals'),bgm=$('bgm'),silent=$('openSilent'),sound=$('sound'),soundStatus=$('soundStatus');const all=['seiza','mid','bow'];let timers=[],running=false,playAttempt=0;bgm.volume=.78;const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function later(ms,fn){timers.push(setTimeout(fn,ms))}
function clear(){timers.forEach(clearTimeout);timers=[];petals.replaceChildren()}
function pose(id){all.forEach(n=>$(n).classList.toggle('active',n===id))}
function setStatus(t){status.textContent=t}
function confetti(){if(reduced())return;const tones=['linear-gradient(130deg,#fffde6 6%,#ffd464 34%,#f1ad22 60%,#fff6b7 85%)','linear-gradient(125deg,#fff 8%,#ffd4ea 38%,#f66cae 88%)','linear-gradient(120deg,#fff 10%,#f8f9ff 43%,#a6c9f7 80%,#fff 95%)','linear-gradient(135deg,#fff7ef 5%,#ff988b 40%,#f43f65 82%)'];for(let i=0;i<30;i++){const p=document.createElement('i');p.className='petal'+(i%7===0?' glint':'');p.style.setProperty('--x',((i*41.71)%100)+'%');p.style.setProperty('--tone',tones[i%4]);p.style.setProperty('--w',(1.82+(i%5)*.18)+'%');p.style.setProperty('--h',(1.45+(i%4)*.17)+'%');p.style.setProperty('--dur',(2.7+i%7*.16)+'s');p.style.setProperty('--delay',(i%9*.11)+'s');p.style.setProperty('--drift',(i%2?-44:38)+'px');petals.appendChild(p)}later(4300,()=>petals.replaceChildren())}
function finish(){clear();running=false;stage.className='stage opened scenery decor-in decor-complete cloud-show sunrise final';pose('seiza');greet.classList.add('show');greet.setAttribute('aria-hidden','false');skip.hidden=true;again.hidden=false;setStatus('皆さまにとって、笑顔あふれる一年になりますように。');confetti()}
function syncSound(){sound.textContent=bgm.paused||bgm.ended?'音楽を再生':'音楽を止める'}
function stopSound(rewind=false){playAttempt++;bgm.pause();if(rewind)try{bgm.currentTime=0}catch{}syncSound()}
function playSound(){const attempt=++playAttempt;if(bgm.ended)bgm.currentTime=0;const promise=bgm.play();syncSound();if(promise&&promise.catch)promise.catch(()=>{if(attempt===playAttempt){syncSound();soundStatus.textContent='音楽を再生できませんでした。音楽を再生ボタンで再試行できます。'}})}
function start(withSound){if(running||stage.classList.contains('opened'))return;clear();running=true;stage.classList.add('opened');skip.hidden=false;silent.hidden=true;sound.hidden=false;setStatus('');soundStatus.textContent='';if(withSound)playSound();else stopSound(true);if(reduced()){finish();return}
 later(2250,()=>stage.classList.add('scenery'));
 later(2650,()=>stage.classList.add('decor-in'));
 later(3750,()=>stage.classList.add('decor-complete'));
 later(3450,()=>stage.classList.add('cloud-show'));
 later(3950,()=>stage.classList.add('sunrise'));
 later(6250,()=>pose('mid'));
 later(6550,()=>pose('bow'));
 later(7550,()=>pose('mid'));
 later(7850,()=>pose('seiza'));
 later(8400,finish);
}
function reset(){stopSound(true);sound.hidden=true;silent.hidden=false;soundStatus.textContent='';clear();running=false;stage.className='stage resetting';pose('seiza');greet.classList.remove('show');greet.setAttribute('aria-hidden','true');skip.hidden=true;again.hidden=true;setStatus('襖を開いて、新年のご挨拶。');open.focus({preventScroll:true});requestAnimationFrame(()=>requestAnimationFrame(()=>stage.classList.remove('resetting')))}
open.addEventListener('click',()=>start(true));silent.addEventListener('click',()=>start(false));skip.addEventListener('click',finish);again.addEventListener('click',reset);sound.addEventListener('click',()=>{if(bgm.paused||bgm.ended)playSound();else stopSound(false)});['play','pause','ended','error'].forEach(e=>bgm.addEventListener(e,syncSound));window.addEventListener('pagehide',()=>stopSound(true));syncSound();
})();
