(function(){
  // Particle background
  const PARTICLE_COUNT = 40;
  let particles = [];
  function initParticles(){
    particles = [];
    for(let i=0;i<PARTICLE_COUNT;i++){
      particles.push({
        x: Math.random(),
        y: Math.random(),
        r: Math.random()*2+1,
        vx: (Math.random()-0.5)*0.002,
        vy: (Math.random()-0.5)*0.002,
        c: `hsla(${Math.floor(Math.random()*360)},70%,60%,0.5)`
      });
    }
  }
  const COLS = 10;
  const ROWS = 22; // 2 extra rows for visible spawn
  const LOSS_LINE = 2; // row index for red line (0-based)
  const BLOCK = 30; // nominal cell size - canvas scales with CSS
  const COLORS = {
    I: '#60a5fa',
    J: '#6366f1',
    L: '#fb923c',
    O: '#f59e0b',
    S: '#34d399',
    T: '#a78bfa',
    Z: '#ef4444'
  };

  const SHAPES = {
    I: [
      [[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]],
      [[0,0,1,0],[0,0,1,0],[0,0,1,0],[0,0,1,0]]
    ],
    J: [
      [[1,0,0],[1,1,1],[0,0,0]],
      [[0,1,1],[0,1,0],[0,1,0]],
      [[0,0,0],[1,1,1],[0,0,1]],
      [[0,1,0],[0,1,0],[1,1,0]]
    ],
    L: [
      [[0,0,1],[1,1,1],[0,0,0]],
      [[0,1,0],[0,1,0],[0,1,1]],
      [[0,0,0],[1,1,1],[1,0,0]],
      [[1,1,0],[0,1,0],[0,1,0]]
    ],
    O: [
      [[1,1],[1,1]]
    ],
    S: [
      [[0,1,1],[1,1,0],[0,0,0]],
      [[0,1,0],[0,1,1],[0,0,1]]
    ],
    T: [
      [[0,1,0],[1,1,1],[0,0,0]],
      [[0,1,0],[0,1,1],[0,1,0]],
      [[0,0,0],[1,1,1],[0,1,0]],
      [[0,1,0],[1,1,0],[0,1,0]]
    ],
    Z: [
      [[1,1,0],[0,1,1],[0,0,0]],
      [[0,0,1],[0,1,1],[0,1,0]]
    ]
  };

  // Utilities
  function rnd(arr){ return arr[Math.floor(Math.random()*arr.length)]; }

  // Board
  const board = Array.from({length:ROWS}, ()=>Array(COLS).fill(null));

  // Canvas setup (board + preview)
  const canvas = document.getElementById('board');
  const ctx = canvas.getContext('2d');
  const previewCanvas = document.getElementById('preview');
  const previewCtx = previewCanvas ? previewCanvas.getContext('2d') : null;

  function resizeCanvas(){
    // Use devicePixelRatio for crisp rendering
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.max(200, Math.floor(rect.width * dpr));
    canvas.height = Math.max(400, Math.floor(rect.height * dpr));
    canvas.style.width = rect.width + 'px';
    canvas.style.height = rect.height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if(previewCanvas && previewCtx){
      const pr = previewCanvas.getBoundingClientRect();
      previewCanvas.width = Math.floor(pr.width * dpr);
      previewCanvas.height = Math.floor(pr.height * dpr);
      previewCanvas.style.width = pr.width + 'px';
      previewCanvas.style.height = pr.height + 'px';
      previewCtx.setTransform(dpr,0,0,dpr,0,0);
    }
    draw();
  }

  window.addEventListener('resize', resizeCanvas);
  document.addEventListener('DOMContentLoaded', resizeCanvas);

  // Active piece + next
  let piece = null;
  let nextPiece = null;
  let score = 0; let lines = 0; let level = 1; let dropInterval = 800;
  let dropCounter = 0; let lastTime=0; let paused=false; let gameOverFlag=false;

  function createPiece(){
    const types = Object.keys(SHAPES);
    const type = rnd(types);
    const frames = SHAPES[type];
    const frameIndex = 0;
    const shape = frames[frameIndex];
    const w = shape[0].length;
    const x = Math.floor((COLS - w)/2);
    // Spawn so the piece is fully visible (y=0)
    return {type, frames, frame:frameIndex, x, y: 0, shape};
  }

  function collide(board, p){
    for(let r=0;r<p.shape.length;r++){
      for(let c=0;c<p.shape[r].length;c++){
        if(p.shape[r][c]){
          const x = p.x + c;
          const y = p.y + r;
          if(x<0 || x>=COLS || y>=ROWS) return true;
          if(y>=0 && board[y][x]) return true;
        }
      }
    }
    return false;
  }

  function rotate(p, dir){
    const next = (p.frame + dir + p.frames.length) % p.frames.length;
    const s = p.frames[next];
    // simple wall kicks: try offsets
    const kicks = [[0,0],[-1,0],[1,0],[-2,0],[2,0],[0,-1]];
    for(const k of kicks){
      const test = {x:p.x+k[0], y:p.y+k[1], shape:s, frames:p.frames, frame:next, type:p.type};
      if(!collide(board,test)){
        p.frame = next; p.shape = s; p.x = test.x; p.y = test.y; return true;
      }
    }
    return false;
  }

  function merge(board,p){
    let loss = false;
    for(let r=0;r<p.shape.length;r++){
      for(let c=0;c<p.shape[r].length;c++){
        if(p.shape[r][c]){
          const x = p.x + c; const y = p.y + r;
          if(y>=0 && y<ROWS && x>=0 && x<COLS) {
            board[y][x] = p.type;
            if(y <= LOSS_LINE) loss = true;
          }
        }
      }
    }
    if(loss) gameOver();
  }

  function clearLines(){
    let cleared=0;
    outer: for(let r=ROWS-1;r>=0;r--){
      for(let c=0;c<COLS;c++) if(!board[r][c]) continue outer;
      // full line
      board.splice(r,1);
      board.unshift(Array(COLS).fill(null));
      cleared++; r++; // re-check same row index
    }
    if(cleared>0){
      lines += cleared;
      score += [0,40,100,300,1200][cleared] * level;
      level = Math.floor(lines/10)+1;
      dropInterval = Math.max(120, 800 - (level-1)*60);
      updateHUD();
    }
  }

  function updateHUD(){
    document.getElementById('score').textContent = score;
    document.getElementById('lines').textContent = lines;
    document.getElementById('level').textContent = level;
  }

  function spawn(){
    if(!nextPiece) nextPiece = createPiece();
    piece = nextPiece;
    nextPiece = createPiece();
    if(collide(board,piece)){
      gameOver();
    }
  }

  function gameOver(){
    gameOverFlag = true;
    paused = true;
    // show overlay
    const overlay = document.getElementById('overlay');
    const title = document.getElementById('overlay-title');
    const scoreEl = document.getElementById('overlay-score');
    if(title) title.textContent = 'Game Over';
    if(scoreEl) scoreEl.textContent = 'Score: ' + score;
    if(overlay) overlay.classList.remove('hidden');
  }

  function drop(){
    if(!piece) return;
    // Check collision if piece were to move down one row. This prevents temporarily moving
    // the piece beyond the floor and avoids clipping through when timing is off.
    const test = Object.assign({}, piece, { y: piece.y + 1 });
    if(collide(board, test)){
      // landed
      merge(board,piece);
      clearLines();
      spawn();
    } else {
      piece.y++;
    }
    dropCounter = 0;
  }

  function hardDrop(){
    if(!piece) return;
    while(true){
      const test = Object.assign({}, piece, { y: piece.y + 1 });
      if(collide(board, test)) break;
      piece.y++;
    }
    // now behave like normal drop landing
    merge(board,piece);
    clearLines();
    spawn();
    dropCounter = 0;
  }

  function move(dir){
    if(!piece) return;
    piece.x += dir;
    if(collide(board,piece)) piece.x -= dir;
  }

  // draw
  function drawCell(x,y,type){
    // Use CSS pixel sizes so cells remain aligned when the page is zoomed or resized.
    const w = canvas.clientWidth / COLS; const h = canvas.clientHeight / ROWS;
    const px = Math.floor(x*w); const py = Math.floor(y*h);
    ctx.fillStyle = COLORS[type] || '#999';
    roundRect(ctx, px+2, py+2, Math.ceil(w)-4, Math.ceil(h)-4, 6, true, false);
    // inner highlight
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(px+4, py+4, Math.ceil(w)-8, Math.ceil(h)-8);
  }

  function roundRect(ctx,x,y,w,h,r,fill,stroke){
    if(typeof r==='undefined') r=5;
    ctx.beginPath();
    ctx.moveTo(x+r,y);
    ctx.arcTo(x+w,y,x+w,y+h,r);
    ctx.arcTo(x+w,y+h,x,y+h,r);
    ctx.arcTo(x,y+h,x,y,r);
    ctx.arcTo(x,y,x+w,y,r);
    ctx.closePath();
    if(fill) ctx.fill();
    if(stroke) ctx.stroke();
  }

  function draw(){
    // clear using CSS pixel sizes so drawing aligns when zoomed/scaled
    const cw = canvas.clientWidth;
    const ch = canvas.clientHeight;
    ctx.clearRect(0,0,cw,ch);
    // particle background
    for(let p of particles){
      ctx.beginPath();
      ctx.arc(p.x*cw, p.y*ch, p.r, 0, 2*Math.PI);
      ctx.fillStyle = p.c;
      ctx.fill();
    }
    // animate particles
    for(let p of particles){
      p.x += p.vx;
      p.y += p.vy;
      if(p.x<0||p.x>1) p.vx*=-1;
      if(p.y<0||p.y>1) p.vy*=-1;
    }
    // background panel
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.fillRect(0,0,cw,ch);
    // draw red loss line
    const h = ch / ROWS;
    ctx.save();
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, (LOSS_LINE+1)*h);
    ctx.lineTo(cw, (LOSS_LINE+1)*h);
    ctx.stroke();
    ctx.restore();
    // board cells
    for(let r=0;r<ROWS;r++){
      for(let c=0;c<COLS;c++){
        const t = board[r][c];
        if(t) drawCell(c,r,t);
      }
    }
    // current piece
    if(piece){
      for(let r=0;r<piece.shape.length;r++){
        for(let c=0;c<piece.shape[r].length;c++){
          if(piece.shape[r][c]){
            const x = piece.x + c; const y = piece.y + r;
            if(y>=0) drawCell(x,y,piece.type);
          }
        }
      }
    }

    // draw preview
    if(previewCtx && nextPiece){
      const pw = previewCanvas.clientWidth;
      const ph = previewCanvas.clientHeight;
      previewCtx.clearRect(0,0,pw,ph);
      const cell = Math.min(pw/4, ph/4);
      // center the preview shape
      const shape = nextPiece.shape;
      const sw = shape[0].length; const sh = shape.length;
      const offsetX = (pw - sw*cell)/2;
      const offsetY = (ph - sh*cell)/2;
      // draw blocks
      for(let r=0;r<sh;r++){
        for(let c=0;c<sw;c++){
          if(shape[r][c]){
            previewCtx.fillStyle = COLORS[nextPiece.type] || '#999';
            const px = Math.floor(offsetX + c*cell);
            const py = Math.floor(offsetY + r*cell);
            roundRect(previewCtx, px+2, py+2, Math.ceil(cell)-4, Math.ceil(cell)-4, 6, true, false);
          }
        }
      }
    }
  }

  // game loop
  function update(time=0){
    if(gameOverFlag || paused) { lastTime = time; requestAnimationFrame(update); return; }
    const delta = time - lastTime; lastTime = time;
    dropCounter += delta;
    if(dropCounter > dropInterval){ drop(); }
    draw();
    requestAnimationFrame(update);
  }

  // Input handling
  window.Input.subscribe(ev=>{
    if(gameOverFlag) return;
    if(ev==='left') move(-1);
    if(ev==='right') move(1);
    if(ev==='rotate') rotate(piece,1);
    if(ev==='drop') hardDrop();
    if(ev==='softDrop') {
      // Try to move piece down by one row if possible
      if(piece) {
        const test = Object.assign({}, piece, { y: piece.y + 1 });
        if(!collide(board, test)) {
          piece.y++;
          score += 10;
          updateHUD();
          draw();
        }
      }
      return;
    }
    if(ev==='start'){ reset(); }
    if(ev==='pause'){ paused = !paused; }
    draw();
  });

  function reset(){
    for(let r=0;r<ROWS;r++) for(let c=0;c<COLS;c++) board[r][c]=null;
    score=0; lines=0; level=1; dropInterval=800; gameOverFlag=false; paused=false; updateHUD(); nextPiece = createPiece(); spawn(); lastTime=0; const overlay = document.getElementById('overlay'); if(overlay) overlay.classList.add('hidden'); requestAnimationFrame(update);
  }

  // Start when ready
  document.addEventListener('DOMContentLoaded', ()=>{
    initParticles();
    resizeCanvas();
    reset();
    const restartBtn = document.getElementById('restartBtn');
    if(restartBtn) restartBtn.addEventListener('click', ()=>{ reset(); });
  });
})();
