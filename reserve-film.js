(() => {
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const videos=[...document.querySelectorAll('video[data-reserve-film]')];
  const used=new WeakSet();
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>entries.forEach(({target:v,isIntersecting})=>{
      if(!isIntersecting || motion.matches || document.hidden || navigator.connection?.saveData){if(!v.paused){v.pause();v.removeAttribute('src');v.load();}return;}
      if(used.has(v))return;
      used.add(v);v.muted=true;v.src=v.dataset.reserveFilm;
      v.play().catch(()=>{v.removeAttribute('src');v.load();});
    }),{threshold:.45});
    videos.forEach(v=>observer.observe(v));
  }
  function restorePosters(){
    videos.forEach(v=>{if(v.hasAttribute('src')){v.pause();v.removeAttribute('src');v.load();}});
  }
  motion.addEventListener('change',()=>{if(motion.matches)restorePosters();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)restorePosters();});
})();
