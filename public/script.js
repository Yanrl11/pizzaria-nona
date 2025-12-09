/* ========= CUPOM 10% OFF (CPF + 24h + WhatsApp) ========= */
const formCupom = document.getElementById('form-cupom');
const cupomMsg = document.getElementById('cupom-msg');

if (formCupom) {
  formCupom.addEventListener('submit', function (event) {
    event.preventDefault();

    const nome = formCupom.nomeCupom.value.trim();
    const cpf = formCupom.cpfCupom.value.trim();
    const email = formCupom.emailCupom.value.trim();
    const whats = formCupom.whatsCupom.value.trim();

    if (!nome || !cpf || !email || !whats) {
      cupomMsg.textContent = '⚠️ Preencha todos os campos corretamente.';
      cupomMsg.style.color = 'red';
      return;
    }

    // Histórico de cupons no navegador
    let historico = JSON.parse(localStorage.getItem('historicoCupons')) || [];

    const agora = new Date().getTime();
    const limite24h = 24 * 60 * 60 * 1000;

    const jaUsou = historico.find((item) => item.cpf === cpf);

    if (jaUsou && agora - jaUsou.data < limite24h) {
      cupomMsg.textContent =
        '⏳ Este CPF já gerou um cupom nas últimas 24 horas. Tente novamente amanhã.';
      cupomMsg.style.color = 'red';
      return;
    }

    // Gera código de cupom
    const codigoCupom = 'NONNA10-' + Math.floor(Math.random() * 10000);

    // Remove registros antigos do CPF e salva o novo
    historico = historico.filter((item) => item.cpf !== cpf);
    historico.push({
      nome: nome,
      cpf: cpf,
      data: agora,
      codigo: codigoCupom
    });

    localStorage.setItem('historicoCupons', JSON.stringify(historico));

    cupomMsg.textContent =
      '✅ Cupom gerado com sucesso! Código: ' +
      codigoCupom +
      ' (válido para o primeiro pedido deste CPF).';
    cupomMsg.style.color = 'green';

    // Envio para WhatsApp
    const mensagemWhats =
      `Olá ${nome}! Seu cupom de 10% OFF da Pizzaria da Nona é: ${codigoCupom} ✅` +
      `%0A%0AVálido apenas para o primeiro pedido por este CPF.` +
      `%0ANão é acumulativo com outras promoções.` +
      `%0A%0AQualquer dúvida é só chamar! 🍕`;

    const numeroEmpresa = '5551999999999'; // 🔴 TROQUE PELO SEU NÚMERO

    window.open(
      `https://wa.me/${numeroEmpresa}?text=${mensagemWhats}`,
      '_blank'
    );

    formCupom.reset();
  });
}

/* ========= FORMULÁRIO DE SUGESTÕES / OPINIÕES / RECLAMAÇÕES ========= */
const formPedido = document.getElementById('form-pedido');
const pedidoMsg = document.getElementById('pedido-msg');

if (formPedido) {
  formPedido.addEventListener('submit', function (event) {
    event.preventDefault();
    pedidoMsg.textContent =
      'Pedido recebido! Logo entraremos em contato. Se preferir, clique no balão do WhatsApp no canto inferior direito para mais informações sobre o andamento do seu pedido.';
    pedidoMsg.style.color = '#155724';
    formPedido.reset();
  });
}

/* ========= ANIMAÇÃO AO ROLAR A TELA ========= */
const elementosAnimar = document.querySelectorAll('.animar');

function animarScroll() {
  const topoJanela = window.innerHeight * 0.85;

  elementosAnimar.forEach((elemento) => {
    const topoElemento = elemento.getBoundingClientRect().top;

    if (topoElemento < topoJanela) {
      elemento.classList.add('ativo');
    }
  });
}

window.addEventListener('scroll', animarScroll);
animarScroll();

