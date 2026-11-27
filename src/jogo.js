"use strict";
/* ==================================================================
   COCOTA CRUZA A RUA  -  jogo.js  (a lógica principal do jogo)

   Como ler este arquivo: ele está dividido em 12 SEÇÕES numeradas.
   Cada seção resolve um pedaço do jogo (imagens, sons, teclado,
   galinha, carros, pontuação, telas...). Leia de cima para baixo.

   Tecnologia: HTML + JavaScript puro + <canvas> (sem bibliotecas),
   por isso o jogo roda com duplo clique em index.html, sem internet.
   ================================================================== */


/* ==================================================================
   SEÇÃO 1 - CONFIGURAÇÕES
   Números e nomes que o jogo inteiro usa. Mudar aqui muda o jogo todo.
   ================================================================== */

// Tamanho da "tela" do jogo (o navegador depois ajusta ao tamanho da janela)
const LARGURA = 1200;
const ALTURA = 600;
const ALTURA_PAINEL = 77;   // faixa escura do topo com pontos, vidas e tempo
const ALTURA_RUA = 523;     // altura da imagem da estrada

// A estrada tem 6 faixas. Estas são as linhas (em pixels) que separam cada uma.
const BORDAS_FAIXAS = [44.7, 116.3, 188.7, 262.8, 333.5, 406, 478.4].map(v => v + ALTURA_PAINEL);
const CENTROS_FAIXAS = [];   // altura do "meio" de cada faixa (onde os carros andam)
for (let i = 0; i < 6; i++) {
  CENTROS_FAIXAS.push((BORDAS_FAIXAS[i] + BORDAS_FAIXAS[i + 1]) / 2);
}

const Y_INICIAL = 567;                      // onde a galinha começa (calçada de baixo)
const Y_CHEGADA = BORDAS_FAIXAS[0] - 3;     // passou daqui = chegou na calçada de cima
const Y_PINTINHO = ALTURA_PAINEL + 24;      // altura onde o pintinho espera

// Galinha
const VEL_GALINHA = 240;        // pixels por segundo
const TAMANHO_GALINHA = 58;     // tamanho do desenho
const CAIXA_GALINHA = 30;       // "caixa de colisão" (menor que o desenho, para ser justo)

// Regras de vida e pontos
const VIDAS_INICIAIS = 3;
const VIDAS_MAXIMAS = 5;
const PONTOS_FAIXA = 10;        // ao pisar numa faixa nova pela primeira vez
const PONTOS_MILHO = 50;
const PONTOS_OVO = 200;
const PONTOS_TRAVESSIA = 100;   // multiplicado pelo número da fase
const PONTOS_POR_SEGUNDO = 5;   // bônus de tempo que sobrou
const PONTOS_PERFEITO = 150;    // fase sem bater em nada

// Trânsito
const VEL_BASE_FAIXAS = [115, 150, 125, 140, 105, 160];  // velocidade de cada faixa
const VOLTA = LARGURA + 440;    // "pista circular" invisível: o carro sai de um lado e volta pelo outro
const MARGEM = 220;
const FOLGA_MINIMA = 115;       // espaço mínimo entre dois veículos (a galinha sempre cabe)

const FONTE = '"Trebuchet MS", "Segoe UI", Verdana, sans-serif';
const COR = {
  painel: "#1f2d36", amarelo: "#ffd23f", vermelho: "#e23030",
  creme: "#fff8e1", tinta: "#2b2b2b", contorno: "#3a3a3a", cinza: "#8fa3ad"
};

// Tipos de veículo: nome da imagem + tamanho desenhado + caixa de colisão
const CARROS = ["carro-1", "carro-2", "carro-3", "carro-4", "carro-5",
                "carro-6", "carro-7", "carro-8", "carro-9", "carro-10"];
const ONIBUS = ["onibus-1", "onibus-2"];
const TAM_CARRO = { w: 100, h: 54, caixaW: 88, caixaH: 38 };
const TAM_ONIBUS = { w: 190, h: 52, caixaW: 176, caixaH: 36 };


/* ==================================================================
   SEÇÃO 2 - IMAGENS E SONS
   Carregamos tudo ANTES de começar, para não aparecer nada faltando.
   ================================================================== */

const canvas = document.getElementById("tela");
const ctx = canvas.getContext("2d");

const NOMES_IMAGENS = ["estrada", "galinha-1", "galinha-2", "pintinho", "milho",
  "ovo-dourado", "coracao", ...CARROS, ...ONIBUS];
const imagens = {};

// nome : [arquivo, volume de 0 a 1, repetir?]
const LISTA_SONS = {
  trilha:   ["assets/sons/trilha.mp3",   0.30, true],
  colidiu:  ["assets/sons/colidiu.mp3",  0.90, false],
  pontos:   ["assets/sons/pontos.wav",   0.80, false],
  pulo:     ["assets/sons/pulo.wav",     0.35, false],
  bonus:    ["assets/sons/bonus.wav",    0.60, false],
  vida:     ["assets/sons/vida.wav",     0.70, false],
  fase:     ["assets/sons/fase.wav",     0.70, false],
  gameover: ["assets/sons/gameover.wav", 0.70, false],
  vitoria:  ["assets/sons/vitoria.wav",  0.70, false],
  cacarejo: ["assets/sons/cacarejo.wav", 0.60, false],
  trovao:   ["assets/sons/trovao.wav",   0.80, false],
  chuva:    ["assets/sons/chuva.wav",    0.22, true]
};
const sons = {};
let mudo = false;

function carregarTudo(aoTerminar) {
  let faltam = NOMES_IMAGENS.length;
  const erros = [];
  NOMES_IMAGENS.forEach(nome => {
    const img = new Image();
    img.onload = () => { if (--faltam === 0) terminou(); };
    img.onerror = () => { erros.push(nome); if (--faltam === 0) terminou(); };
    img.src = "assets/img/" + nome + ".png";
    imagens[nome] = img;
  });
  Object.keys(LISTA_SONS).forEach(nome => {
    const [arquivo, volume, repetir] = LISTA_SONS[nome];
    const audio = new Audio(arquivo);
    audio.volume = volume;
    audio.loop = repetir;
    sons[nome] = audio;
  });
  function terminou() {
    if (erros.length) {
      jogo.erroCarregamento = "Não achei estas imagens: " + erros.join(", ") +
        ". Confira se a pasta 'assets' está junto do index.html.";
    }
    aoTerminar();
  }
}

