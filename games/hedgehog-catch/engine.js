/* Adapted from Ganlv / phaser-catch-the-cat, MIT (c) 2021 Ganlv.
 * src/solvers/nearestSolver.ts and MainScene.getNeighbours:
 * edge-seeded breadth-first distances and shortest-route count tie-break.
 * Plain JavaScript/DOM edition; original cat artwork and Phaser not included. */
(function(root,factory){const value=factory();if(typeof module==='object'&&module.exports)module.exports=value;else root.HedgehogEngine=value;})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 function neighbours(x,y,n){const offset=y&1;return [[x-1,y],[x-1+offset,y-1],[x+offset,y-1],[x+1,y],[x+offset,y+1],[x-1+offset,y+1]].filter(([a,b])=>a>=0&&a<n&&b>=0&&b<n);}
 function edge(x,y,n){return x===0||y===0||x===n-1||y===n-1;}
 function route(walls,x,y){const n=walls.length;const distances=Array.from({length:n},()=>Array(n).fill(Infinity));const queue=[];for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(edge(i,j,n)&&!walls[i][j]){distances[i][j]=0;queue.push([i,j]);}for(let k=0;k<queue.length;k++){const [a,b]=queue[k];for(const [c,d]of neighbours(a,b,n)){if(!walls[c][d]&&distances[c][d]>distances[a][b]+1){distances[c][d]=distances[a][b]+1;queue.push([c,d]);}}}const memo=new Map();function routes(a,b){const key=a+','+b;if(memo.has(key))return memo.get(key);if(edge(a,b,n))return 1;let count=0;for(const [c,d]of neighbours(a,b,n))if(!walls[c][d]&&distances[c][d]<distances[a][b])count+=routes(c,d);memo.set(key,count);return count;}let next=null,max=0;for(const [a,b]of neighbours(x,y,n))if(!walls[a][b]&&distances[a][b]<distances[x][y]){const count=routes(a,b);if(count>max){max=count;next=[a,b];}}return {next,distance:distances[x][y]};}
 function generate(n=9,count=18,rng=Math.random){let walls;const center=Math.floor(n/2);for(let attempt=0;attempt<50;attempt++){walls=Array.from({length:n},()=>Array(n).fill(false));const candidates=[];for(let x=0;x<n;x++)for(let y=0;y<n;y++)if(x!==center||y!==center)candidates.push([x,y]);for(let i=candidates.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[candidates[i],candidates[j]]=[candidates[j],candidates[i]];}for(const [x,y]of candidates.slice(0,count))walls[x][y]=true;if(Number.isFinite(route(walls,center,center).distance))return walls;}return Array.from({length:n},()=>Array(n).fill(false));}
 return {neighbours,edge,route,generate};
});