/* ========= CARRINHO + CONFIGURAÇÃO DE PIZZA ========= */
let carrinho = [];
const desconto = 0.10; // 10%
const TAXA_ENTREGA = 10.0; // até 5km R$ 10
let pizzaAtual = null; // { nome, precoBase }

/* ----- POPUPS (config e carrinho) ----- */
function abrirCarrinho() {
  document.getElementById('popup-carrinho').style.display = 'flex';
}

function fecharCarrinho() {
  document.getElementById('popup-carrinho').style.display = 'none';
}

function continuarComprando() {
  fecharCarrinho();
  const cardapio = document.getElementById('cardapio');
  if (cardapio) {
    cardapio.scrollIntoView({ behavior: 'smooth' });
  }
}

/* ----- CONFIGURAÇÃO DE PIZZA (tamanho, bordas, adicionais) ----- */
function configurarPizza(nome, precoBase) {
  pizzaAtual = { nome, precoBase };

  const titulo = document.getElementById('configTitulo');
  const desc = document.getElementById('configDescricao');
  const selectTamanho = document.getElementById('configTamanho');
  const bordas = document.querySelectorAll('.config-borda');
  const adicionais = document.querySelectorAll('.config-adicional');

  if (!titulo || !desc || !selectTamanho) return;

  titulo.textContent = `Montar ${nome}`;
  desc.textContent = 'Selecione o tamanho, borda e adicionais:';

  // Reset
  selectTamanho.value = 'M';
  bordas.forEach((b) => (b.checked = false));
  adicionais.forEach((a) => (a.checked = false));

  atualizarResumoConfig();

  document.getElementById('popup-config').style.display = 'flex';
}

function fecharConfig() {
  document.getElementById('popup-config').style.display = 'none';
}

function obterConfigAtual() {
  if (!pizzaAtual) return null;

  const selectTamanho = document.getElementById('configTamanho');
  const bordasMarcadas = Array.from(
    document.querySelectorAll('.config-borda:checked')
  ).map((b) => b.value);

  const adicionaisMarcados = Array.from(
    document.querySelectorAll('.config-adicional:checked')
  ).map((a) => a.value);

  let fator = 1;
  let descTamanho = '';

  if (selectTamanho.value === 'P') {
    fator = 0.5;
    descTamanho = 'Pequena';
  } else if (selectTamanho.value === 'M') {
    fator = 1;
    descTamanho = 'Média';
  } else {
    fator = 2;
    descTamanho = 'Grande';
  }

  const precoBase = pizzaAtual.precoBase * fator;
  const extrasCount = bordasMarcadas.length + adicionaisMarcados.length;
  const valorExtras = extrasCount * 8.0;
  const totalItem = precoBase + valorExtras;

  return {
    tamanho: descTamanho,
    precoUnitario: totalItem,
    bordas: bordasMarcadas,
    adicionais: adicionaisMarcados,
    precoBase: precoBase,
    valorExtras: valorExtras
  };
}

function atualizarResumoConfig() {
  const config = obterConfigAtual();
  if (!config) return;

  const resumo = document.getElementById('configResumo');
  resumo.textContent =
    `Tamanho: ${config.tamanho} | Bordas: ${config.bordas.length} | Adicionais: ${config.adicionais.length} | ` +
    `Valor: R$ ${config.precoUnitario.toFixed(2).replace('.', ',')}`;
}

const selectTamanho = document.getElementById('configTamanho');
if (selectTamanho) {
  selectTamanho.addEventListener('change', atualizarResumoConfig);
}
document.querySelectorAll('.config-borda').forEach((b) =>
  b.addEventListener('change', atualizarResumoConfig)
);
document.querySelectorAll('.config-adicional').forEach((a) =>
  a.addEventListener('change', atualizarResumoConfig)
);

function confirmarConfiguracao() {
  const config = obterConfigAtual();
  if (!pizzaAtual || !config) return;

  const item = {
    nome: pizzaAtual.nome,
    tamanho: config.tamanho,
    preco: config.precoUnitario,
    qtd: 1,
    bordas: config.bordas,
    adicionais: config.adicionais
  };

  carrinho.push(item);
  fecharConfig();
  atualizarCarrinho();
  abrirCarrinho();
}

