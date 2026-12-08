/* Match adapter using the original MIT bryanbraun/connect-four gravity and win checks. */
(function(root){'use strict';
class ConnectMatch {
 constructor(board,turn=1){this.core=root.createConnectCore();if(board)this.core.board=board.map(row=>row.slice());this.turn=turn;this.ended=false;this.winner=0;this.last=null;this.winning=[];}
 board(){return this.core.board;}
 columns(){return [0,1,2,3,4,5,6].filter(c=>!this.core.check.isPositionTaken(c,0));}
 play(c){if(this.ended||!Number.isInteger(c)||c<0||c>6||this.core.check.isPositionTaken(c,0))return false;const r=this.core.do.dropToBottom(c,0);this.core.currentPlayer=this.turn;this.core.do.addDiscToBoard(c,r);this.last=[r,c];if(this.core.check.isHorizontalWin()||this.core.check.isVerticalWin()||this.core.check.isDiagonalWin()){this.ended=true;this.winner=this.turn;this.winning=this.findWinning();}else if(this.core.check.isGameADraw())this.ended=true;this.turn=3-this.turn;return true;}
 findWinning(){const b=this.board();for(let r=0;r<6;r++)for(let c=0;c<7;c++)for(const [dr,dc]of [[1,0],[0,1],[1,1],[1,-1]]){const line=Array.from({length:4},(_,i)=>[r+dr*i,c+dc*i]);if(b[r][c]&&line.every(([a,d])=>a>=0&&a<6&&d>=0&&d<7&&b[a][d]===b[r][c]))return line;}return [];}
 computerMove(){const order=[3,2,4,1,5,0,6].filter(c=>this.columns().includes(c));for(const p of [this.turn,3-this.turn])for(const c of order){const sim=new ConnectMatch(this.board(),p);sim.play(c);if(sim.winner===p)return c;}let best=order[0],bestScore=-Infinity;for(const c of order){const sim=new ConnectMatch(this.board(),this.turn);sim.play(c);let danger=0;for(const reply of sim.columns()){const next=new ConnectMatch(sim.board(),3-this.turn);next.play(reply);if(next.winner)danger++;}const score=-danger*100-Math.abs(3-c);if(score>bestScore){bestScore=score;best=c;}}return best;}
}
root.ConnectMatch=ConnectMatch;if(typeof module==='object'&&module.exports)module.exports=ConnectMatch;
})(globalThis);
