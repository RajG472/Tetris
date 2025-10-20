(function(){
  // Simple input bridge for keyboard and touch buttons.
  const subscribers = [];
  function emit(ev){
    subscribers.forEach(s=>{try{s(ev)}catch(e){console.error(e)}})
  }

  window.Input = {
    subscribe(cb){ subscribers.push(cb); },
    emit
  };

  // Keyboard input
  window.addEventListener('keydown', e=>{
    if(e.key === 'ArrowLeft') emit('left');
    if(e.key === 'ArrowRight') emit('right');
    if(e.key === 'ArrowUp' || e.key === 'x' || e.key === 'X') emit('rotate');
    if(e.key === ' ') emit('drop');
    if(e.key === 'ArrowDown') emit('softDrop');
  });

  // Buttons
  function wireBtn(id, evName, repeat=false){
    const btn = document.getElementById(id);
    if(!btn) return;
    let t=null;
    btn.addEventListener('touchstart', e=>{ e.preventDefault(); emit(evName); if(repeat){ t=setInterval(()=>emit(evName),120)} }, {passive:false});
    btn.addEventListener('mousedown', e=>{ e.preventDefault(); emit(evName); if(repeat){ t=setInterval(()=>emit(evName),120)} });
    function clear(){ if(t) { clearInterval(t); t=null } }
    btn.addEventListener('touchend', clear);
    btn.addEventListener('mouseup', clear);
    btn.addEventListener('mouseleave', clear);
  }

  document.addEventListener('DOMContentLoaded', ()=>{
    wireBtn('leftBtn','left',true);
    wireBtn('rightBtn','right',true);
    wireBtn('rotateBtn','rotate',false);
    wireBtn('softDropBtn','softDrop',true);

    const startBtn = document.getElementById('startBtn');
    const pauseBtn = document.getElementById('pauseBtn');
    if(startBtn) startBtn.addEventListener('click', ()=>emit('start'));
    if(pauseBtn) pauseBtn.addEventListener('click', ()=>emit('pause'));
  });
})();
