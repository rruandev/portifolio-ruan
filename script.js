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
