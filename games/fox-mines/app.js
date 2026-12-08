/* Local interface for the retained muan/emoji-minesweeper Game engine (MIT).
 * No timer ranking. First-click relocation preserves the exact mine count. */
'use strict';
const difficulty = document.getElementById('difficulty');
const flagButton = document.getElementById('flag-mode');
const presets = {easy:[8,8,8],normal:[10,10,15],hard:[12,12,24]};
let flagMode = false;
let game;
Game.prototype.resetMetadata = function () {
  this.result = false;
  this.started = false;
  document.querySelector('.wrapper').classList.remove('won','lost');
  this.map.style.setProperty('--cols',this.cols);
  this.updateFeedback('第一步一定安全，挑一个格子开始吧。');
};
Game.prototype.startTimer = function () {};
Game.prototype.updateFeedback = function (text) { feedback.textContent = text; };
Game.prototype.showMessage = function () {
  const won = this.result === 'won';
  document.querySelector('.wrapper').classList.add(this.result);
  this.updateFeedback(won ? '全部安全格都找到了！小狐狸可以安心散步啦。' : '碰到陷阱啦。没关系，换一条小路再出发。');
  if (won) window.dispatchEvent(new CustomEvent('animal-arcade:complete',{detail:{game:'fox-mines',moves:this.moves}}));
};
Game.prototype.recount = function () {
  for (const cell of this.map.querySelectorAll('.cell')) {
    cell.mine_count = [...this.map.querySelectorAll(cell.neighbors.join(','))].filter(n=>n.isBomb).length;
    cell.dataset.near=cell.mine_count;
  }
};
Game.prototype.ensureFirstSafe = function (target) {
  if (this.started) return;
  if (target.isBomb) {
    const safe=[...this.map.querySelectorAll('.cell')].find(cell=>!cell.isBomb && cell!==target);
    target.isBomb=false;
    safe.isBomb=true;
    this.recount();
  }
  this.started=true;
};
Game.prototype.toggleFlag = function (target) {
  if (this.result || !target.isMasked) return;
  target.isFlagged=!target.isFlagged;
  target.textContent=target.isFlagged?'⚑':'·';
  target.classList.toggle('flagged',target.isFlagged);
  target.setAttribute('aria-label',target.isFlagged?'已标记为陷阱，点击可取消':'未探索的格子');
  this.updateBombsLeft();
  this.updateFeedback(target.isFlagged?'这里先放一面小旗。':'小旗收起来了。');
};
Game.prototype.bindEvents = function () {
  const that=this;
  this.recount();
  this.map.querySelectorAll('.cell').forEach(target=>{
    const upstreamReveal=target.reveal;
    target.reveal=function(won){
      upstreamReveal.call(this,won);
      this.classList.remove('flagged');
      if(this.isBomb&&!won)this.classList.add('exploded');
      this.setAttribute('aria-label',this.isBomb?'陷阱':this.mine_count?'周围有 '+this.mine_count+' 个陷阱':'安全的空地');
    };
    target.setAttribute('aria-label','未探索的格子');
    target.addEventListener('click',()=>{
      if(that.result)return;
      if(flagMode){that.toggleFlag(target);return;}
      if(!target.isMasked||target.isFlagged)return;
      that.ensureFirstSafe(target);
      that.moveIt();target.reveal();
      if(target.mine_count===0&&!target.isBomb)that.revealNeighbors(target);
      that.updateFeedback(target.getAttribute('aria-label')+'。慢慢观察下一步。');
      that.game();
    });
    target.addEventListener('contextmenu',event=>{event.preventDefault();that.toggleFlag(target);});
  });
};
function start(){
  flagMode=false;flagButton.setAttribute('aria-pressed','false');flagButton.textContent='插旗模式：关';
  const [cols,rows,mines]=presets[difficulty.value]||presets.easy;
  game=new Game(cols,rows,mines,['·','✹','⚑','·'],false);
}
flagButton.addEventListener('click',()=>{flagMode=!flagMode;flagButton.setAttribute('aria-pressed',String(flagMode));flagButton.textContent='插旗模式：'+(flagMode?'开':'关');});
document.getElementById('restart').addEventListener('click',start);
difficulty.addEventListener('change',start);
start();
