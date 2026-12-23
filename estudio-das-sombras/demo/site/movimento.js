// Movimento só responde ao que a pessoa faz. Sem este arquivo, a página funciona igual.
(() => {
  const mesa = document.querySelector('.mesa'), sacola = document.querySelector('.sacola');
  const toca = (el, c) => { if (!el) return; el.classList.remove(c); void el.offsetWidth; el.classList.add(c); };
  document.addEventListener('forno:mudou', (e) => { const l = e.detail.lado; if (l >= 0) document.querySelectorAll('#pizza .metade')[l]?.classList.add('cai'); else toca(mesa, 'gira'); });
  document.addEventListener('forno:entrou', () => toca(sacola, 'pula'));
})();
