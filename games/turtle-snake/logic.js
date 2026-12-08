/* Adapted from rembound/Snake-Game-HTML5 (MIT), snake.js:
 * direction table, segment following/growth, nextMove and board collision.
 * Fixed rapid-turn reversals, moving into a vacated tail, and full-board food spawning. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.TurtleSnake=factory()})(typeof globalThis!=='undefined'?globalThis:this,function(){'use strict';
 const DIRECTIONS=[[0,-1],[1,0],[0,1],[-1,0]];
 class Game{constructor(random=Math.random){this.random=random;this.width=18;this.height=14;this.goal=20;this.reset()}
 reset(){this.segments=[{x:6,y:7},{x:5,y:7},{x:4,y:7},{x:3,y:7}];this.direction=1;this.queue=[];this.foodCount=0;this.state='ready';this.spawnFood();return this}
 start(){if(this.state==='ready')this.state='playing'}
 turn(dir){if(this.state!=='playing'||this.queue.length>=2)return false;const prior=this.queue.length?this.queue[this.queue.length-1]:this.direction;if(dir===prior||Math.abs(dir-prior)===2)return false;this.queue.push(dir);return true}
 spawnFood(){const occupied=new Set(this.segments.map(p=>p.y*this.width+p.x));const free=[];for(let y=0;y<this.height;y++)for(let x=0;x<this.width;x++)if(!occupied.has(y*this.width+x))free.push({x,y});if(!free.length){this.food=null;this.state='won';return}this.food=free[Math.floor(this.random()*free.length)]}
 tick(){if(this.state!=='playing')return;if(this.queue.length)this.direction=this.queue.shift();const d=DIRECTIONS[this.direction],head=this.segments[0],next={x:head.x+d[0],y:head.y+d[1]};const eats=this.food&&next.x===this.food.x&&next.y===this.food.y;const body=eats?this.segments:this.segments.slice(0,-1);if(next.x<0||next.y<0||next.x>=this.width||next.y>=this.height||body.some(p=>p.x===next.x&&p.y===next.y)){this.state='lost';this.queue=[];return}this.segments.unshift(next);if(eats){this.foodCount++;if(this.foodCount>=this.goal){this.state='won';this.food=null}else this.spawnFood()}else this.segments.pop()}
 }return {Game,DIRECTIONS};});
