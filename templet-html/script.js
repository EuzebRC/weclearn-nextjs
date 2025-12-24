(function(){
  const btn = document.querySelector('[data-cat-btn]');
  const mega = document.querySelector('[data-mega]');
  if(!btn || !mega) return;

  function close(){ mega.classList.remove('open'); }
  function toggle(){ mega.classList.toggle('open'); }

  btn.addEventListener('click', (e)=>{ e.stopPropagation(); toggle(); });
  mega.addEventListener('click', (e)=> e.stopPropagation());
  document.addEventListener('click', close);
  window.addEventListener('keydown', (e)=>{ if(e.key === 'Escape') close(); });
})();

// Mobile-friendly subnav dropdown toggle
;(function(){
  const items = document.querySelectorAll('.subnav-item > a');
  items.forEach(a=>{
    a.addEventListener('click', (e)=>{
      const drop = a.parentElement?.querySelector('.subnav-drop');
      if(!drop) return;
      // if viewport is small, toggle
      if(window.matchMedia('(max-width: 860px)').matches){
        e.preventDefault();
        drop.style.display = (drop.style.display === 'block') ? 'none' : 'block';
      }
    })
  })
})();
