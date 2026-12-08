/* Adapted from taniarascia/memory/js/script.original.js (MIT),
 * Copyright (c) 2018 Tania Rascia. Retains paired deck, first/second guesses,
 * selected/match classes, match/resetGuesses, and delegated two-card flow.
 * Original Mario assets removed; all SVG card art below is newly authored. */
(() => {
  'use strict';
  const art={
    apple:['苹果','<path d="M32 21C17 8 4 24 10 43C15 59 25 58 32 53C40 59 51 56 55 42C61 23 46 11 32 21Z" fill="#d17e62"/><path d="M32 22L33 9" stroke="#785c40" stroke-width="4" stroke-linecap="round"/><path d="M34 14Q35 3 47 8Q44 20 34 14" fill="#79915e"/><path d="M19 26Q14 31 17 39" stroke="#f4c1a5" stroke-width="3" fill="none" stroke-linecap="round"/>'],
    pear:['梨子','<path d="M25 14Q32 8 38 16L40 29Q57 42 48 55Q33 66 17 54Q8 43 23 29Z" fill="#bac56d"/><path d="M32 14Q29 7 35 4" fill="none" stroke="#785c40" stroke-width="4" stroke-linecap="round"/><path d="M34 12Q43 2 49 11Q45 20 34 12" fill="#79915e"/>'],
    orange:['橙子','<circle cx="32" cy="35" r="24" fill="#e8aa54"/><path d="M30 15Q27 5 39 5Q47 12 30 15" fill="#78945f"/><path d="M16 29Q12 39 18 46" fill="none" stroke="#f8d88f" stroke-width="3" stroke-linecap="round"/>'],
    berry:['草莓','<path d="M9 24Q10 12 32 16Q54 12 55 24Q52 44 32 59Q13 45 9 24" fill="#d88385"/><path d="M13 18L26 18L24 7L33 16L43 6L40 19L53 18L42 28L32 22L23 28Z" fill="#819c66"/><g fill="#f9e5ba"><ellipse cx="22" cy="33" rx="2" ry="3"/><ellipse cx="41" cy="33" rx="2" ry="3"/><ellipse cx="31" cy="44" rx="2" ry="3"/></g>'],
    cherry:['樱桃','<circle cx="18" cy="44" r="12" fill="#b96d72"/><circle cx="46" cy="46" r="12" fill="#cd7d7e"/><path d="M18 34Q18 18 36 8Q47 20 46 35" fill="none" stroke="#77935f" stroke-width="3"/><path d="M35 11Q44 2 56 8Q52 19 35 11" fill="#879e6e"/><circle cx="14" cy="40" r="3" fill="#eeb5ac"/>'],
    melon:['西瓜','<path d="M6 21L58 21A26 32 0 0 1 6 21" fill="#8cab73"/><path d="M11 23L53 23A21 26 0 0 1 11 23" fill="#eee9c5"/><path d="M15 25L49 25A17 21 0 0 1 15 25" fill="#df927e"/><g fill="#6d5948"><ellipse cx="24" cy="33" rx="1.5" ry="2.5"/><ellipse cx="39" cy="33" rx="1.5" ry="2.5"/><ellipse cx="32" cy="42" rx="1.5" ry="2.5"/></g>'],
    lemon:['柠檬','<path d="M7 34Q9 17 24 12L29 6L35 12Q54 17 57 34L51 39Q48 55 31 56L25 61L21 54Q6 47 7 34" fill="#e7cc70"/><path d="M18 25Q13 36 20 43" fill="none" stroke="#fbefb7" stroke-width="3" stroke-linecap="round"/>'],
    grape:['葡萄','<path d="M33 19L35 6" stroke="#7d935d" stroke-width="4"/><path d="M35 11Q46 1 53 12Q43 20 35 11" fill="#879d6d"/><g fill="#a493be"><circle cx="23" cy="25" r="10"/><circle cx="43" cy="25" r="10"/><circle cx="17" cy="41" r="10"/><circle cx="36" cy="41" r="10"/><circle cx="27" cy="55" r="9"/></g>']
  };
  const shapes=[['circle','圆形','<circle cx="32" cy="32" r="23" fill="#c58272"/>'],['triangle','三角形','<path d="M32 7L59 55H5Z" fill="#dfa95e"/>'],['square','正方形','<rect x="10" y="10" width="44" height="44" rx="7" fill="#8aa77a"/>'],['star','五角星','<path d="M32 5L40 23L60 26L45 40L49 60L32 50L15 60L19 40L4 26L24 23Z" fill="#c7b269"/>'],['heart','爱心','<path d="M32 19C16-2-6 20 9 36L32 58L55 36C70 20 48-2 32 19" fill="#c78c9c"/>'],['diamond','菱形','<path d="M32 4L58 32L32 60L6 32Z" fill="#8eacce"/>'],['moon','月亮','<path d="M46 9A26 26 0 1 0 54 50A25 25 0 0 1 46 9" fill="#b9a3cc"/>'],['flower','小花','<g fill="#d2a88b"><ellipse cx="32" cy="18" rx="9" ry="15"/><ellipse cx="32" cy="46" rx="9" ry="15"/><ellipse cx="18" cy="32" rx="15" ry="9"/><ellipse cx="46" cy="32" rx="15" ry="9"/></g><circle cx="32" cy="32" r="10" fill="#f5dc9a"/>']];
  const game=document.getElementById('game');
  const grid=document.createElement('section');grid.className='grid';game.appendChild(grid);
  const status=document.getElementById('status');
  let cardsArray=[],gameGrid=[],firstGuess='',secondGuess='',count=0,previousTarget=null;
  let delay=850,pending=null,moves=0,matched=0;
  const shuffle=array=>{for(let i=array.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[array[i],array[j]]=[array[j],array[i]];}return array;};
  const update=()=>{document.getElementById('moves').textContent=moves;document.getElementById('matched').textContent=matched+' / '+cardsArray.length;};
  const match=()=>{
    const selected=grid.querySelectorAll('.selected');
    selected.forEach(card=>{card.classList.add('match');card.disabled=true;card.setAttribute('aria-label',card.dataset.label+'，已配对');});
    matched++;update();
    if(matched===cardsArray.length){status.textContent='找齐啦！用了 '+moves+' 回合，小仓鼠的仓库整整齐齐。';window.dispatchEvent(new CustomEvent('animal-arcade:complete',{detail:{game:'hamster-memory',moves}}));}
    else status.textContent='找到一对'+selected[0].dataset.label+'，继续收集吧。';
  };
  const resetGuesses=()=>{
    firstGuess='';secondGuess='';count=0;previousTarget=null;
    grid.querySelectorAll('.selected').forEach(card=>{card.classList.remove('selected');if(!card.classList.contains('match'))card.setAttribute('aria-label','第 '+card.dataset.position+' 张，盖住的卡片');});
  };
  function start(){
    clearTimeout(pending);pending=null;moves=0;matched=0;resetGuesses();
    const total=Number(document.getElementById('pairs').value);
    cardsArray=(document.getElementById('theme').value==='fruit'?Object.entries(art).map(([name,[label,svg]])=>({name,label,svg})):shapes.map(([name,label,svg])=>({name,label,svg}))).slice(0,total);
    gameGrid=shuffle(cardsArray.concat(cardsArray));grid.replaceChildren();
    gameGrid.forEach((item,i)=>{
      const {name,label,svg}=item;
      const card=document.createElement('button');card.type='button';card.className='card';card.dataset.name=name;card.dataset.label=label;card.dataset.position=i+1;
      card.setAttribute('aria-label','第 '+(i+1)+' 张，盖住的卡片');
      const inner=document.createElement('span');inner.className='card-inner';inner.setAttribute('aria-hidden','true');
      const front=document.createElement('span');front.className='face front';const img=document.createElement('img');img.src='../../assets/animals/hamster.svg';img.alt='';front.appendChild(img);
      const back=document.createElement('span');back.className='face back';back.innerHTML='<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">'+svg+'</svg><small>'+label+'</small>';
      inner.append(front,back);card.appendChild(inner);grid.appendChild(card);
    });
    update();status.textContent='翻开两张一样的卡片，把点心收回小仓库。';
  }
  grid.addEventListener('click',event=>{
    const clicked=event.target.closest('.card');
    if(!clicked||clicked===previousTarget||clicked.classList.contains('selected')||clicked.classList.contains('match')||count>=2)return;
    count++;clicked.classList.add('selected');clicked.setAttribute('aria-label',clicked.dataset.label+'，已翻开');
    if(count===1)firstGuess=clicked.dataset.name;
    else secondGuess=clicked.dataset.name;
    if(firstGuess&&secondGuess){
      moves++;update();const same=firstGuess===secondGuess;
      status.textContent=same?'是同一款！小仓鼠正在收好。':'记住位置，它们一会儿会盖回去。';
      pending=setTimeout(()=>{if(same)match();resetGuesses();pending=null;},delay);
    }
    previousTarget=clicked;
  });
  document.getElementById('restart').addEventListener('click',start);
  document.getElementById('pairs').addEventListener('change',start);
  document.getElementById('theme').addEventListener('change',start);
  start();
})();
