import { negocio } from '../../data/config.js';

const nomes = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const min = (h) => { const [a, b] = h.split(':').map(Number); return a * 60 + b; };
const fmt = (h) => { const [a, b] = h.split(':').map(Number); return `${String(a % 24).padStart(2, '0')}h${b ? String(b).padStart(2, '0') : ''}`; };

// hora atual em Recife (UTC-3, sem horário de verão), independente do fuso do aparelho
export function agoraRecife(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Recife', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(date);
  const get = (t) => parts.find((p) => p.type === t).value;
  const dia = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
  return { dia, minutos: Number(get('hour')) * 60 + Number(get('minute')) };
}

export function statusAberto(horarios, agora = agoraRecife()) {
  const hoje = horarios.find((h) => h.dia === agora.dia);
  const ontem = horarios.find((h) => h.dia === (agora.dia + 6) % 7);
  if (ontem && !ontem.fechado && min(ontem.fecha) > 1440 && agora.minutos < min(ontem.fecha) - 1440)
    return { aberto: true, texto: `Fecha às ${fmt(ontem.fecha)}` };
  if (hoje && !hoje.fechado && agora.minutos >= min(hoje.abre) && agora.minutos < min(hoje.fecha))
    return { aberto: true, texto: `Fecha às ${fmt(hoje.fecha)}` };
  for (let i = 0; i < 7; i++) {
    const d = (agora.dia + i) % 7;
    const h = horarios.find((x) => x.dia === d);
    if (!h || h.fechado) continue;
    if (i === 0 && agora.minutos >= min(h.abre)) continue;
    return { aberto: false, texto: `Abre ${i === 0 ? 'hoje' : i === 1 ? 'amanhã' : nomes[d].toLowerCase()} às ${fmt(h.abre)}` };
  }
  return { aberto: false, texto: '' };
}

export function initWhere() {
  const st = document.querySelector('[data-status]');
  const update = () => {
    const s = statusAberto(negocio.horarios);
    st.classList.toggle('is-open', s.aberto);
    st.querySelector('[data-status-text]').textContent = s.aberto ? 'Aberto agora' : 'Fechado agora';
    let sub = st.nextElementSibling;
    if (!sub?.classList.contains('status-sub')) { sub = document.createElement('p'); sub.className = 'status-sub mono'; st.after(sub); }
    sub.textContent = s.texto;
    const mini = document.querySelector('[data-status-mini]');
    if (mini) mini.textContent = s.aberto ? '● Aberto agora' : s.texto;
  };
  update(); setInterval(update, 60000);

  const { dia } = agoraRecife();
  const ordem = [1, 2, 3, 4, 5, 6, 0];
  document.querySelector('[data-hours]').insertAdjacentHTML('beforeend', `<tbody>${ordem.map((d) => {
    const h = negocio.horarios.find((x) => x.dia === d);
    return `<tr class="${d === dia ? 'is-today' : ''}"><td>${nomes[d]}</td><td>${!h || h.fechado ? 'Fechado' : `${fmt(h.abre)} – ${fmt(h.fecha)}`}</td></tr>`;
  }).join('')}</tbody>`);

  const e = negocio.endereco;
  document.querySelector('[data-address]').innerHTML = `${e.rua}<br>${e.bairro}, ${negocio.cidade} – ${negocio.uf}<br>${e.cep}`;

  const map = document.querySelector('[data-map]');
  map.innerHTML = negocio.mapsEmbed
    ? `<iframe src="${negocio.mapsEmbed}" title="Mapa da Hamburgueria Skizzes" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>`
    : '<div class="ph"><span class="ph__label mono">MAPA: colar o embed do Google Maps em config.js</span></div>';
}
