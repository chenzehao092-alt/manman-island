/* 9x9 match and area-scoring adapter for the MIT-licensed WGo.Game rules engine. */
(function(root){'use strict';
class GoMatch {
  constructor(){this.game=new root.WGo.Game(9,'KO',false,false);this.passes=0;this.phase='play';this.dead=new Set();this.agreed=new Set();this.last=null;this.komi=6.5;}
  play(r,c){if(this.phase!=='play')return 5;const result=this.game.play(c,r);if(typeof result==='number')return result;this.passes=0;this.last=[r,c];return result;}
  pass(){if(this.phase!=='play')return false;this.game.pass();this.passes++;this.last=null;if(this.passes===2){this.phase='score';this.dead.clear();this.agreed.clear();}return true;}
  board(){return Array.from({length:9},(_,r)=>Array.from({length:9},(_,c)=>this.game.getStone(c,r)));}
  toggleDead(r,c){if(this.phase!=='score')return;const board=this.board(),color=board[r][c];if(!color)return;const todo=[[r,c]],group=new Set();while(todo.length){const [a,b]=todo.pop(),key=a*9+b;if(group.has(key)||a<0||b<0||a>=9||b>=9||board[a][b]!==color)continue;group.add(key);todo.push([a-1,b],[a+1,b],[a,b-1],[a,b+1]);}const remove=this.dead.has(r*9+c);for(const key of group){if(remove)this.dead.delete(key);else this.dead.add(key);}this.agreed.clear();}
  score(){const board=this.board(),territory=Array.from({length:9},()=>Array(9).fill(0));for(const key of this.dead)board[Math.floor(key/9)][key%9]=0;const seen=new Set();let black=0,white=0,neutral=0;for(let r=0;r<9;r++)for(let c=0;c<9;c++){if(board[r][c]){if(board[r][c]===1)black++;else white++;continue;}if(seen.has(r*9+c))continue;const area=[],edges=new Set(),todo=[[r,c]];while(todo.length){const [a,b]=todo.pop();if(a<0||b<0||a>=9||b>=9)continue;if(board[a][b]){edges.add(board[a][b]);continue;}const key=a*9+b;if(seen.has(key))continue;seen.add(key);area.push([a,b]);todo.push([a-1,b],[a+1,b],[a,b-1],[a,b+1]);}if(edges.size===1){const owner=[...edges][0];if(owner===1)black+=area.length;else white+=area.length;for(const [a,b] of area)territory[a][b]=owner;}else neutral+=area.length;}return {black,white:white+this.komi,whiteRaw:white,neutral,territory,winner:black>white+this.komi?1:-1};}
  agree(color){if(this.phase!=='score')return;this.agreed.add(color);if(this.agreed.size===2)this.phase='done';}
  resume(){if(this.phase!=='score')return;this.phase='play';this.passes=0;this.dead.clear();this.agreed.clear();}
}
root.GoMatch=GoMatch;if(typeof module==='object'&&module.exports)module.exports=GoMatch;
})(globalThis);
