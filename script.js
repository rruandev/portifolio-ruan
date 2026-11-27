// Demonstração de conversa no topo (exemplo fictício, sem dados de clientes)
const demos = {
  espeto: { nome: 'Rafaela', sub: 'atendente virtual de restaurante', msgs: [
    ['cliente', 'Boa noite, quero fazer um pedido'],
    ['robo-msg', 'Boa noite! Pode me dizer o que vai querer?'],
    ['cliente', '2 espetos de carne e 1 refrigerante'],
    ['robo-msg', 'Anotado: 2 espetos de carne e 1 refrigerante. Confirma?'],
    ['cliente', 'Confirmo'],
    ['aviso', 'Pedido enviado para a cozinha']
  ]},
  clinica: { nome: 'Fátima', sub: 'atendente virtual de clínica', msgs: [
    ['cliente', 'Oi, queria marcar uma consulta'],
    ['robo-msg', 'Claro! É com o médico ou com o dentista?'],
    ['cliente', 'Dentista'],
    ['robo-msg', 'Qual período fica melhor: manhã ou tarde?'],
    ['cliente', 'Tarde'],
    ['robo-msg', 'Certo. Vou separar os horários da tarde para você escolher.']
  ]}
};

const caixa = document.getElementById('conversa');
const calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let timers = [];

function mostrar(chave) {
  const d = demos[chave];
  timers.forEach(clearTimeout);
  timers = [];
  caixa.textContent = '';
  document.getElementById('demoNome').textContent = d.nome;
  document.getElementById('demoSub').textContent = d.sub;
  d.msgs.forEach(([tipo, texto], i) => {
    const add = () => {
      const m = document.createElement('p');
      m.className = 'msg ' + tipo;
      m.textContent = texto;
      caixa.appendChild(m);
    };
    if (calmo) add(); else timers.push(setTimeout(add, 400 + i * 900));
  });
}

document.querySelectorAll('[data-demo]').forEach(botao => {
  botao.addEventListener('click', () => {
    document.querySelectorAll('[data-demo]').forEach(b => b.setAttribute('aria-pressed', b === botao));
    mostrar(botao.dataset.demo);
  });
});

mostrar('espeto');

// ===== Movimento (mesma linguagem do LIFE OS) =====
// Mola amortecida, calculada quadro a quadro para a Web Animations API
function mola(rigidez, amortecimento, massa = 1) {
  const quadros = [];
  let x = 0, v = 0;
  for (let i = 0; i < 180; i++) {
    for (let j = 0; j < 4; j++) {
      v += ((rigidez * (1 - x) - amortecimento * v) / massa) / 240;
      x += v / 240;
    }
    quadros.push(x);
    if (Math.abs(1 - x) < 0.001 && Math.abs(v) < 0.01) break;
  }
  quadros.push(1);
  return quadros;
}
function animar(el, quadro, rigidez, amortecimento, massa) {
  if (calmo) return;
  const pontos = mola(rigidez, amortecimento, massa);
  el.animate(pontos.map(quadro), { duration: pontos.length * 1000 / 60, easing: 'linear' });
}

// Pílula que desliza até o item ativo, esticando como uma gota
function criarPilula(caixaPai) {
  const p = document.createElement('span');
  p.className = 'pilula';
  p.setAttribute('aria-hidden', 'true');
  p.appendChild(document.createElement('i'));
  caixaPai.prepend(p);
  caixaPai.classList.add('com-pilula');
  let atual = null;
  return alvo => {
    if (!alvo) { p.style.opacity = 0; atual = null; return; }
    const antes = atual && { x: atual.offsetLeft, w: atual.offsetWidth };
    const desliza = atual && atual !== alvo;
    atual = alvo;
    Object.assign(p.style, { opacity: 1, width: alvo.offsetWidth + 'px', height: alvo.offsetHeight + 'px', transform: `translate(${alvo.offsetLeft}px, ${alvo.offsetTop}px)` });
    if (!desliza) return;
    animar(p, t => ({
      transform: `translate(${antes.x + (alvo.offsetLeft - antes.x) * t}px, ${alvo.offsetTop}px)`,
      width: antes.w + (alvo.offsetWidth - antes.w) * t + 'px'
    }), 330, 30, 0.9);
    animar(p.firstChild, t => ({ transform: `scale(${1.22 - 0.22 * t}, ${0.86 + 0.14 * t})` }), 260, 17);
  };
}

