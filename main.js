// Interatividade leve e acessibilidade
(function(){
  const contrastToggle = document.getElementById('contrast-toggle');
  const contrastPanel = document.getElementById('contrast-panel');
  const contrastButtons = document.querySelectorAll('.contrast-btn');
  const live = document.createElement('div');
  live.setAttribute('aria-live','polite');
  live.style.position='absolute';live.style.left='-9999px';
  document.body.appendChild(live);

  function getModeName(v){
    switch(String(v)){
      case '1': return 'Noite Nítida';
      case '2': return 'Solar';
      case '3': return 'Tons Calmantes';
      case '4': return 'Alto Contraste';
      case '5': return 'Festival Vivo';
      default: return 'Padrão';
    }
  }

  // Ensure contrast buttons render its visual checked state correctly on load
  function refreshCheckedUI(){
    document.querySelectorAll('.contrast-btn').forEach(b=>{
      const checked = b.getAttribute('aria-checked') === 'true' || b.getAttribute('aria-pressed') === 'true';
      if(checked){ b.classList.add('is-checked') } else { b.classList.remove('is-checked') }
    })
  }

  function setContrast(v){
    document.body.setAttribute('data-contrast', v);
    contrastButtons.forEach(b => {
      b.setAttribute('aria-checked', String(b.dataset.contrast === v));
      b.setAttribute('aria-pressed', String(b.dataset.contrast === v));
    });
    localStorage.setItem('contrast', v);
    live.textContent = v === '0' ? 'Padrão ativado' : `${getModeName(v)} ativado`;
  }

  contrastButtons.forEach(btn=>{
    btn.addEventListener('click', ()=>{
      setContrast(btn.dataset.contrast);
      if(contrastPanel){ contrastPanel.setAttribute('aria-hidden','true'); contrastToggle.setAttribute('aria-expanded','false'); }
    });
    btn.addEventListener('keydown', (e)=>{ if(e.key === 'Enter' || e.key === ' ') { e.preventDefault(); btn.click() }});
  });

  if(contrastToggle){
    contrastToggle.addEventListener('click', ()=>{
      const expanded = contrastToggle.getAttribute('aria-expanded') === 'true';
      contrastToggle.setAttribute('aria-expanded', String(!expanded));
      contrastPanel.setAttribute('aria-hidden', String(expanded));
      if(!expanded){
        contrastPanel.querySelector('.contrast-btn[aria-checked="true"]')?.focus();
      }
    });
  }

  // mobile menu toggle
  const mobileToggle = document.getElementById('mobile-menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileContrastOpen = document.getElementById('mobile-contrast-open');

  if(mobileToggle && mobileMenu){
    mobileToggle.addEventListener('click', ()=>{
      const expanded = mobileToggle.getAttribute('aria-expanded') === 'true';
      mobileToggle.setAttribute('aria-expanded', String(!expanded));
      mobileMenu.setAttribute('aria-hidden', String(expanded));
      if(!expanded){ mobileMenu.querySelector('a,button')?.focus(); }
    });
  }

  // clicks fora fecham painéis
  document.addEventListener('click', (e)=>{
    if(contrastPanel && contrastToggle && !contrastPanel.contains(e.target) && !contrastToggle.contains(e.target)){
      contrastPanel.setAttribute('aria-hidden','true');
      contrastToggle.setAttribute('aria-expanded','false');
    }
    if(mobileMenu && mobileToggle && !mobileMenu.contains(e.target) && !mobileToggle.contains(e.target)){
      mobileMenu.setAttribute('aria-hidden','true');
      mobileToggle.setAttribute('aria-expanded','false');
    }
  });

  // Escape fecha painéis
  document.addEventListener('keydown', (e)=>{
    if(e.key === 'Escape'){
      if(contrastPanel && contrastPanel.getAttribute('aria-hidden') === 'false'){
        contrastPanel.setAttribute('aria-hidden','true');
        contrastToggle.setAttribute('aria-expanded','false');
        contrastToggle.focus();
      }
      if(mobileMenu && mobileMenu.getAttribute('aria-hidden') === 'false'){
        mobileMenu.setAttribute('aria-hidden','true');
        mobileToggle.setAttribute('aria-expanded','false');
        mobileToggle.focus();
      }
    }
  });

  if(mobileContrastOpen){
    mobileContrastOpen.addEventListener('click', ()=>{
      // open contrast panel and close mobile menu
      if(mobileMenu){ mobileMenu.setAttribute('aria-hidden','true'); }
      if(mobileToggle){ mobileToggle.setAttribute('aria-expanded','false'); }
      if(contrastToggle){ contrastToggle.click(); contrastPanel.setAttribute('aria-hidden','false'); }
    });
  }

  const saved = localStorage.getItem('contrast') || '0';
  setContrast(saved);
  refreshCheckedUI();

  // Definir favicon para a imagem fornecida pelo usuário
  (function(){
    function setFavicon(href){
      let link = document.querySelector("link[rel~='icon']");
      if(!link){ link = document.createElement('link'); link.rel='icon'; document.head.appendChild(link); }
      link.href = href;
    }
    setFavicon('../autismo.jpg');
  })();

  // Cartões: clique + teclado
  document.querySelectorAll('.card').forEach(card=>{
    card.setAttribute('tabindex','0');
    card.addEventListener('click', ()=>{ sparkle(card); });
    card.addEventListener('keydown', (e)=>{ if(e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sparkle(card) } });
  });

  // Sparkle/confetti simples
  function sparkle(target){
    const rect = target.getBoundingClientRect();
    for(let i=0;i<10;i++){
      const dot = document.createElement('div');
      dot.className='sparkle';
      document.body.appendChild(dot);
      const size = 6 + Math.random()*10;
      dot.style.width = dot.style.height = size + 'px';
      dot.style.background = ['#1e90ff','#00bcd4','#8bc34a','#ff9800','#ff6ec7'][Math.floor(Math.random()*5)];
      dot.style.position='fixed';
      dot.style.left = (rect.left + rect.width/2) + (Math.random()*80 - 40) + 'px';
      dot.style.top = (rect.top + rect.height/2) + (Math.random()*40 - 20) + 'px';
      dot.style.borderRadius='50%';
      dot.style.pointerEvents='none';
      dot.style.opacity=1;
      dot.style.transition='transform 900ms cubic-bezier(.1,.9,.2,1), opacity 900ms ease-out';
      const dx = (Math.random()*160 - 80); const dy = -80 + Math.random()*40;
      requestAnimationFrame(()=>{ dot.style.transform = `translate(${dx}px, ${dy}px) scale(.3)`; dot.style.opacity=0 });
      setTimeout(()=>{ dot.remove() }, 1100);
    }
  }

  // Prefer reduced motion -> remove heavy animations
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    document.documentElement.style.setProperty('--reduce-motion','1');
    // Remove SVG animations by setting animation to none
    document.querySelectorAll('.infinity path').forEach(p=>{ p.style.animation='none' })
  }

})();