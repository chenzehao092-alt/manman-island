/**
 * Derived from arnisritins/15-Puzzle/15-puzzle.js.
 * Copyright (c) 2015 Arnis Ritins. MIT license.
 * Retains solve, shiftCell (id/style exchange), getCell/getEmptyCell,
 * getAdjacentCells/getEmptyAdjacentCell, checkOrder, and legal-move scramble.
 * Adds responsive sizes, step counting, touch, and inline completion.
 */
(function(){
  'use strict';
  var state=1,size=3,moves=0,won=false;
  var puzzle=document.getElementById('puzzle');
  var status=document.getElementById('status');
  var pointer=null,suppressClickUntil=0;
  puzzle.addEventListener('click',function(e){
    if(Date.now()<suppressClickUntil)return;
    var cell=e.target.closest('.number');
    if(state===1&&!won&&cell)shiftCell(cell,true);
  });
  document.getElementById('scramble').addEventListener('click',scramble);
  document.getElementById('size').addEventListener('change',function(){size=Number(this.value);scramble();});
  function solve(){
    puzzle.innerHTML='';puzzle.classList.remove('is-won');puzzle.style.setProperty('--size',size);
    var n=1;
    for(var i=0;i<size;i++){
      for(var j=0;j<size;j++){
        var cell=document.createElement('button');cell.type='button';cell.id='cell-'+i+'-'+j;
        cell.style.left=(j*100/size)+'%';cell.style.top=(i*100/size)+'%';
        var inner=document.createElement('span');inner.className='tile-inner';
        if(n<size*size){
          cell.className='tile number '+((i+j)%2?'dark':'light');
          cell.dataset.value=n;inner.textContent=n;cell.setAttribute('aria-label','移动数字 '+n);n++;
        }else{
          cell.className='tile empty';cell.dataset.value='0';cell.disabled=true;
          cell.setAttribute('aria-label','空格');
          var image=document.createElement('img');image.src='../../assets/animals/otter.svg';image.alt='';inner.appendChild(image);
        }
        cell.appendChild(inner);puzzle.appendChild(cell);
      }
    }
    var goal=document.getElementById('goal-grid');goal.style.setProperty('--size',size);goal.replaceChildren();
    for(var k=1;k<=size*size;k++){var item=document.createElement('span');item.textContent=k===size*size?'空':k;goal.appendChild(item);}
  }
  function shiftCell(cell,countMove){
    if(!cell||!cell.classList.contains('number'))return false;
    var emptyCell=getEmptyAdjacentCell(cell);
    if(!emptyCell){if(countMove)status.textContent='这块石板离空格有点远，只能移动紧邻空格的数字。';return false;}
    var tmp={style:cell.style.cssText,id:cell.id};
    cell.style.cssText=emptyCell.style.cssText;cell.id=emptyCell.id;
    emptyCell.style.cssText=tmp.style;emptyCell.id=tmp.id;
    if(countMove){moves++;document.getElementById('moves').textContent=moves;status.textContent='很好，再观察一下空格周围。';checkOrder();updateMovable();}
    return true;
  }
  function getCell(row,col){return document.getElementById('cell-'+row+'-'+col);}
  function getEmptyCell(){return puzzle.querySelector('.empty');}
  function getEmptyAdjacentCell(cell){
    var adjacent=getAdjacentCells(cell);
    for(var i=0;i<adjacent.length;i++)if(adjacent[i].classList.contains('empty'))return adjacent[i];
    return false;
  }
  function getAdjacentCells(cell){
    var id=cell.id.split('-'),row=parseInt(id[1],10),col=parseInt(id[2],10),adjacent=[];
    if(row<size-1)adjacent.push(getCell(row+1,col));
    if(row>0)adjacent.push(getCell(row-1,col));
    if(col<size-1)adjacent.push(getCell(row,col+1));
    if(col>0)adjacent.push(getCell(row,col-1));
    return adjacent;
  }
  function isOrdered(){
    if(!getCell(size-1,size-1).classList.contains('empty'))return false;
    var n=1;
    for(var i=0;i<size;i++)for(var j=0;j<size;j++){if(n<size*size&&getCell(i,j).dataset.value!==String(n))return false;n++;}
    return true;
  }
  function checkOrder(){
    if(!isOrdered())return;
    won=true;puzzle.classList.add('is-won');status.textContent='排好啦！用了 '+moves+' 步，海獭有地方漂着晒太阳了。';
    window.dispatchEvent(new CustomEvent('animal-arcade:complete',{detail:{game:'otter-slide',moves,size}}));
  }
  function updateMovable(){
    puzzle.querySelectorAll('.number').forEach(function(cell){cell.classList.remove('movable');});
    if(!won)getAdjacentCells(getEmptyCell()).forEach(function(cell){cell.classList.add('movable');});
  }
  function scramble(){
    if(state===0)return;
    solve();state=0;won=false;moves=0;document.getElementById('moves').textContent='0';
    var previousCell;
    for(var i=0;i<(size===3?50:150);i++){
      var adjacent=getAdjacentCells(getEmptyCell());
      if(previousCell){for(var j=adjacent.length-1;j>=0;j--)if(adjacent[j].dataset.value===previousCell.dataset.value)adjacent.splice(j,1);}
      previousCell=adjacent[rand(0,adjacent.length-1)];shiftCell(previousCell,false);
    }
    if(isOrdered())shiftCell(getAdjacentCells(getEmptyCell())[0],false);
    state=1;updateMovable();status.textContent='点击空格旁的数字，一块一块挪回原位。';
  }
  function rand(from,to){return Math.floor(Math.random()*(to-from+1))+from;}
  function moveBlank(dx,dy){
    if(state!==1||won)return;
    var id=getEmptyCell().id.split('-'),row=Number(id[1])+dy,col=Number(id[2])+dx;
    if(row>=0&&row<size&&col>=0&&col<size)shiftCell(getCell(row,col),true);
  }
  document.addEventListener('keydown',function(event){
    if(event.altKey||event.ctrlKey||event.metaKey||(event.target.closest&&event.target.closest('input,select,textarea,[contenteditable=true]')))return;
    var delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[event.key];
    if(delta){event.preventDefault();moveBlank(delta[0],delta[1]);}
  });
  puzzle.addEventListener('pointerdown',function(event){if(event.isPrimary!==false&&event.button===0)pointer={id:event.pointerId,x:event.clientX,y:event.clientY};});
  puzzle.addEventListener('pointerup',function(event){
    if(!pointer||pointer.id!==event.pointerId)return;
    var dx=event.clientX-pointer.x,dy=event.clientY-pointer.y;pointer=null;
    if(Math.max(Math.abs(dx),Math.abs(dy))<24)return;
    suppressClickUntil=Date.now()+300;
    if(Math.abs(dx)>Math.abs(dy))moveBlank(dx>0?1:-1,0);else moveBlank(0,dy>0?1:-1);
  });
  puzzle.addEventListener('pointercancel',function(){pointer=null;});
  scramble();
})();