const abas = document.querySelector('.abas');
const pilulaAbas = criarPilula(abas);
const abaAtiva = () => abas.querySelector('[aria-pressed="true"]');
pilulaAbas(abaAtiva());
let indice = 0;
abas.querySelectorAll('button').forEach((b, i) => b.addEventListener('click', () => {
  pilulaAbas(b);
  if (i === indice) return;
  // a conversa entra pelo lado para onde a escolha andou
  const direcao = i > indice ? 1 : -1;
  indice = i;
  animar(document.querySelector('.fone'), t => ({ transform: `translateX(${direcao * 48 * (1 - t)}px)`, opacity: Math.min(1, t * 1.4) }), 240, 28, 0.9);
}));

const nav = document.querySelector('.topo nav');
const pilulaNav = criarPilula(nav);
const links = [...nav.querySelectorAll('a')];
let linkAtivo = null;
function marcarSecao() {
  const linha = window.innerHeight * 0.4;
  const novo = links.find(a => {
    const r = document.querySelector(a.hash).getBoundingClientRect();
    return r.top <= linha && r.bottom > linha;
  }) || null;
  if (novo === linkAtivo) return;
  linkAtivo = novo;
  links.forEach(a => a.classList.toggle('ativo', a === novo));
  pilulaNav(novo);
}
window.addEventListener('scroll', marcarSecao, { passive: true });
window.addEventListener('resize', () => { pilulaAbas(abaAtiva()); pilulaNav(linkAtivo); });
document.fonts.ready.then(() => { pilulaAbas(abaAtiva()); marcarSecao(); });

// Entrada em cascata conforme os blocos aparecem na tela
if (!calmo && 'IntersectionObserver' in window) {
  const grupos = ['.hero-texto > *', '.faixa > h2', '.robo, .robo li', '.projeto', '.extra', '.passos li', '.sobre > img, .sobre > div > *', '.contato > *'];
  const observador = new IntersectionObserver(entradas => {
    entradas.filter(e => e.isIntersecting).forEach((e, i) => {
      e.target.style.setProperty('--i', i);
      e.target.classList.add('entrou');
      observador.unobserve(e.target);
    });
  }, { threshold: 0.05 });
  document.querySelectorAll(grupos.join(',')).forEach(el => { el.classList.add('sobe'); observador.observe(el); });
}

// iPhone 3D: acompanha o mouse ou o dedo e balança de leve quando está parado
const palco = document.getElementById('palco');
const iphone = document.getElementById('iphone');
if (!calmo) {
  let alvo = null, rx = 4, ry = -24, visivel = true;
  const mira = e => {
    const r = palco.getBoundingClientRect();
    const x = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / (r.width * 1.2)));
    const y = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / (r.height * 0.8)));
    alvo = { rx: -y * 9, ry: x * 24 };
  };
  const solta = () => { alvo = null; };
  document.getElementById('inicio').addEventListener('pointermove', mira, { passive: true });
  document.getElementById('inicio').addEventListener('pointerleave', solta);
  ['pointerup', 'pointercancel'].forEach(n => window.addEventListener(n, e => { if (e.pointerType !== 'mouse') solta(); }));
  if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { visivel = e.isIntersecting; }).observe(palco);
  const quadro = t => {
    if (visivel) {
      const meta = alvo || { rx: 4 + Math.sin(t / 1900) * 2, ry: -22 + Math.sin(t / 2600) * 10 };
      rx += (meta.rx - rx) * 0.07;
      ry += (meta.ry - ry) * 0.07;
      iphone.style.setProperty('--rx', rx.toFixed(2) + 'deg');
      iphone.style.setProperty('--ry', ry.toFixed(2) + 'deg');
      iphone.style.translate = `0 ${(Math.sin(t / 1500) * 6).toFixed(1)}px`;
    }
    requestAnimationFrame(quadro);
  };
  requestAnimationFrame(quadro);
}