function tocar(nome) {
  const som = sons[nome];
  if (!som || mudo) return;
  try { som.currentTime = 0; som.play().catch(() => {}); } catch (e) { /* sem som, tudo bem */ }
}
function parar(nome) {
  const som = sons[nome];
  if (!som) return;
  som.pause();
  try { som.currentTime = 0; } catch (e) { /* ok */ }
}
function alternarSom() {
  mudo = !mudo;
  Object.values(sons).forEach(s => { s.muted = mudo; });
  // Atualiza o botão de som da tela de toque (celular/tablet)
  const botao = document.getElementById("btn-som");
  if (botao) {
    botao.textContent = mudo ? "🔇" : "♪";
    botao.setAttribute("aria-pressed", String(mudo));
  }
}


/* ==================================================================
   SEÇÃO 3 - TECLADO E TOQUE (controles)
   ================================================================== */

const teclas = {};   // guarda quais teclas estão apertadas agora

window.addEventListener("keydown", e => {
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
    e.preventDefault();   // impede a página de "rolar" com as setas
  }
  if (e.repeat) return;
  teclas[e.code] = true;

  if (e.code === "Enter" || e.code === "Space") confirmar();
  if (e.code === "KeyP" || e.code === "Escape") alternarPausa();
  if (e.code === "KeyM") alternarSom();
  if (e.code === "KeyR") reiniciarDaPausa();
});
window.addEventListener("keyup", e => { teclas[e.code] = false; });
// Se a janela perder o foco, soltamos todas as teclas (evita a galinha 'andar sozinha')
window.addEventListener("blur", () => { Object.keys(teclas).forEach(k => { teclas[k] = false; }); });

// Se o jogador trocar de aba, o jogo pausa sozinho
document.addEventListener("visibilitychange", () => {
  if (document.hidden && jogo.estado === "jogando") alternarPausa();
});

// Toque na tela (celular/tablet): botões na tela imitam o teclado
document.querySelectorAll("[data-tecla]").forEach(botao => {
  const cod = botao.dataset.tecla;
  const apertar = e => { e.preventDefault(); teclas[cod] = true; };
  const soltar = e => { e.preventDefault(); teclas[cod] = false; };
  botao.addEventListener("pointerdown", apertar);
  botao.addEventListener("pointerup", soltar);
  botao.addEventListener("pointerleave", soltar);
  botao.addEventListener("pointercancel", soltar);
});
document.getElementById("btn-pausa").addEventListener("click", alternarPausa);
document.getElementById("btn-som").addEventListener("click", alternarSom);
canvas.addEventListener("pointerdown", () => { confirmar(); });
if ("ontouchstart" in window || (window.matchMedia && matchMedia("(pointer: coarse)").matches)) {
  document.getElementById("controles-toque").hidden = false;
}


/* ==================================================================
   SEÇÃO 4 - O ESTADO DO JOGO
   "estado" diz em que tela estamos. O jogo é uma máquina de estados:
   carregando -> menu -> cartao (história) -> jogando -> ... -> cartao
   ================================================================== */

const jogo = {
  estado: "carregando",   // carregando | menu | cartao | jogando | pausado | morrendo | resgate
  faseIndex: 0,
  salvos: 0,              // quantos pintinhos já foram resgatados
  pontos: 0, pontosExibidos: 0, pontosFase: 0,
  vidas: VIDAS_INICIAIS,
  tempoRestante: 0,
  contagem: 0,            // contagem "Prepare-se... VAI!"
  progressoMax: 0,        // faixa mais distante alcançada na fase
  bateuNaFase: false,
  milhosFase: 0,
  recorde: lerRecorde(),
  cartao: null,
  tempoMorte: 0, tempoResgate: 0,
  tremor: 0, relampago: 0, proximoRelampago: 6,
  relogio: 0,             // segundos desde que a página abriu (usado em animações)
  erroCarregamento: ""
};

function lerRecorde() {
  try { return parseInt(localStorage.getItem("cocota_recorde") || "0", 10) || 0; }
  catch (e) { return 0; }
}
function salvarRecorde() {
  try { localStorage.setItem("cocota_recorde", String(jogo.recorde)); } catch (e) { /* ok */ }
}

// Objetos do jogo (listas que mudam a cada fase)
let faixas = [];        // as 6 faixas de trânsito, cada uma com seus veículos
let itens = [];         // milhos e ovos dourados espalhados pela pista
let pintinho = { x: 600 };   // o pintinho que espera na calçada de cima
let particulas = [];    // penas, corações, brilhos
let textosFlutuantes = [];   // "+50", "+100"...
let gotas = [];         // chuva

const galinha = {
  x: LARGURA / 2, y: Y_INICIAL,
  angulo: 0,            // para onde ela olha (0 = para cima)
  frame: 0, animacao: 0, andando: false,
  invencivel: 0, visivel: true
};

function faseAtual() { return FASES[jogo.faseIndex]; }


/* ==================================================================
   SEÇÃO 5 - TRÂNSITO (carros e ônibus)
   Cada faixa tem uma velocidade e uma direção. Os veículos andam em
   uma "pista circular" invisível: quando saem pela esquerda, voltam
   pela direita. Assim nunca acabam e nunca ficam colados um no outro.
   ================================================================== */

function sortear(lista) { return lista[Math.floor(Math.random() * lista.length)]; }
function entre(a, b) { return a + Math.random() * (b - a); }

function criarVeiculo(fase) {
  const ehOnibus = Math.random() < fase.chanceOnibus;
  const tam = ehOnibus ? TAM_ONIBUS : TAM_CARRO;
  return { nome: sortear(ehOnibus ? ONIBUS : CARROS), ...tam, pos: 0 };
}

function criarTransito(fase) {
  const lista = [];
  for (let i = 0; i < 6; i++) {
    // As 3 faixas de cima vão para a esquerda; as 3 de baixo, para a direita
    const direcao = i < 3 ? -1 : 1;
    const velocidade = VEL_BASE_FAIXAS[i] * fase.velocidade * entre(0.9, 1.1);
    const veiculos = [];
    for (let k = 0; k < fase.carrosPorFaixa; k++) veiculos.push(criarVeiculo(fase));

    // Divide a pista circular em "fatias" iguais e coloca um veículo em cada uma.
    // O sorteio de posição respeita sempre a folga mínima entre veículos.
    const fatia = VOLTA / veiculos.length;
    const maiorLargura = Math.max(...veiculos.map(v => v.w));
    const folga = Math.max(0, (fatia - maiorLargura - FOLGA_MINIMA) / 2);
    veiculos.forEach((v, k) => { v.pos = k * fatia + fatia / 2 + entre(-folga, folga); });

    lista.push({ y: CENTROS_FAIXAS[i], direcao, velocidade, veiculos });
  }
  return lista;
}

function posicaoX(veiculo) {
  return ((veiculo.pos % VOLTA) + VOLTA) % VOLTA - MARGEM;
}

function atualizarTransito(dt) {
  faixas.forEach(f => {
    f.veiculos.forEach(v => { v.pos += f.direcao * f.velocidade * dt; });
  });
}


