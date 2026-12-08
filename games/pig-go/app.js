(() => {
  'use strict';

  const get = id => document.getElementById(id);
  const board = get('board');
  const mode = get('mode');
  const size = 9;
  const cells = [];
  let match = new GoMatch();
  let pendingMove;
  const againstComputer = () => mode.value === 'computer';
  const computerTurn = () => againstComputer() && match.phase === 'play' && match.game.turn === -1;

  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'aa-cell';
      cell.addEventListener('click', () => move(r, c));
      board.append(cell);
      cells.push(cell);
    }
  }

  function render(message = '') {
    const values = match.board();
    const scoring = match.phase !== 'play';
    const score = scoring ? match.score() : null;
    cells.forEach((cell, i) => {
      const r = Math.floor(i / size);
      const c = i % size;
      const value = values[r][c];
      const dead = match.dead.has(i);
      cell.replaceChildren();
      cell.classList.toggle('last', match.last?.[0] === r && match.last[1] === c);
      cell.classList.toggle('dead', dead);
      cell.disabled = match.phase === 'done' || computerTurn();
      cell.setAttribute('aria-label', `第 ${r + 1} 行第 ${c + 1} 列，${value === 1 ? '黑子' : value === -1 ? '白子' : '空点'}${dead ? '，标记死子' : ''}`);
      const star = (r === 2 || r === 6 || r === 4) && (c === 2 || c === 6 || c === 4) && (r === 4) === (c === 4);
      const territory = score?.territory[r][c];
      const color = n => n === 1 ? 'black' : 'white';
      const className = value ? 'aa-stone ' + color(value) : territory ? 'territory ' + color(territory) : star ? 'star' : '';
      if (className) {
        const marker = document.createElement('span');
        marker.className = className;
        cell.append(marker);
      }
    });

    get('pass').disabled = scoring || computerTurn();
    get('scores').textContent = `黑方提子 ${match.game.getCaptureCount(1)} · 白方提子 ${match.game.getCaptureCount(-1)} · 白贴 6.5 点`;
    get('score-panel').hidden = !scoring;
    if (!scoring) {
      const turn = computerTurn() ? '小猪在想下一手……' : match.game.turn === 1 ? '轮到黑方落子' : '轮到白方落子';
      get('status').textContent = message || turn + (match.passes ? ' · 上一手选择了停一手' : '');
      return;
    }

    const ended = match.phase === 'done';
    const winner = score.winner === 1 ? '黑方' : '白方';
    get('score-detail').textContent = `黑 ${score.black} 点 · 白 ${score.white} 点（含贴点） · 中立 ${score.neutral} 点`;
    get('score-title').textContent = ended ? winner + '获胜' : '确认这盘棋';
    get('status').textContent = ended ? `这盘棋结束了：${winner}获胜。` : '双方连续停一手。请核对死子与分数。';
    get('score-help').textContent = againstComputer()
      ? '点击棋盘上的一整块死子可标记或取消。核对后，点「确认结果」。'
      : '点击棋盘上的一整块死子可标记或取消。黑白双方都认可后结束。';
    for (const [id, color] of [['agree-black', 1], ['agree-white', -1]]) {
      get(id).disabled = match.agreed.has(color) || ended;
      get(id).textContent = againstComputer() ? '确认结果' : (color === 1 ? '黑方' : '白方') + (match.agreed.has(color) ? '已认可' : '认可');
    }
    get('agree-white').hidden = againstComputer();
    get('resume').disabled = ended;
  }

  function chooseMove() {
    const values = match.board();
    const threats = (r, c) => [[r - 1,c],[r + 1,c],[r,c - 1],[r,c + 1]]
      .map(([row, col]) => values[row]?.[col]).filter(value => value !== undefined);
    let best = null;
    for (let r = 0; r < size; r += 1) {
      for (let c = 0; c < size; c += 1) {
        if (!match.game.isValid(c, r, -1)) continue;
        const neighbors = threats(r, c);
        const liberties = neighbors.filter(n => n === 0).length;
        const support = neighbors.filter(n => n === -1).length;
        const contact = neighbors.filter(n => n === 1).length;
        const centrality = 8 - Math.abs(r - 4) - Math.abs(c - 4);
        const score = liberties * 2 + Math.min(support, 2) * 1.5 + contact * 0.5 + centrality * 0.25 + Math.random();
        if (!best || score > best.score) best = { r, c, score };
      }
    }
    return best;
  }

  function queueComputerMove() {
    clearTimeout(pendingMove);
    if (!computerTurn()) return;
    pendingMove = setTimeout(() => {
      if (!computerTurn()) return;
      const next = match.passes ? null : chooseMove();
      if (next) match.play(next.r, next.c);
      else match.pass();
      render();
    }, 270);
  }

  function move(r, c) {
    if (computerTurn()) return;
    if (match.phase === 'score') {
      match.toggleDead(r, c);
      render();
      return;
    }
    const outcome = match.play(r, c);
    const messages = {
      1: '这里不在棋盘内。', 2: '这个位置已经有棋子啦。', 3: '这里落子后没有气，不能自杀落子。',
      4: '现在不能立即劫回，请先在别处下一手。', 5: '这盘棋已经结束，可以重新开局。',
    };
    if (typeof outcome === 'number') {
      render(messages[outcome]);
      return;
    }
    render();
    queueComputerMove();
  }

  function restart() {
    clearTimeout(pendingMove);
    match = new GoMatch();
    render();
  }
  get('pass').addEventListener('click', () => {
    if (computerTurn()) return;
    match.pass();
    render();
    queueComputerMove();
  });
  get('restart').addEventListener('click', restart);
  mode.addEventListener('change', restart);
  get('agree-black').addEventListener('click', () => {
    match.agree(1);
    if (againstComputer()) match.agree(-1);
    render();
  });
  get('agree-white').addEventListener('click', () => { match.agree(-1); render(); });
  get('resume').addEventListener('click', () => { match.resume(); render(); queueComputerMove(); });
  render();
})();
