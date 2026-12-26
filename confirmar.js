const form = document.querySelector('.form-confirmacao');
const resultado = document.getElementById('rsvp-resultado');
const avisoAcompanhantes = document.getElementById('rsvp-acompanhante');
const sim = document.getElementById('sim');
const grupo = document.getElementById('grupo-acompanhante');
const lista = document.getElementById('lista-acompanhantes');
const adicionar = document.getElementById('adicionar-acompanhante');
const modelo = document.getElementById('modelo-acompanhante');
const limiteAviso = document.getElementById('limite-acompanhantes');
const LIMITE_ACOMPANHANTES = 4;
const MARCA_CRIANCA = ' (criança menor de 11 anos)';
let proximoId = 0;

function atualizarLimite() {
  const n = lista.childElementCount;
  const cheio = n >= LIMITE_ACOMPANHANTES;
  adicionar.disabled = !sim.checked || cheio;
  limiteAviso.textContent = cheio
    ? 'Limite de 4 acompanhantes atingido. Remova um para adicionar outro.'
    : n + ' de 4 acompanhantes. Máximo de 4 por convidado.';
}

function renumerar() {
  [...lista.children].forEach((linha, i) => {
    linha.querySelector('label').textContent = 'Nome do acompanhante ' + (i + 1);
    linha.querySelector('.label-tipo-acompanhante').textContent = 'É criança? (menor de 11 anos)';
    linha.querySelector('button').setAttribute('aria-label', 'Remover acompanhante ' + (i + 1));
  });
  atualizarLimite();
}

function atualizarAcompanhantes() {
  grupo.hidden = !sim.checked;
  if (!sim.checked) lista.replaceChildren();
  atualizarLimite();
}

adicionar.addEventListener('click', () => {
  if (!sim.checked || lista.childElementCount >= LIMITE_ACOMPANHANTES) return;
  const linha = modelo.content.firstElementChild.cloneNode(true);
  const input = linha.querySelector('input');
  input.required = true;
  input.minLength = 2;
  input.id = 'acompanhante-' + (++proximoId);
  linha.querySelector('label').htmlFor = input.id;
  const campoTipo = document.createElement('fieldset');
  campoTipo.className = 'campo-grupo tipo-acompanhante';
  const labelTipo = document.createElement('legend');
  labelTipo.className = 'campo-label label-tipo-acompanhante';
  const opcoes = document.createElement('div');
  opcoes.className = 'radio-group';
  const nomeGrupo = input.id + '-tipo';
  function validarNome() {
    const crianca = opcoes.querySelector('input:checked')?.value === 'crianca';
    const limite = crianca ? 100 - MARCA_CRIANCA.length : 100;
    input.setCustomValidity(input.value.trim().length > limite ? 'Use até ' + limite + ' caracteres para o nome deste acompanhante.' : '');
  }
  for (const [valor, rotulo] of [['crianca', 'Sim'], ['nao', 'Não']]) {
    const rotuloOpcao = document.createElement('label');
    rotuloOpcao.className = 'radio-option';
    const opcao = document.createElement('input');
    opcao.type = 'radio';
    opcao.name = nomeGrupo;
    opcao.value = valor;
    opcao.required = true;
    opcao.addEventListener('change', validarNome);
    const indicador = document.createElement('span');
    indicador.className = 'radio-custom';
    indicador.setAttribute('aria-hidden', 'true');
    const texto = document.createElement('span');
    texto.className = 'radio-texto';
    texto.textContent = rotulo;
    rotuloOpcao.append(opcao, indicador, texto);
    opcoes.append(rotuloOpcao);
  }
  input.addEventListener('input', validarNome);
  campoTipo.append(labelTipo, opcoes);
  linha.append(campoTipo);
  linha.querySelector('button').addEventListener('click', () => {
    const vizinho = linha.nextElementSibling || linha.previousElementSibling;
    linha.remove();
    renumerar();
    (vizinho?.querySelector('input') || adicionar).focus();
  });
  lista.append(linha);
  renumerar();
  input.focus();
});

for (const radio of form.querySelectorAll('input[name="vai_comparecer"]')) {
  radio.addEventListener('change', atualizarAcompanhantes);
}
window.addEventListener('pageshow', atualizarAcompanhantes);
atualizarAcompanhantes();