/* ==================================================================
   SEÇÃO 6 - PREPARAR A FASE (itens, pintinho, clima)
   ================================================================== */

function prepararFase(indice) {
  jogo.faseIndex = indice;
  const fase = faseAtual();
  faixas = criarTransito(fase);

  // Itens: milhos e ovos em faixas diferentes, sem ficarem juntos
  itens = [];
  const faixasLivres = [0, 1, 2, 3, 4, 5].sort(() => Math.random() - 0.5);
  const quantos = fase.milhos + fase.ovos;
  for (let k = 0; k < quantos; k++) {
    let x, tentativas = 0;
    do {
      x = entre(140, LARGURA - 140);
      tentativas++;
    } while (tentativas < 30 && itens.some(it => Math.abs(it.x - x) < 170));
    itens.push({
      tipo: k < fase.ovos ? "ovo" : "milho",
      x: x,
      y: CENTROS_FAIXAS[faixasLivres[k % 6]],
      fase: Math.random() * 6,   // só para o brilho não ser igual em todos
      coletado: false
    });
  }

  pintinho = { x: entre(160, LARGURA - 160), pulo: 0 };
  reposicionarGalinha();
  particulas = [];
  textosFlutuantes = [];
  gotas = [];
  if (fase.chuva) {
    for (let i = 0; i < 160; i++) {
      gotas.push({ x: Math.random() * LARGURA, y: Math.random() * ALTURA, v: entre(700, 1000) });
    }
  }
  jogo.proximoRelampago = entre(4, 8);
  jogo.relampago = 0;
  jogo.tempoRestante = fase.tempo;
}

function comecarFase() {
  const fase = faseAtual();
  jogo.estado = "jogando";
  jogo.tempoRestante = fase.tempo;
  jogo.contagem = 1.6;
  jogo.progressoMax = 0;
  jogo.bateuNaFase = false;
  jogo.pontosFase = 0;
  jogo.milhosFase = 0;
  reposicionarGalinha();
  galinha.invencivel = 0;
  tocar("cacarejo");
  if (fase.chuva) tocar("chuva");
}

function reposicionarGalinha() {
  galinha.x = LARGURA / 2;
  galinha.y = Y_INICIAL;
  galinha.angulo = 0;
  galinha.visivel = true;
  galinha.andando = false;
}


/* ==================================================================
   SEÇÃO 7 - REGRAS: movimento, colisão, pontos, vidas
   ================================================================== */

function ganharPontos(valor, x, y, cor) {
  jogo.pontos += valor;
  jogo.pontosFase += valor;
  if (x !== undefined) {
    textosFlutuantes.push({ texto: "+" + valor, x: x, y: y, vida: 1.0, cor: cor || "#ffffff" });
  }
}

function faixaDoY(y) {
  // devolve 0..5 se estiver numa faixa, -1 = calçada de cima, 6 = calçada de baixo
  if (y < BORDAS_FAIXAS[0]) return -1;
  for (let i = 0; i < 6; i++) if (y < BORDAS_FAIXAS[i + 1]) return i;
  return 6;
}

function moverGalinha(dt) {
  let dx = 0, dy = 0;
  if (teclas.ArrowLeft || teclas.KeyA) dx -= 1;
  if (teclas.ArrowRight || teclas.KeyD) dx += 1;
  if (teclas.ArrowUp || teclas.KeyW) dy -= 1;
  if (teclas.ArrowDown || teclas.KeyS) dy += 1;

  galinha.andando = (dx !== 0 || dy !== 0);
  if (galinha.andando) {
    const tam = Math.hypot(dx, dy);    // na diagonal, não andar mais rápido
    galinha.x += (dx / tam) * VEL_GALINHA * dt;
    galinha.y += (dy / tam) * VEL_GALINHA * dt;
    girarPara(Math.atan2(dx, -dy), dt);
    galinha.animacao += dt;
    galinha.frame = Math.floor(galinha.animacao / 0.12) % 2;
  }
  // Não deixa a galinha sair da tela
  galinha.x = Math.max(28, Math.min(LARGURA - 28, galinha.x));
  galinha.y = Math.max(ALTURA_PAINEL + 28, Math.min(ALTURA - 30, galinha.y));
}

function girarPara(alvo, dt) {
  let dif = alvo - galinha.angulo;
  while (dif > Math.PI) dif -= Math.PI * 2;
  while (dif < -Math.PI) dif += Math.PI * 2;
  galinha.angulo += dif * Math.min(1, 16 * dt);
}

function colidem(ax, ay, aw, ah, bx, by, bw, bh) {
  return Math.abs(ax - bx) < (aw + bw) / 2 && Math.abs(ay - by) < (ah + bh) / 2;
}

function galinhaFoiAtropelada() {
  for (const f of faixas) {
    for (const v of f.veiculos) {
      if (colidem(galinha.x, galinha.y, CAIXA_GALINHA, CAIXA_GALINHA,
                  posicaoX(v), f.y, v.caixaW, v.caixaH)) return true;
    }
  }
  return false;
}

function coletarItens() {
  itens.forEach(it => {
    if (it.coletado) return;
    if (Math.hypot(galinha.x - it.x, galinha.y - it.y) < 36) {
      it.coletado = true;
      if (it.tipo === "milho") {
        jogo.milhosFase++;
        ganharPontos(PONTOS_MILHO, it.x, it.y - 20, "#ffd23f");
        tocar("bonus");
        explodir(it.x, it.y, "brilho", 8);
      } else {
        if (jogo.vidas < VIDAS_MAXIMAS) jogo.vidas++;
        ganharPontos(PONTOS_OVO, it.x, it.y - 20, "#ffd23f");
        textosFlutuantes.push({ texto: "+1 vida!", x: it.x, y: it.y - 50, vida: 1.3, cor: "#ff7a8a" });
        tocar("vida");
        explodir(it.x, it.y, "coracao", 8);
      }
    }
  });
}

function atualizarJogando(dt) {
  if (jogo.contagem > 0) { jogo.contagem -= dt; return; }   // ainda no "Prepare-se"

  jogo.tempoRestante -= dt;
  if (jogo.tempoRestante <= 0) { perderVida("tempo"); return; }

  moverGalinha(dt);
  if (galinha.invencivel > 0) galinha.invencivel -= dt;

  // Pontos por avançar para uma faixa nova
  const progresso = 6 - faixaDoY(galinha.y);
  if (progresso > jogo.progressoMax && progresso <= 6) {
    jogo.progressoMax = progresso;
    ganharPontos(PONTOS_FAIXA, galinha.x + 30, galinha.y - 24);
    tocar("pulo");
  }

  coletarItens();

  if (galinha.invencivel <= 0 && galinhaFoiAtropelada()) { perderVida("carro"); return; }

  if (galinha.y <= Y_CHEGADA) iniciarResgate();
}