/* ----- ATUALIZAÇÃO DO CARRINHO ----- */
function atualizarCarrinho() {
  const lista = document.getElementById('lista-carrinho');
  const subtotalSpan = document.getElementById('subtotal');
  const taxaSpan = document.getElementById('taxa-entrega');
  const totalSpan = document.getElementById('total');

  if (!lista || !subtotalSpan || !taxaSpan || !totalSpan) return;

  lista.innerHTML = '';
  let subtotal = 0;

  carrinho.forEach((item, index) => {
    const li = document.createElement('li');

    const detalhes = [];

    if (item.tamanho) detalhes.push(item.tamanho);
    if (item.bordas && item.bordas.length > 0)
      detalhes.push('Borda(s): ' + item.bordas.join(', '));
    if (item.adicionais && item.adicionais.length > 0)
      detalhes.push('Adicionais: ' + item.adicionais.join(', '));

    const extrasText =
      detalhes.length > 0
        ? `<br><small>${detalhes.join(' | ')}</small>`
        : '';

    const precoTexto = item.preco.toFixed(2).replace('.', ',');

    li.innerHTML = `
      <div>
        <strong>${item.nome}</strong> (${item.qtd}x) - R$ ${precoTexto}
        ${extrasText}
      </div>
      <div class="qtd-controle">
        <button onclick="diminuirQtd(${index})">−</button>
        <span>${item.qtd}</span>
        <button onclick="aumentarQtd(${index})">＋</button>
      </div>
    `;
    lista.appendChild(li);

    subtotal += item.preco * item.qtd;
  });

  // Tipo de entrega
  let taxaEntrega = 0;
  const entregaSelecionada = document.querySelector(
    'input[name="tipoEntrega"]:checked'
  );
  if (entregaSelecionada && entregaSelecionada.value === 'entrega') {
    taxaEntrega = TAXA_ENTREGA;
  }

  const totalBruto = subtotal + taxaEntrega;
  const totalComDesconto = totalBruto - totalBruto * desconto;

  subtotalSpan.textContent = subtotal.toFixed(2).replace('.', ',');
  taxaSpan.textContent = taxaEntrega.toFixed(2).replace('.', ',');
  totalSpan.textContent = totalComDesconto.toFixed(2).replace('.', ',');
}

function aumentarQtd(index) {
  carrinho[index].qtd++;
  atualizarCarrinho();
}

function diminuirQtd(index) {
  if (carrinho[index].qtd > 1) {
    carrinho[index].qtd--;
  } else {
    carrinho.splice(index, 1);
  }
  atualizarCarrinho();
}

function limparCarrinho() {
  carrinho = [];
  atualizarCarrinho();
}

