// Animated S-shaped and galaxy particle streams for the blue background
(function(){
  const canvas = document.getElementById('bg-canvas');
  if(!canvas) return;
  const ctx = canvas.getContext('2d');
  let w=window.innerWidth, h=window.innerHeight;
  function resize(){
    w=window.innerWidth; h=window.innerHeight;
    canvas.width=w; canvas.height=h;
  }
  window.addEventListener('resize', resize);
  resize();

  // Right elliptical stream
  const COUNT_R = 60;
  let particlesR = [];
  for(let i=0;i<COUNT_R;i++){
    let outer = i > COUNT_R*0.7;
    particlesR.push({
      t: Math.random(),
    speed: 0.0015+Math.random()*0.0001,
      r: outer ? 8+Math.random()*12 : 6+Math.random(),
      glow: outer ? 1.2+Math.random()*0.8 : 0.7+Math.random()*0.5,
      color: outer ? 'rgba(221, 109, 255, 0.85)' : 'rgba(217, 0, 255, 0.7)',
      outer
    });
  }

  // Left elliptical stream (completely separate)
  const COUNT_L = 60;
  let particlesL = [];
  for(let i=0;i<COUNT_L;i++){
    let outer = i > COUNT_L*0.7;
    particlesL.push({
      t: Math.random(),
    speed: 0.0015+Math.random()*0.01,
      r: outer ? 8+Math.random()*12 : 6+Math.random(),
      glow: outer ? 1.2+Math.random()*0.8 : 0.7+Math.random()*0.5,
      color: outer ? 'rgba(254, 8, 234, 0.85)' : 'rgba(172, 105, 227, 0.7)',
      outer,
      offset: Math.random()*Math.PI*2 // unique offset for left stream
    });
  }

  function draw(){
    ctx.clearRect(0,0,w,h);
    let now = performance.now()*0.0003;
    // Right stream
    for(let p of particlesR){
      let angle = Math.PI*1.5 + p.t*Math.PI;
      let a = w*0.13 + (p.outer ? w*0.08 : w*0.04);
      let b = h*0.4 + (p.outer ? h*0.12 : h*0.06);
      let cx = w*0.85, cy = h*0.5;
      let phase = now + p.t*2 + (p.outer ? 0.5 : 0);
      let x = cx + Math.cos(angle+phase)*a;
      let y = cy + Math.sin(angle+phase)*b;
      ctx.save();
      ctx.shadowColor = p.outer ? '#fff' : '#7dd3fc';
      ctx.shadowBlur = 24*p.glow;
      ctx.beginPath();
      ctx.arc(x, y, p.r, 0, 2*Math.PI);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.outer ? 0.7 : 0.8;
      ctx.fill();
      ctx.restore();
      p.t += p.speed;
      if(p.t > 1) p.t -= 1;
    }
    // Left stream (separate animation)
    for(let p of particlesL){
      let angle = Math.PI*1.5 + p.t*Math.PI;
      let a = w*0.13 + (p.outer ? w*0.08 : w*0.04);
      let b = h*0.4 + (p.outer ? h*0.12 : h*0.06);
      let cx = w*0.15, cy = h*0.5;
      // Reverse the phase increment for opposite spin
      let phase = -(now + p.t*2 + p.offset + (p.outer ? 0.5 : 0));
      let x = cx + Math.cos(angle+phase)*a;
      let y = cy + Math.sin(angle+phase)*b;
      ctx.save();
      ctx.shadowColor = p.outer ? '#fff' : '#7dd3fc';
      ctx.shadowBlur = 24*p.glow;
      ctx.beginPath();
      ctx.arc(x, y, p.r, 0, 2*Math.PI);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.outer ? 0.7 : 0.8;
      ctx.fill();
      ctx.restore();
      p.t += p.speed;
      if(p.t > 1) p.t -= 1;
    }
   
    requestAnimationFrame(draw);
  }
  draw();
})();