function perderVida(motivo) {
  jogo.vidas--;
  jogo.bateuNaFase = true;
  jogo.estado = "morrendo";
  jogo.tempoMorte = 1.2;
  jogo.tremor = 0.35;
  galinha.visivel = false;
  tocar("colidiu");
  explodir(galinha.x, galinha.y, "pena", 16);
  if (motivo === "tempo") {
    textosFlutuantes.push({ texto: "Tempo esgotado!", x: LARGURA / 2, y: 220, vida: 1.6, cor: "#ff7a8a", grande: true });
  }
}

function atualizarMorrendo(dt) {
  jogo.tempoMorte -= dt;
  if (jogo.tempoMorte > 0) return;
  if (jogo.vidas <= 0) { fimDeJogo(); return; }
  reposicionarGalinha();
  galinha.invencivel = 1.8;          // alguns segundos de proteção ao voltar
  jogo.tempoRestante = Math.max(jogo.tempoRestante, 20);
  jogo.estado = "jogando";
}


/* ==================================================================
   SEÇÃO 8 - RESGATE, FIM DE FASE, FIM DE JOGO
   ================================================================== */

function iniciarResgate() {
  jogo.estado = "resgate";
  jogo.tempoResgate = 1.5;
  galinha.andando = false;
  galinha.invencivel = 0;
  tocar("pontos");
  explodir(pintinho.x, Y_PINTINHO, "coracao", 12);
}

function atualizarResgate(dt) {
  jogo.tempoResgate -= dt;
  // a galinha desliza até o pintinho
  galinha.x += (pintinho.x - galinha.x) * Math.min(1, 6 * dt);
  galinha.y += (Y_PINTINHO + 22 - galinha.y) * Math.min(1, 6 * dt);
  girarPara(0, dt);
  pintinho.pulo += dt;
  if (jogo.tempoResgate <= 0) finalizarFase();
}

function finalizarFase() {
  const fase = faseAtual();
  const numero = jogo.faseIndex + 1;
  const travessia = PONTOS_TRAVESSIA * numero;
  const bonusTempo = Math.max(0, Math.floor(jogo.tempoRestante)) * PONTOS_POR_SEGUNDO;
  const perfeito = jogo.bateuNaFase ? 0 : PONTOS_PERFEITO;
  const doCaminho = jogo.pontosFase;          // faixas + milhos + ovos já somados

  jogo.pontos += travessia + bonusTempo + perfeito;
  jogo.pontosFase += travessia + bonusTempo + perfeito;
  jogo.salvos++;
  parar("chuva");
  tocar("fase");

  abrirCartao({
    titulo: "Fase " + numero + " concluída!",
    corTitulo: "#7bd88f",
    texto: fase.historiaFim,
    imagem: "pintinho",
    rodape: jogo.faseIndex + 1 < FASES.length ? "ENTER: próxima fase" : "ENTER: continuar",
    extra: (x, y, yTopo) => desenharTabela(x, y, yTopo, [
      ["Travessia (" + numero + " x " + PONTOS_TRAVESSIA + ")", "+" + travessia],
      ["Bônus de tempo (" + Math.max(0, Math.floor(jogo.tempoRestante)) + " s)", "+" + bonusTempo],
      [jogo.bateuNaFase ? "Fase perfeita (sem bater)" : "Fase perfeita!", jogo.bateuNaFase ? "—" : "+" + perfeito],
      ["Faixas, milhos e ovos", "+" + doCaminho],
      ["Pontos totais", String(jogo.pontos)]
    ]),
    aoConfirmar: () => {
      if (jogo.faseIndex + 1 >= FASES.length) vitoria();
      else { prepararFase(jogo.faseIndex + 1); mostrarCartaoFase(); }
    }
  });
}

function atualizarRecorde() {
  if (jogo.pontos > jogo.recorde) {
    jogo.recorde = jogo.pontos;
    salvarRecorde();
    return true;
  }
  return false;
}

function fimDeJogo() {
  parar("trilha"); parar("chuva");
  tocar("gameover");
  const novoRecorde = atualizarRecorde();
  abrirCartao({
    titulo: "Fim de jogo",
    corTitulo: "#ff8b8b",
    texto: "A rodovia foi dura demais desta vez... mas a Cocota não desiste! Você chegou até a fase " +
           (jogo.faseIndex + 1) + " de " + FASES.length + " e resgatou " + jogo.salvos + " pintinho(s).",
    imagem: "galinha-1",
    rodape: "ENTER: voltar ao início",
    extra: (x, y, yTopo) => desenharTabela(x, y, yTopo, [
      ["Pontos", String(jogo.pontos)],
      ["Recorde", String(jogo.recorde) + (novoRecorde ? "  NOVO!" : "")]
    ]),
    aoConfirmar: voltarAoMenu
  });
}

function vitoria() {
  parar("trilha"); parar("chuva");
  tocar("vitoria");
  const novoRecorde = atualizarRecorde();
  const estrelas = jogo.vidas >= 3 ? 3 : (jogo.vidas === 2 ? 2 : 1);
  abrirCartao({
    titulo: "Família reunida!",
    corTitulo: "#ffd23f",
    texto: HISTORIA_FINAL,
    imagem: "pintinho",
    rodape: "ENTER: voltar ao menu e jogar de novo",
    estrelas: estrelas,
    extra: (x, y, yTopo) => {
      desenharTabela(x, y, yTopo, [
        ["Pontos finais", String(jogo.pontos)],
        ["Recorde", String(jogo.recorde) + (novoRecorde ? "  NOVO!" : "")]
      ]);
      escrever("Feito por " + CREDITOS.join(", "), x + CARTAO.w / 2, y + CARTAO.h - 52, 15, COR.tinta, "center");
    },
    aoConfirmar: voltarAoMenu
  });
}

function voltarAoMenu() {
  jogo.estado = "menu";
  prepararFase(0);
}

function iniciarNovoJogo() {
  jogo.pontos = 0;
  jogo.pontosExibidos = 0;
  jogo.salvos = 0;
  jogo.vidas = VIDAS_INICIAIS;
  prepararFase(0);
  tocar("trilha");
  mostrarPaginaHistoria(0);
}

function mostrarPaginaHistoria(p) {
  abrirCartao({
    titulo: "A história da Cocota",
    corTitulo: COR.amarelo,
    texto: HISTORIA_INTRO[p],
    altura: 340,
    semPainel: true,
    imagem: p === 0 ? "galinha-1" : "pintinho",
    rodape: p + 1 < HISTORIA_INTRO.length ? "ENTER: continuar" : "ENTER: ir para a primeira fase",
    aoConfirmar: () => {
      if (p + 1 < HISTORIA_INTRO.length) mostrarPaginaHistoria(p + 1);
      else mostrarCartaoFase();
    }
  });
}

