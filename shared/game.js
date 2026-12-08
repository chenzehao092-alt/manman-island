/* Local-only navigation and favourites. No network services or analytics. */
(() => {
 'use strict';
 const id=document.body.dataset.game, catalogue=window.CritterGames||[], item=catalogue.find(g=>g.id===id);
 if(!item)return;
 function read(key){try{const v=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(v)?v:[];}catch(_){return[];}}
 function save(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true;}catch(_){return false;}}
 save('little-paws.recent',[id,...read('little-paws.recent').filter(v=>v!==id)].slice(0,6));
 const footer=document.createElement('footer');footer.className='island-footer';
 const home=document.createElement('a');home.href='../../';home.textContent='← 回慢慢岛';
 const favorite=document.createElement('button');favorite.type='button';
 function render(){const active=read('little-paws.favorites').includes(id);favorite.textContent=active?'♥ 已收藏':'♡ 收藏这个游戏';favorite.setAttribute('aria-pressed',String(active));}
 favorite.addEventListener('click',()=>{const values=read('little-paws.favorites'),exists=values.includes(id);const ok=save('little-paws.favorites',exists?values.filter(v=>v!==id):[...values,id]);render();if(!ok){favorite.textContent='浏览器暂时无法保存';}});render();
 const next=document.createElement('a');const nextItem=catalogue[(catalogue.indexOf(item)+1)%catalogue.length];next.href='../'+nextItem.id+'/';next.className='island-next';next.textContent='下一站 · '+nextItem.title+' →';
 footer.append(home,favorite,next);document.body.append(footer);
 const help=document.createElement('p');help.className='island-help';help.textContent='慢慢岛 · 不用赶时间，玩一会儿就很好。';document.body.append(help);
})();
