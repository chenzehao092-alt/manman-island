/* Adapted from VinayV9/Reversi-game/public/js/validMove.js. MIT, Copyright (c) 2018 vinay. */
(function(root){root.createReversiCore=function(initial){var balls=Array.from({length:8},(_,r)=>Array.from({length:8},(_,c)=>({color:initial?initial[r][c]:0})));var player1=0,player2=0;
function validMoveOf_player(a, b, p, modify){
	var x, y, i,j ,flag=0;
	var c1 = 0, c2 = 0, c3 = 0, c4 = 0, c5 = 0, c6 = 0, c7 = 0, c8 = 0;
	var entity;
   
	x = a;  y = b;
	if (x<0 || y<0 || x >= 8 || y >= 8) return 0;
   
	if (p == 1) entity = 1;
	if (p == 2) entity = 2;
   
	if (balls[x][y].color == 0){
	   
		//check  forword
		if (x-1!= -1){
			if (balls[x-1][y].color != 0){
				if (balls[x - 1][y].color != entity){
					i = x - 1;
					while (balls[i][y].color != entity){
						if (i - 1 == -1 || balls[i][y].color == 0){
							c1 = 0;
							break;
						}
						else{
							i--;  c1++;
						}
					}
					if (balls[i][y].color == entity ){
						flag = 1;
						while (i != x && modify==1){
							++i;
							balls[i][y].color = entity;
						}
						
					}
				}
			}
		}

		//check  downward
		
		if (x + 1 != 8){
			if (balls[x+1][y].color != 0){
				if (balls[x + 1][y].color != entity){
					i = x + 1;
					while (balls[i][y].color != entity){
						if (i +1 == 8 || balls[i][y].color == 0){
							c2 = 0;
							break;
						}
						else{
							i++;  c2++;
						}
					}
					if (balls[i][y].color == entity){
						flag = 1;
						while (i != x  && modify==1){
							--i;
							balls[i][y].color = entity;
						}
					}
				}
			}
		}

		//check left
		
		if (y - 1 != -1){
			if (balls[x ][y-1].color != 0){
				if (balls[x][y-1].color != entity){
					i = y - 1;
					while (balls[x][i].color !=entity){
						if (i - 1 == -1 || balls[x][i].color == 0){
							c3 = 0;
							break;
						}
						else{
							--i;  c3++;
						}
					}
					if (balls[x][i].color == entity ) {
						flag = 1;
						while (i != y && modify==1){
							++i;
							balls[x][i].color = entity;
						}
					}
				}
			}
		}

		//check right
		
		if (y + 1 != 8){
			if (balls[x][y + 1].color != 0){
				if (balls[x][y + 1].color != entity){
					i = y + 1;
					while (balls[x][i].color != entity){
						if (i + 1 == 8 || balls[x][i].color == 0){
							c4 = 0;
							break;
						}
						else{
							i++;  c4++;
						}
					}
					if (balls[x][i].color == entity ){
						flag = 1;
						while (i != y  && modify==1){
							--i;
							balls[x][i].color = entity;
						}
					}
				}
			}
		}

		//check top-left
		if (y - 1 != -1&& x-1!=-1){
			if (balls[x-1][y - 1].color != 0){
				if (balls[x-1][y - 1].color != entity){
					i = x- 1; j = y - 1;
					while (balls[i][j].color != entity){
						if (i - 1 == -1 || j-1== -1 || balls[i][j].color == 0){
							c5 = 0;
							break;
						}
						else{
							i--; j--;  c5++;
						}
					}
					if (balls[i][j].color == entity  ){
						flag = 1;
						while (i !=x && j!=y && modify==1){
							++i; ++j;
							balls[i][j].color = entity;
						}
					}
				}
			}
		}

		//check top-right
		if (y + 1 != 8 && x - 1 != -1){
			if (balls[x - 1][y + 1].color != 0){
				if (balls[x - 1][y + 1].color != entity){
					i = x - 1; j = y + 1;
					while (balls[i][j].color != entity){
						if (i - 1 == -1 || j + 1 == 8 || balls[i][j].color == 0){
							c6 = 0;
							break;
						}
						else{
							i--; j++;  c6++;
						}
					}
					if (balls[i][j].color == entity ){
						flag = 1;
						while (i != x && j != y  && modify==1){
							++i; --j;
							balls[i][j].color = entity;
						}
					}
				}
			}
		}

		//check bottom-left
		if (y - 1 != -1 && x + 1 != 8){
			if (balls[x + 1][y - 1].color != 0){
				if (balls[x + 1][y - 1].color != entity){
					i = x + 1; j = y - 1;
					while (balls[i][j].color != entity){
						if (i + 1 == 8 || j - 1 == -1 ||balls[i][j].color == 0){
							c7 = 0;
							break;
						}
						else{
							i++; j--;  c7++;
						}
					}
					if (balls[i][j].color == entity  ){
						flag = 1;
						while (i != x && j != y && modify==1){
							--i; ++j;
							balls[i][j].color = entity;
						}
					}
				}
			}
		}

		//check bottom-right
		if (y + 1 != 8 && x + 1 != 8){
			if (balls[x + 1][y + 1].color != 0){
				if (balls[x + 1][y + 1].color != entity){
					i = x + 1; j = y + 1;
					while (balls[i][j].color != entity){
						if (i + 1 == 8 ||j + 1 == 8 || balls[i][j].color == 0){
							c8 = 0;
							break;
						}
						else{
							i++; j++;  c8++;
						}
					}
					if (balls[i][j].color == entity  ){
						flag = 1;
						while (i != x && j != y && modify==1){
							--i; --j;
							balls[i][j].color = entity;
						}
					}
				}
			}
		}

	}

	// flag ==1  for valid
	// console.log(flag);
	if(flag==1&&modify==0) return 1;
	if (flag){

		if (p == 1){

			player1 += c1 + c2 + c3 + c4 + c5 + c6 + c7 + c8 + 1;
			player2 -= c1 + c2 + c3 + c4 + c5 + c6 + c7 + c8;

		}
		else{

			player2 += c1 + c2 + c3 + c4 + c5 + c6 + c7 + c8 + 1;
			player1 -= c1 + c2 + c3 + c4 + c5 + c6 + c7 + c8;

		}
		return 1;
	}
	// not valid for 0
	return 0;
}
return {valid:(r,c,p)=>Boolean(validMoveOf_player(r,c,p,0)),play:(r,c,p)=>Boolean(validMoveOf_player(r,c,p,1)),board:()=>balls.map(row=>row.map(cell=>cell.color))};};if(typeof module==='object'&&module.exports)module.exports=root.createReversiCore;})(globalThis);