function mostrarCartaoFase() {
  const fase = faseAtual();
  abrirCartao({
    titulo: "Fase " + (jogo.faseIndex + 1) + " - " + fase.nome,
    corTitulo: COR.amarelo,
    texto: fase.historiaInicio + "  Objetivo: chegar até " + fase.pintinho + " em " + fase.tempo + " segundos.",
    imagem: "pintinho",
    rodape: "ENTER: começar",
    extra: (x, y, yTopo) => desenharLegenda(x, Math.max(y + 296, yTopo + 8), fase),
    aoConfirmar: comecarFase
  });
}

/* Pausa */
function alternarPausa() {
  if (jogo.estado === "jogando") {
    jogo.estado = "pausado";
    sons.trilha.pause();
    sons.chuva.pause();
  } else if (jogo.estado === "pausado") {
    jogo.estado = "jogando";
    if (!mudo) {
      sons.trilha.play().catch(() => {});
      if (faseAtual().chuva) sons.chuva.play().catch(() => {});
    }
  }
}

/* Na pausa, a tecla R volta ao menu (reinício sem fechar o programa) */
function reiniciarDaPausa() {
  if (jogo.estado !== "pausado") return;
  parar("trilha"); parar("chuva");
  voltarAoMenu();
}

/* O botão ENTER / espaço / toque faz coisas diferentes em cada tela */
function confirmar() {
  if (jogo.estado === "menu") {
    iniciarNovoJogo();
  } else if (jogo.estado === "cartao") {
    const c = jogo.cartao;
    if (c.digitados < c.texto.length) c.digitados = c.texto.length;   // 1º ENTER: mostra o texto todo
    else c.aoConfirmar();                                             // 2º ENTER: avança
  } else if (jogo.estado === "pausado") {
    alternarPausa();
  }
}

function abrirCartao(dados) {
  jogo.estado = "cartao";
  jogo.cartao = Object.assign({ digitados: 0, tempo: 0, extra: null, estrelas: 0, altura: 0, semPainel: false }, dados);
}


/* ==================================================================
   SEÇÃO 9 - EFEITOS (partículas, textos flutuantes, clima)
   ================================================================== */

function explodir(x, y, tipo, quantidade) {
  for (let i = 0; i < quantidade; i++) {
    const ang = Math.random() * Math.PI * 2;
    const forca = entre(60, 260);
    particulas.push({
      tipo: tipo, x: x, y: y,
      vx: Math.cos(ang) * forca, vy: Math.sin(ang) * forca - 60,
      vida: entre(0.6, 1.2), vidaMax: 1.2,
      rot: Math.random() * 6, vrot: entre(-8, 8)
    });
  }
}

function atualizarEfeitos(dt) {
  particulas.forEach(p => {
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.vy += 260 * dt;          // gravidade
    p.vx *= 0.99;
    p.rot += p.vrot * dt;
    p.vida -= dt;
  });
  particulas = particulas.filter(p => p.vida > 0);

  textosFlutuantes.forEach(t => { t.y -= 40 * dt; t.vida -= dt; });
  textosFlutuantes = textosFlutuantes.filter(t => t.vida > 0);

  if (jogo.tremor > 0) jogo.tremor -= dt;
  if (jogo.relampago > 0) jogo.relampago -= dt * 2.2;

  // pontos "sobem" suavemente no painel
  jogo.pontosExibidos += (jogo.pontos - jogo.pontosExibidos) * Math.min(1, 8 * dt);
  if (Math.abs(jogo.pontos - jogo.pontosExibidos) < 1) jogo.pontosExibidos = jogo.pontos;

  // chuva e relâmpagos (só na fase da tempestade)
  if (faseAtual().chuva) {
    gotas.forEach(g => {
      g.y += g.v * dt; g.x -= g.v * 0.18 * dt;
      if (g.y > ALTURA) { g.y = -20; g.x = Math.random() * (LARGURA + 200); }
    });
    jogo.proximoRelampago -= dt;
    if (jogo.proximoRelampago <= 0) {
      jogo.relampago = 1;
      jogo.proximoRelampago = entre(6, 11);
      if (jogo.estado === "jogando" || jogo.estado === "morrendo") tocar("trovao");
    }
  }
}


/* ==================================================================
   SEÇÃO 10 - DESENHO (gráficos)
   Tudo que aparece na tela é desenhado aqui, 60 vezes por segundo.
   A ordem importa: o que é desenhado depois fica POR CIMA.
   ================================================================== */

