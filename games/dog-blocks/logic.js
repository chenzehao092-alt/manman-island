/* Adapted from jakesgordon/javascript-tetris, MIT, Jake Gordon and contributors.
 * Source: index.html / eachblock, occupied, dropPiece, removeLines. See ../../licenses/dog-blocks.txt.
 * This edition adds a seven-piece bag, wall kicks, ghost landing and a 12-row goal. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.DogBlocks=factory()})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const SHAPES=[
  {bits:[0x0F00,0x2222,0x00F0,0x4444],color:'#8aadb0'},
  {bits:[0x44C0,0x8E00,0x6440,0x0E20],color:'#8e9cbb'},
  {bits:[0x4460,0x0E80,0xC440,0x2E00],color:'#d9ad7d'},
  {bits:[0xCC00,0xCC00,0xCC00,0xCC00],color:'#d2c17b'},
  {bits:[0x06C0,0x8C40,0x6C00,0x4620],color:'#94ab7c'},
  {bits:[0x0E40,0x4C40,0x4E00,0x4640],color:'#b49db6'},
  {bits:[0x0C60,0x4C80,0xC600,0x2640],color:'#ce9a8a'}
 ];
 function eachBlock(piece,fn){let bit=0x8000;for(let row=0;row<4;row++)for(let col=0;col<4;col++,bit>>=1)if(SHAPES[piece.type].bits[piece.dir]&bit)fn(piece.x+col,piece.y+row)}
 class Game{
  constructor(random=Math.random){this.random=random;this.width=10;this.height=18;this.goal=12;this.reset()}
  reset(){this.board=Array.from({length:this.height},()=>Array(this.width).fill(-1));this.score=0;this.rows=0;this.bag=[];this.next=this.take();this.state='ready';this.spawn();return this}
  take(){if(!this.bag.length){this.bag=SHAPES.map((_,i)=>i);for(let i=6;i>0;i--){const j=Math.floor(this.random()*(i+1));[this.bag[i],this.bag[j]]=[this.bag[j],this.bag[i]]}}return this.bag.pop()}
  spawn(){this.current={type:this.next,dir:0,x:3,y:0};this.next=this.take();if(this.occupied(this.current))this.state='lost'}
  occupied(piece){let result=false;eachBlock(piece,(x,y)=>{if(x<0||x>=this.width||y<0||y>=this.height||this.board[y][x]!==-1)result=true});return result}
  start(){if(this.state==='ready')this.state='playing'}
  move(dx,dy=0){if(this.state!=='playing')return false;const p={...this.current,x:this.current.x+dx,y:this.current.y+dy};if(this.occupied(p))return false;this.current=p;return true}
  rotate(){if(this.state!=='playing')return false;for(const kick of [0,-1,1,-2,2]){const p={...this.current,dir:(this.current.dir+1)%4,x:this.current.x+kick};if(!this.occupied(p)){this.current=p;return true}}return false}
  clearRows(){let n=0;for(let y=this.height-1;y>=0;y--){if(this.board[y].every(v=>v!==-1)){this.board.splice(y,1);this.board.unshift(Array(this.width).fill(-1));n++;y++}}this.rows+=n;if(n)this.score+=100*Math.pow(2,n-1);return n}
  lock(){eachBlock(this.current,(x,y)=>{this.board[y][x]=this.current.type});this.score+=10;const cleared=this.clearRows();if(this.rows>=this.goal){this.state='won';return cleared}this.spawn();return cleared}
  drop(){if(this.state!=='playing')return false;if(this.move(0,1))return true;this.lock();return false}
  hardDrop(){if(this.state!=='playing')return;let count=0;while(this.move(0,1))count++;this.score+=count;this.lock()}
  ghost(){const p={...this.current};while(!this.occupied({...p,y:p.y+1}))p.y++;return p}
 }
 return {Game,SHAPES,eachBlock};
});
