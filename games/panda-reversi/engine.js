/* Standard 8x8 match adapter around VinayV9's MIT eight-direction capture implementation. */
(function(root){'use strict';
class ReversiMatch {
 constructor(board,turn=1){if(!board){board=Array.from({length:8},()=>Array(8).fill(0));board[3][3]=board[4][4]=2;board[3][4]=board[4][3]=1;}this.core=root.createReversiCore(board);this.turn=turn;this.ended=false;this.skipped=0;this.last=null;}
 board(){return this.core.board();}
 moves(p=this.turn){const out=[];for(let r=0;r<8;r++)for(let c=0;c<8;c++)if(this.core.valid(r,c,p))out.push([r,c]);return out;}
 scores(){const board=this.board().flat();return {black:board.filter(x=>x===1).length,white:board.filter(x=>x===2).length};}
 settle(){this.skipped=0;if(this.moves(this.turn).length)return;if(this.moves(3-this.turn).length){this.skipped=this.turn;this.turn=3-this.turn;}else this.ended=true;}
 play(r,c){if(this.ended||!this.core.valid(r,c,this.turn))return false;this.core.play(r,c,this.turn);this.last=[r,c];this.turn=3-this.turn;this.settle();return true;}
 computerMove(){let best=null,score=-Infinity;for(const [r,c] of this.moves()){const sim=new ReversiMatch(this.board(),this.turn);sim.play(r,c);const scores=sim.scores(),own=this.turn===1?scores.black:scores.white,opp=this.turn===1?scores.white:scores.black;const corner=(r===0||r===7)&&(c===0||c===7);const dangerous=(r===1||r===6)&&(c===1||c===6);const value=(corner?100:0)-(dangerous?25:0)+own-opp-sim.moves(3-this.turn).length*2;if(value>score){score=value;best=[r,c];}}return best;}
}
root.ReversiMatch=ReversiMatch;if(typeof module==='object'&&module.exports)module.exports=ReversiMatch;
})(globalThis);