function retanguloArredondado(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function escrever(texto, x, y, tamanho, cor, alinhamento, contorno) {
  ctx.font = "bold " + tamanho + "px " + FONTE;
  ctx.textAlign = alinhamento || "left";
  ctx.textBaseline = "alphabetic";
  if (contorno) {
    ctx.lineJoin = "round";
    ctx.lineWidth = tamanho / 4;
    ctx.strokeStyle = contorno;
    ctx.strokeText(texto, x, y);
  }
  ctx.fillStyle = cor;
  ctx.fillText(texto, x, y);
}

function desenharRua() {
  ctx.drawImage(imagens.estrada, 0, ALTURA_PAINEL, LARGURA, ALTURA_RUA);
}

function desenharItens() {
  itens.forEach(it => {
    if (it.coletado) return;
    const flutua = Math.sin(jogo.relogio * 4 + it.fase) * 3;
    const pulsa = 1 + Math.sin(jogo.relogio * 5 + it.fase) * 0.06;
    ctx.fillStyle = "rgba(0,0,0,0.18)";
    ctx.beginPath(); ctx.ellipse(it.x, it.y + 16, 14, 5, 0, 0, Math.PI * 2); ctx.fill();
    const img = it.tipo === "milho" ? imagens.milho : imagens["ovo-dourado"];
    const tam = (it.tipo === "milho" ? 40 : 48) * pulsa;
    ctx.drawImage(img, it.x - tam / 2, it.y - tam / 2 + flutua - 3, tam, tam);
  });
}

function desenharPintinhoMeta() {
  const salto = jogo.estado === "resgate" ? Math.abs(Math.sin(pintinho.pulo * 10)) * 14 : 0;
  const respira = Math.sin(jogo.relogio * 3) * 1.5;
  ctx.fillStyle = "rgba(0,0,0,0.2)";
  ctx.beginPath(); ctx.ellipse(pintinho.x, Y_PINTINHO + 18, 16, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.drawImage(imagens.pintinho, pintinho.x - 20, Y_PINTINHO - 21 - salto + respira, 40, 40);
  // nome do pintinho ao lado dele
  if (jogo.estado === "jogando" || jogo.estado === "resgate") {
    escrever(faseAtual().pintinho + "!", pintinho.x + 26, Y_PINTINHO + 6 - salto, 15, "#ffffff", "left", COR.contorno);
  }
}

function desenharVeiculos() {
  faixas.forEach(f => {
    f.veiculos.forEach(v => {
      const x = posicaoX(v);
      if (x < -150 || x > LARGURA + 150) return;     // fora da tela: nem desenha
      // sombra
      ctx.fillStyle = "rgba(0,0,0,0.20)";
      ctx.beginPath(); ctx.ellipse(x + 3, f.y + 7, v.w / 2, v.h / 2.2, 0, 0, Math.PI * 2); ctx.fill();
      // veículo (as imagens olham para a ESQUERDA; para ir à direita, espelhamos)
      ctx.save();
      ctx.translate(x, f.y);
      if (f.direcao > 0) ctx.scale(-1, 1);
      ctx.drawImage(imagens[v.nome], -v.w / 2, -v.h / 2, v.w, v.h);
      ctx.restore();
    });
  });
}

function desenharGalinha() {
  if (!galinha.visivel) return;
  // piscar enquanto está protegida
  if (galinha.invencivel > 0 && Math.floor(galinha.invencivel * 10) % 2 === 0) return;

  const pulinho = galinha.andando ? Math.abs(Math.sin(galinha.animacao * 12)) * 0.08 : 0;
  const tam = TAMANHO_GALINHA * (1 + pulinho);

  ctx.fillStyle = "rgba(0,0,0,0.22)";
  ctx.beginPath(); ctx.ellipse(galinha.x + 4, galinha.y + 8, 22, 18, 0, 0, Math.PI * 2); ctx.fill();

  ctx.save();
  ctx.translate(galinha.x, galinha.y);
  ctx.rotate(galinha.angulo);
  ctx.drawImage(imagens["galinha-" + (galinha.frame + 1)], -tam / 2, -tam / 2, tam, tam);
  ctx.restore();
}

function desenharParticulas() {
  particulas.forEach(p => {
    const alfa = Math.max(0, Math.min(1, p.vida / 0.5));
    ctx.save();
    ctx.globalAlpha = alfa;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    if (p.tipo === "pena") {
      ctx.fillStyle = "#fffef6";
      ctx.strokeStyle = COR.contorno;
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(0, 0, 9, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (p.tipo === "coracao") {
      ctx.drawImage(imagens.coracao, -9, -9, 18, 18);
    } else {
      ctx.fillStyle = "#ffe36b";
      ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  });
}

/* Brilho extra no pintinho e nos itens, para continuarem visíveis nas fases escuras */
function desenharBrilhos() {
  if (!faseAtual().cor) return;
  ctx.globalCompositeOperation = "lighter";
  const focos = [{ x: pintinho.x, y: Y_PINTINHO, r: 34 }];
  itens.forEach(it => { if (!it.coletado) focos.push({ x: it.x, y: it.y, r: 26 }); });
  focos.forEach(f => {
    const g = ctx.createRadialGradient(f.x, f.y, 2, f.x, f.y, f.r);
    g.addColorStop(0, "rgba(255,240,170,0.40)");
    g.addColorStop(1, "rgba(255,240,170,0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
  });
  ctx.globalCompositeOperation = "source-over";
}

/* Clima: dá cor ao cenário (manhã, tarde, noite...) */
function desenharClima() {
  const fase = faseAtual();
  if (fase.cor) {
    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = fase.cor;
    ctx.fillRect(0, ALTURA_PAINEL, LARGURA, ALTURA_RUA);
    ctx.globalCompositeOperation = "source-over";
  }
  // faróis acesos à noite
  if (fase.ceu === "noite" || fase.ceu === "tempestade") {
    ctx.globalCompositeOperation = "lighter";
    faixas.forEach(f => {
      f.veiculos.forEach(v => {
        const x = posicaoX(v);
        if (x < -250 || x > LARGURA + 250) return;
        const frenteX = x + f.direcao * (v.w / 2);
        ctx.save();
        ctx.translate(frenteX + f.direcao * 46, f.y);
        ctx.scale(1.5, 0.6);
        const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 46);
        g.addColorStop(0, "rgba(255,236,160,0.34)");
        g.addColorStop(1, "rgba(255,236,160,0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(0, 0, 46, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });
    });
    ctx.globalCompositeOperation = "source-over";
  }
  // chuva
  if (fase.chuva) {
    ctx.strokeStyle = "rgba(200,220,255,0.55)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    gotas.forEach(g => { ctx.moveTo(g.x, g.y); ctx.lineTo(g.x + 5, g.y + 16); });
    ctx.stroke();
    if (jogo.relampago > 0) {
      ctx.fillStyle = "rgba(255,255,255," + (jogo.relampago * 0.55) + ")";
      ctx.fillRect(0, 0, LARGURA, ALTURA);
    }
  }
}

function desenharPainel() {
  ctx.fillStyle = COR.painel;
  ctx.fillRect(0, 0, LARGURA, ALTURA_PAINEL);
  ctx.fillStyle = COR.amarelo;
  ctx.fillRect(0, ALTURA_PAINEL - 4, LARGURA, 4);

  const fase = faseAtual();
  escrever("FASE " + (jogo.faseIndex + 1) + "/" + FASES.length, 24, 34, 24, COR.amarelo);
  escrever(fase.nome, 24, 58, 15, "#c3d1d8");

  escrever("PONTOS", 300, 26, 13, COR.cinza);
  escrever(String(Math.round(jogo.pontosExibidos)).padStart(6, "0"), 300, 58, 32, "#ffffff");

  escrever("RECORDE", 500, 26, 13, COR.cinza);
  escrever(String(jogo.recorde).padStart(6, "0"), 500, 54, 22, COR.amarelo);

  // barra de tempo
  escrever("TEMPO", 690, 26, 13, COR.cinza);
  const total = fase.tempo;
  const prop = Math.max(0, Math.min(1, jogo.tempoRestante / total));
  ctx.fillStyle = "#0e171d";
  retanguloArredondado(690, 36, 200, 20, 10); ctx.fill();
  ctx.fillStyle = prop > 0.4 ? "#7bd88f" : (prop > 0.2 ? "#ffd23f" : "#ff6b6b");
  if (prop > 0) { retanguloArredondado(690, 36, Math.max(14, 200 * prop), 20, 10); ctx.fill(); }
  escrever(Math.ceil(Math.max(0, jogo.tempoRestante)) + " s", 900, 54, 18, "#ffffff");

  desenharIconeSom(972, 26, 46);   // alinhado com "TEMPO" e a barra de tempo

  // pintinhos resgatados (colorido = já salvo)
  for (let i = 0; i < FASES.length; i++) {
    ctx.globalAlpha = i < jogo.salvos ? 1 : 0.22;
    ctx.drawImage(imagens.pintinho, 1010 + i * 32, 8, 28, 28);
  }
  // vidas
  for (let i = 0; i < VIDAS_MAXIMAS; i++) {
    ctx.globalAlpha = i < jogo.vidas ? 1 : 0.18;
    ctx.drawImage(imagens.coracao, 1012 + i * 32, 42, 26, 26);
  }
  ctx.globalAlpha = 1;
}

/* Ícone de alto-falante no painel: cinza com ondas = som ligado,
   vermelho com X = jogo mudo.
   x = centro do ícone; yTexto = altura do rótulo; yIcone = altura do meio do ícone
   (assim ele fica alinhado com os outros textos de cada painel). */
function desenharIconeSom(x, yTexto, yIcone) {
  const cor = mudo ? "#ff6b6b" : COR.cinza;
  escrever(mudo ? "MUDO" : "SOM", x, yTexto, 13, cor, "center");

  ctx.save();
  ctx.translate(x - 4, yIcone);
  ctx.fillStyle = cor;
  ctx.strokeStyle = cor;
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  // corpo do alto-falante
  ctx.beginPath();
  ctx.moveTo(-12, -5); ctx.lineTo(-6, -5); ctx.lineTo(2, -12);
  ctx.lineTo(2, 12); ctx.lineTo(-6, 5); ctx.lineTo(-12, 5);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  if (mudo) {
    // um X do lado
    ctx.moveTo(8, -6); ctx.lineTo(18, 6);
    ctx.moveTo(18, -6); ctx.lineTo(8, 6);
  } else {
    // ondinhas de som
    ctx.arc(2, 0, 8, -0.8, 0.8);
    ctx.moveTo(2 + 14 * Math.cos(-0.8), 14 * Math.sin(-0.8));
    ctx.arc(2, 0, 14, -0.8, 0.8);
  }
  ctx.stroke();
  ctx.restore();
}

function desenharTextosFlutuantes() {
  textosFlutuantes.forEach(t => {
    ctx.globalAlpha = Math.min(1, t.vida * 1.6);
    escrever(t.texto, t.x, t.y, t.grande ? 40 : 22, t.cor, "center", COR.contorno);
  });
  ctx.globalAlpha = 1;
}

/* Contagem "Prepare-se... VAI!" e tela de pausa */
function desenharSobreposicoes() {
  if (jogo.estado === "jogando" && jogo.contagem > 0) {
    const vai = jogo.contagem < 0.5;
    escrever(vai ? "VAI!" : "Prepare-se...", LARGURA / 2, 330, vai ? 90 : 56,
             vai ? COR.amarelo : "#ffffff", "center", COR.contorno);
  }
  if (jogo.estado === "pausado") {
    ctx.fillStyle = "rgba(10,18,26,0.65)";
    ctx.fillRect(0, 0, LARGURA, ALTURA);
    escrever("PAUSADO", LARGURA / 2, 290, 80, COR.amarelo, "center", COR.contorno);
    escrever("Aperte P ou ENTER para continuar", LARGURA / 2, 350, 26, "#ffffff", "center");
    escrever("R: reiniciar (volta ao menu)     M: " + (mudo ? "ligar som" : "som"), LARGURA / 2, 392, 22, "#d7e2e8", "center");
  }
  // dica de teclas na calçada de baixo
  if (jogo.estado === "jogando") {
    escrever("P: pausa   R: reiniciar (na pausa)   M: " + (mudo ? "ligar som" : "som"), LARGURA - 16, ALTURA - 10, 13, "rgba(255,255,255,0.75)", "right");
  }
}

/* ---- Cartões (telas de texto) ---- */
const CARTAO = { x: 130, y: 82, w: 940, h: 440 };   // medidas padrão do cartão

function quebrarLinhas(texto, larguraMax) {
  const linhas = [];
  texto.split("\n").forEach(paragrafo => {
    let linha = "";
    paragrafo.split(" ").forEach(palavra => {
      const teste = linha ? linha + " " + palavra : palavra;
      if (ctx.measureText(teste).width > larguraMax && linha) { linhas.push(linha); linha = palavra; }
      else linha = teste;
    });
    linhas.push(linha);
  });
  return linhas;
}

function desenharCartao(dt) {
  const c = jogo.cartao;
  c.tempo += dt;
  if (c.digitados < c.texto.length) c.digitados = Math.min(c.texto.length, c.digitados + 70 * dt);

  ctx.fillStyle = "rgba(10,18,26,0.55)";
  ctx.fillRect(0, ALTURA_PAINEL, LARGURA, ALTURA - ALTURA_PAINEL);

  const x = CARTAO.x, w = CARTAO.w;
  const h = c.altura || CARTAO.h;
  const y = CARTAO.y + (CARTAO.h - h) / 2;      // centraliza na vertical
  // sombra + fundo
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  retanguloArredondado(x + 8, y + 10, w, h, 26); ctx.fill();
  ctx.fillStyle = COR.creme;
  retanguloArredondado(x, y, w, h, 26); ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = COR.contorno; ctx.stroke();

  // faixa do título
  ctx.save();
  retanguloArredondado(x, y, w, h, 26); ctx.clip();
  ctx.fillStyle = c.corTitulo;
  ctx.fillRect(x, y, w, 70);
  ctx.fillStyle = COR.contorno;
  ctx.fillRect(x, y + 70, w, 5);
  ctx.restore();
  escrever(c.titulo, x + w / 2, y + 49, 36, COR.tinta, "center");

  // imagem (balança de leve)
  const balanco = Math.sin(c.tempo * 3) * 5;
  if (c.imagem) {
    ctx.drawImage(imagens[c.imagem], x + 40, y + 110 + balanco, 130, 130);
  }

  // texto com efeito de digitação
  ctx.font = "bold 27px " + FONTE;
  const linhas = quebrarLinhas(c.texto, w - 270);
  const yTopoExtra = y + 125 + (linhas.length - 1) * 38 + 16;   // logo abaixo da última linha de texto
  let restante = Math.floor(c.digitados);
  ctx.fillStyle = COR.tinta;
  ctx.textAlign = "left";
  linhas.forEach((linha, i) => {
    if (restante <= 0) return;
    ctx.fillText(linha.substring(0, restante), x + 200, y + 125 + i * 38);
    restante -= linha.length + 1;
  });

  // estrelas (vitória)
  if (c.estrelas && c.digitados >= c.texto.length) {
    for (let i = 0; i < 3; i++) {
      escrever("★", x + 60 + i * 44, y + 290, 42, i < c.estrelas ? "#ffbf00" : "#d8d0b8", "center");
    }
  }

  // tabela de resultados
  if (c.extra && c.digitados >= c.texto.length) c.extra(x, y, yTopoExtra);

  // rodapé piscando
  if (c.digitados >= c.texto.length && Math.floor(c.tempo * 2) % 2 === 0) {
    escrever(c.rodape, x + w / 2, y + h - 18, 22, "#a14a00", "center");
  }
}

function desenharTabela(cx, cy, yTopo, linhas) {
  const larg = 560, x = cx + 330;
  const alt = linhas.length > 4 ? 30 : 36;
  const y0 = Math.max(cy + (linhas.length > 4 ? 244 : 250), yTopo);
  linhas.forEach((par, i) => {
    const ultima = i === linhas.length - 1;
    const yy = y0 + i * alt + 22;
    if (ultima) { ctx.fillStyle = "rgba(255,210,63,0.45)"; ctx.fillRect(x - 10, yy - 24, larg + 20, alt); }
    escrever(par[0], x, yy, 20, COR.tinta, "left");
    escrever(par[1], x + larg, yy, 20, ultima ? "#a14a00" : COR.tinta, "right");
  });
}

/* Legenda das regras de pontuação (aparece no cartão de cada fase) */
function desenharLegenda(cx, yy, fase) {
  const x = cx + 36, w = CARTAO.w - 72, h = 92;
  ctx.fillStyle = "#f3e7bd";
  retanguloArredondado(x, yy, w, h, 16); ctx.fill();
  const itensLegenda = [
    [imagens.milho, "Milho", "+" + PONTOS_MILHO + " pontos"],
    [imagens.coracao, "Faixa nova", "+" + PONTOS_FAIXA + " pontos"],
    fase.ovos > 0
      ? [imagens["ovo-dourado"], "Ovo dourado", "+1 vida"]
      : [imagens["pintinho"], "Tempo que sobra", "vira pontos"]
  ];
  itensLegenda.forEach((it, i) => {
    const bx = x + 24 + i * (w / 3);
    ctx.drawImage(it[0], bx, yy + 22, 48, 48);
    escrever(it[1], bx + 58, yy + 42, 20, COR.tinta, "left");
    escrever(it[2], bx + 58, yy + 68, 18, "#a14a00", "left");
  });
}

/* ---- Menu inicial ---- */
function desenharMenu() {
  ctx.fillStyle = "rgba(10,18,26,0.5)";
  ctx.fillRect(0, ALTURA_PAINEL, LARGURA, ALTURA - ALTURA_PAINEL);

  const flutua = Math.sin(jogo.relogio * 2.2) * 6;
  // galinha gigante olhando para você
  ctx.save();
  ctx.translate(LARGURA / 2, 392 + flutua);
  ctx.rotate(Math.sin(jogo.relogio * 1.5) * 0.05);
  ctx.drawImage(imagens["galinha-" + (Math.floor(jogo.relogio * 3) % 2 + 1)], -80, -80, 160, 160);
  ctx.restore();

  escrever("COCOTA", LARGURA / 2, 182, 104, COR.amarelo, "center", COR.painel);
  escrever("CRUZA A RUA", LARGURA / 2, 262, 64, "#ffffff", "center", COR.painel);

  if (Math.floor(jogo.relogio * 1.6) % 2 === 0) {
    escrever("Aperte ENTER ou toque na tela para jogar", LARGURA / 2, 505, 30, "#ffffff", "center", COR.painel);
  }
  escrever("Setas ou W A S D: mover     P: pausar     M: som", LARGURA / 2, 545, 19, "#d7e2e8", "center");
  escrever("Feito por " + CREDITOS.join(", "), LARGURA / 2, 580, 14, "#aebdc5", "center");
}

function desenharPainelMenu() {
  ctx.fillStyle = COR.painel;
  ctx.fillRect(0, 0, LARGURA, ALTURA_PAINEL);
  ctx.fillStyle = COR.amarelo;
  ctx.fillRect(0, ALTURA_PAINEL - 4, LARGURA, 4);
  escrever(NOME_DO_JOGO, 30, 48, 30, COR.amarelo, "left");
  desenharIconeSom(940, 28, 51);   // alinhado com "RECORDE" e o número do recorde
  escrever("RECORDE", 1010, 28, 13, COR.cinza, "left");
  escrever(String(jogo.recorde).padStart(6, "0"), 1010, 62, 30, "#ffffff", "left");
}

function desenharCarregando() {
  ctx.fillStyle = COR.painel;
  ctx.fillRect(0, 0, LARGURA, ALTURA);
  escrever("Carregando...", LARGURA / 2, 300, 40, "#ffffff", "center");
  if (jogo.erroCarregamento) {
    escrever(jogo.erroCarregamento, LARGURA / 2, 350, 18, "#ff9b9b", "center");
  }
}

/* Junta tudo na ordem certa (de baixo para cima) */
function desenharTudo(dt) {
  ctx.save();
  if (jogo.tremor > 0) ctx.translate(entre(-6, 6), entre(-6, 6));

  ctx.fillStyle = COR.painel;
  ctx.fillRect(0, 0, LARGURA, ALTURA);
  desenharRua();
  if (jogo.estado !== "menu") {
    desenharItens();
    desenharPintinhoMeta();
  }
  desenharVeiculos();
  if (jogo.estado !== "menu") desenharGalinha();
  desenharParticulas();
  desenharClima();
  if (jogo.estado !== "menu") desenharBrilhos();
  ctx.restore();

  const painelDoMenu = jogo.estado === "menu" || (jogo.estado === "cartao" && jogo.cartao.semPainel);
  if (painelDoMenu) desenharPainelMenu();
  else desenharPainel();
  desenharTextosFlutuantes();

  if (jogo.estado === "menu") desenharMenu();
  else if (jogo.estado === "cartao") desenharCartao(dt);
  else desenharSobreposicoes();
}


/* ==================================================================
   SEÇÃO 11 - O LOOP PRINCIPAL
   O coração do jogo: 60 vezes por segundo ele (1) atualiza as regras
   e (2) redesenha a tela. "dt" é o tempo que passou desde o último
   quadro, assim o jogo roda na mesma velocidade em qualquer computador.
   ================================================================== */

let ultimoQuadro = 0;

function loop(agora) {
  const dt = Math.min(0.05, (agora - ultimoQuadro) / 1000);
  ultimoQuadro = agora;

  if (jogo.estado === "carregando") {
    desenharCarregando();
  } else {
    jogo.relogio += dt;
    if (jogo.estado !== "pausado") {
      atualizarTransito(dt);
      atualizarEfeitos(dt);
      if (jogo.estado === "jogando") atualizarJogando(dt);
      else if (jogo.estado === "morrendo") atualizarMorrendo(dt);
      else if (jogo.estado === "resgate") atualizarResgate(dt);
    }
    desenharTudo(dt);
  }
  requestAnimationFrame(loop);
}


/* ==================================================================
   SEÇÃO 12 - COMEÇAR
   ================================================================== */

carregarTudo(() => {
  prepararFase(0);
  jogo.estado = "menu";
});
requestAnimationFrame(loop);