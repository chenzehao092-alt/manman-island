/* UI state for puzzles generated and solved by robatron/sudoku.js (MIT). */
(function(root){'use strict';
function countSolutions(text,limit=2){const board=Array.from(text,ch=>ch==='.'?0:Number(ch));let count=0;const valid=(i,n)=>{const r=Math.floor(i/9),c=i%9;for(let j=0;j<81;j++)if(j!==i&&board[j]===n&&(Math.floor(j/9)===r||j%9===c||(Math.floor(j/27)===Math.floor(r/3)&&Math.floor((j%9)/3)===Math.floor(c/3))))return false;return true;};for(let i=0;i<81;i++)if(board[i]&&!valid(i,board[i]))return 0;function search(){if(count>=limit)return;let chosen=-1,options=null;for(let i=0;i<81;i++)if(!board[i]){const values=[];for(let n=1;n<=9;n++)if(valid(i,n))values.push(n);if(!values.length)return;if(!options||values.length<options.length){chosen=i;options=values;if(values.length===1)break;}}if(chosen===-1){count++;return;}for(const n of options){board[chosen]=n;search();board[chosen]=0;if(count>=limit)return;}}search();return count;}
function shuffled(values){const out=values.slice();for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;}
function transform(puzzle,solution){const digits=shuffled(['1','2','3','4','5','6','7','8','9']);const order=()=>shuffled([0,1,2]).flatMap(group=>shuffled([0,1,2]).map(n=>group*3+n));const rows=order(),cols=order(),transpose=Math.random()<.5;function convert(text){let out='';for(const r of rows)for(const c of cols){const value=text[transpose?c*9+r:r*9+c];out+=value==='.'?'.':digits[Number(value)-1];}return out;}return {puzzle:convert(puzzle),solution:convert(solution)};}
class SudokuMatch{
 constructor(item){this.givens=item.puzzle;this.solution=item.solution;this.values=Array.from(item.puzzle,ch=>ch==='.'?'':ch);this.hints=0;}
 conflicts(){const found=new Set();for(let i=0;i<81;i++){if(!this.values[i])continue;for(let j=i+1;j<81;j++)if(this.values[i]===this.values[j]){const r=Math.floor(i/9),c=i%9,s=Math.floor(j/9),d=j%9;if(r===s||c===d||(Math.floor(r/3)===Math.floor(s/3)&&Math.floor(c/3)===Math.floor(d/3))){found.add(i);found.add(j);}}}return found;}
 put(i,n){if(this.givens[i]!=='.'||!/^([1-9]|)$/.test(n))return false;this.values[i]=n;return true;}
 hint(i){if(this.givens[i]!=='.'||this.values[i]===this.solution[i])return false;this.values[i]=this.solution[i];this.hints++;return true;}
 complete(){return this.values.every(Boolean)&&this.conflicts().size===0;}
}
root.SudokuMatch=SudokuMatch;root.SudokuTools={countSolutions,transform};if(typeof module==='object'&&module.exports)module.exports={SudokuMatch,countSolutions,transform};
})(globalThis);