/* ----- FINALIZAR PEDIDO (WhatsApp + Pix / Entrega / Observação) ----- */
function finalizarPedido() {
  const nome = document.getElementById('nomeCliente').value.trim();
  const cpf = document.getElementById('cpfCliente').value.trim();
  const observacao = document.getElementById('observacaoPedido').value.trim();
  const entregaSelecionada = document.querySelector(
    'input[name="tipoEntrega"]:checked'
  );
  const pagamentoSelecionado = document.querySelector(
    'input[name="tipoPagamento"]:checked'
  );

  if (!nome || !cpf) {
    alert('Por favor, preencha seu nome e CPF.');
    return;
  }

  if (!entregaSelecionada || !pagamentoSelecionado) {
    alert('Selecione o tipo de entrega e a forma de pagamento.');
    return;
  }

  if (carrinho.length === 0) {
    alert('Seu carrinho está vazio.');
    return;
  }

  // Recalcula subtotal e totais
  let subtotal = 0;
  carrinho.forEach((item) => {
    subtotal += item.preco * item.qtd;
  });

  let taxaEntrega = 0;
  if (entregaSelecionada.value === 'entrega') {
    taxaEntrega = TAXA_ENTREGA;
  }

  const totalBruto = subtotal + taxaEntrega;
  const totalComDesconto = totalBruto - totalBruto * desconto;

  let mensagem = `Pedido de: ${nome}%0ACPF: ${cpf}%0A`;
  mensagem += `Entrega: ${
    entregaSelecionada.value === 'entrega'
      ? 'Entrega até 5km (R$ 10,00)'
      : 'Retirar no balcão (Grátis)'
  }%0A`;
  mensagem += `Pagamento: ${
    pagamentoSelecionado.value === 'pix' ? 'Pix' : 'Pagar na entrega'
  }%0A%0AItens do pedido:%0A`;

  carrinho.forEach((item) => {
    const subtotalItem = item.preco * item.qtd;

    mensagem += `- ${item.nome} (${item.qtd}x`;
    if (item.tamanho) mensagem += ` - ${item.tamanho}`;
    if (item.bordas && item.bordas.length > 0)
      mensagem += ` - Borda(s): ${item.bordas.join(', ')}`;
    if (item.adicionais && item.adicionais.length > 0)
      mensagem += ` - Adicionais: ${item.adicionais.join(', ')}`;
    mensagem += `) → R$ ${subtotalItem
      .toFixed(2)
      .replace('.', ',')}%0A`;
  });

  mensagem += `%0ASubtotal: R$ ${subtotal.toFixed(2).replace('.', ',')}`;
  mensagem += `%0ATaxa de entrega: R$ ${taxaEntrega
    .toFixed(2)
    .replace('.', ',')}`;
  mensagem += `%0A✅ Total com 10% OFF: R$ ${totalComDesconto
    .toFixed(2)
    .replace('.', ',')}`;

  if (observacao) {
    mensagem += `%0A%0AObservações: ${observacao}`;
  }

  if (pagamentoSelecionado.value === 'pix') {
    mensagem += `%0A%0AForma de pagamento: Pix (enviar comprovante após o pagamento).`;
  } else {
    mensagem += `%0A%0AForma de pagamento: na entrega.`;
  }

  const numeroWhats = '5551999999999'; // 🔴 TROQUE PELO SEU NÚMERO

  window.open(
    'https://wa.me/' + numeroWhats + '?text=' + mensagem,
    '_blank'
  );
}

/* ========= AVALIAÇÃO COM ESTRELAS (0 A 5 COM MEIA) ========= */
const estrelas = document.querySelectorAll("#estrelas span");
const notaTexto = document.getElementById("notaSelecionada");
let notaAtual = 0;

if (estrelas.length > 0) {
  estrelas.forEach((estrela) => {
    estrela.addEventListener("click", () => {
      notaAtual = parseFloat(estrela.dataset.valor);
      notaTexto.textContent = notaAtual.toFixed(1);
      atualizarEstrelas();
      localStorage.setItem("avaliacaoCliente", notaAtual);
    });
  });
}

function atualizarEstrelas() {
  estrelas.forEach((estrela) => {
    const valor = parseFloat(estrela.dataset.valor);
    if (valor <= notaAtual) {
      estrela.classList.add("ativa");
    } else {
      estrela.classList.remove("ativa");
    }
  });
}

function enviarAvaliacao() {
  const comentario = document.getElementById("comentarioAvaliacao").value.trim();

  if (notaAtual === 0) {
    alert("Por favor, selecione uma nota antes de enviar.");
    return;
  }

  alert("✅ Obrigado pela sua avaliação!");

  // Envio opcional junto ao pedido
  const avaliacaoMsg =
    `Avaliação do cliente: ${notaAtual} estrelas` +
    (comentario ? `%0AComentário: ${comentario}` : "");

  console.log("Avaliação salva:", avaliacaoMsg);

  document.getElementById("comentarioAvaliacao").value = "";
}