const enviar = document.getElementById('btnEnviar');
const erro = document.getElementById('rsvp-erro');
const api = 'https://convite-rsvp-administracao.fragrantmeter64.chatgpt.site/api/rsvp';
let pending = false;
let lastAttempt = null;
const encerrado = document.getElementById('rsvp-prazo-encerrado');
const prazo = Date.parse('2027-03-31T00:00:00-03:00');
let prazoFechado = false;
let relogioServidor = null;
let estadoConsultado = false;
function mostrarEncerramento() {
  prazoFechado = true;
  if (!resultado.hidden) return; // Mantenha a confirmação já recebida à vista.
  form.hidden = true;
  document.querySelector('.form-intro').hidden = true;
  if (encerrado) {
    encerrado.hidden = false;
    encerrado.focus();
  }
  enviar.disabled = true;
}
function horarioAtual() {
  return relogioServidor ? relogioServidor.now + (performance.now() - relogioServidor.recebido) : Date.now();
}
function conferirPrazo() {
  if (prazoFechado || horarioAtual() >= prazo) {
    if (!prazoFechado) mostrarEncerramento();
    return true;
  }
  return false;
}
async function consultarPrazo() {
  try {
    const res = await fetch(api + '/status', {cache:'no-store',signal:AbortSignal.timeout(6000)});
    if (!res.ok) throw new Error('Status indisponível');
    const info = await res.json();
    if (info.ok !== true || !Number.isFinite(info.now) || info.deadline !== prazo) throw new Error('Status inválido');
    relogioServidor = {now: info.now, recebido: performance.now()};
    if (info.closed) mostrarEncerramento();
  } catch {}
  estadoConsultado = true;
  conferirPrazo();
}
consultarPrazo();
setInterval(() => { if (estadoConsultado) conferirPrazo(); }, 1000);
window.addEventListener('pageshow', consultarPrazo);

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (pending || conferirPrazo()) return;
  erro.hidden = true;
  const fields = new FormData(form);
  // O painel existente recebe uma lista de nomes. Anexe a indicação ao nome
  // para que ela também apareça na lista da organização, sem pedir data de nascimento.
  const acompanhantes = sim.checked ? [...lista.children].map(linha => {
    const nome = linha.querySelector('input').value.trim();
    return nome + (linha.querySelector('.tipo-acompanhante input:checked')?.value === 'crianca' ? MARCA_CRIANCA : '');
  }) : [];
  const data = {nome:fields.get('nome').trim(),telefone:fields.get('telefone').trim(),
    presenca:fields.get('vai_comparecer'),acompanhantes,website:fields.get('website')};
  const snapshot = JSON.stringify(data);
  if (lastAttempt?.snapshot !== snapshot) lastAttempt = {snapshot,id:crypto.randomUUID()};
  const status = enviar.querySelector('.btn-texto');
  pending = true;
  enviar.disabled = true;
  status.textContent = 'Salvando…';
  try {
    const response = await fetch(api, {method:'POST', headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,id:lastAttempt.id}),signal:AbortSignal.timeout(20000)});
    if (response.status === 410) { mostrarEncerramento(); return; }
    if (!response.ok) throw new Error(response.status === 422 ? 'Confira o nome, o telefone e os nomes dos acompanhantes.' : 'Não consegui salvar sua resposta. Tente de novo.');
    if (!(await response.json()).ok) throw new Error('Não consegui salvar sua resposta. Tente de novo.');
    const n = acompanhantes.length;
    avisoAcompanhantes.hidden = !n;
    avisoAcompanhantes.textContent = n === 1 ? '1 acompanhante incluído.' : n + ' acompanhantes incluídos.';
    form.reset();
    atualizarAcompanhantes();
    form.hidden = true;
    document.querySelector('.form-intro').hidden = true;
    resultado.hidden = false;
    resultado.focus();
  } catch (error) {
    erro.textContent = error.message.startsWith('Confira') ? error.message : 'Não consegui salvar sua resposta. Seus dados continuam no formulário. Tente de novo.';
    erro.hidden = false;
  } finally {
    pending = false;
    enviar.disabled = prazoFechado;
    status.textContent = 'Confirmar';
  }
});
enviar.disabled = prazoFechado;
