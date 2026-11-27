/* ============================================================
   fases.js  -  OS DADOS DO JOGO (história, créditos e fases)

   Este arquivo só guarda INFORMAÇÕES. Não tem lógica de jogo.
   Quer mudar um texto, a dificuldade ou o tempo de uma fase?
   É aqui que você mexe, sem medo de quebrar o resto do jogo.
   ============================================================ */

const NOME_DO_JOGO = "Cocota Cruza a Rua";

// Integrantes do grupo (a divisão de tarefas está no README). Pode acrescentar o sobrenome.
const CREDITOS = [
  "Bruno Amorim",
  "César Paulino",
  "Diego Targino",
  "Pedro Henrique",
  "Raphael Santos",
  "Richard Euzebio"
];

/* ---------- A HISTÓRIA ---------- */

// Cada item da lista é uma "página" da história antes de começar o jogo.
const HISTORIA_INTRO = [
  "Na Granja Pé de Milho vivia a galinha Cocota, que cuidava com carinho de seus cinco pintinhos: Pipo, Piu, Pingo, Pituca e Bolota.",
  "Numa manhã de ventania, o portão do galinheiro se abriu. Os pintinhos saíram correndo atrás de uma borboleta e atravessaram a rodovia... sem olhar para os lados!",
  "Agora eles estão sozinhos, do outro lado da pista. Cocota respirou fundo, arrumou as penas e decidiu: vai buscar um por um. Ajude Cocota a desviar dos carros e trazer a família para casa!"
];

const HISTORIA_FINAL =
  "Cocota atravessou a tempestade e trouxe Bolota de volta. Naquela noite, os cinco pintinhos dormiram aquecidos sob as asas da mãe, e a granja inteira soube: Cocota é a galinha mais corajosa da região!";

/* ---------- AS FASES ----------
   nome ............ título da fase
   pintinho ........ quem está esperando do outro lado da rua
   ceu ............. dia, tarde, entardecer, noite ou tempestade (só muda o visual)
   cor ............. cor que "tinge" a imagem para criar o clima (null = sem cor)
   velocidade ...... multiplicador da velocidade dos veículos (1 = normal)
   carrosPorFaixa .. quantos veículos existem em cada uma das 6 faixas
   chanceOnibus .... de 0 a 1: chance de um veículo ser um ônibus (maior e mais lento de desviar)
   tempo ........... segundos para atravessar
   milhos .......... quantos grãos de milho (bônus) aparecem na pista
   ovos ............ quantos ovos dourados (vida extra) aparecem na pista
   chuva ........... true liga chuva, trovão e relâmpagos
*/
const FASES = [
  {
    nome: "Manhã na Rodovia",
    pintinho: "Pipo",
    ceu: "dia", cor: null,
    velocidade: 1.0, carrosPorFaixa: 2, chanceOnibus: 0,
    tempo: 50, milhos: 3, ovos: 0, chuva: false,
    historiaInicio: "O sol acabou de nascer e o trânsito ainda está tranquilo. Pipo está piando do outro lado da pista. Olhe para os dois lados e vá!",
    historiaFim: "Pipo está a salvo! Cocota o leva de volta ao galinheiro, mas ainda faltam quatro pintinhos."
  },
  {
    nome: "Tarde de Sol",
    pintinho: "Piu",
    ceu: "tarde", cor: "#fff0cc",
    velocidade: 1.25, carrosPorFaixa: 3, chanceOnibus: 0.12,
    tempo: 50, milhos: 3, ovos: 1, chuva: false,
    historiaInicio: "O movimento aumentou e já tem ônibus na pista. Piu está escondido atrás de uma placa. Cuidado com os veículos grandes!",
    historiaFim: "Piu pulou no colo da mãe. Faltam três pintinhos!"
  },
  {
    nome: "Hora do Rush",
    pintinho: "Pingo",
    ceu: "entardecer", cor: "#ffb58a",
    velocidade: 1.5, carrosPorFaixa: 3, chanceOnibus: 0.18,
    tempo: 45, milhos: 4, ovos: 0, chuva: false,
    historiaInicio: "O céu ficou laranja e todo mundo quer chegar em casa. É a hora do rush! Pingo está chorando de fome do outro lado.",
    historiaFim: "Pingo comeu um grão de milho e sorriu. Faltam dois pintinhos!"
  },
  {
    nome: "Noite de Faróis",
    pintinho: "Pituca",
    ceu: "noite", cor: "#6674b0",
    velocidade: 1.75, carrosPorFaixa: 4, chanceOnibus: 0.2,
    tempo: 45, milhos: 4, ovos: 1, chuva: false,
    historiaInicio: "Anoiteceu. Os faróis cortam a escuridão e os carros estão ainda mais rápidos. Pituca tem medo do escuro, mas confia na mamãe.",
    historiaFim: "Pituca adormeceu aconchegada nas penas da mãe. Falta só um pintinho!"
  },
  {
    nome: "Tempestade",
    pintinho: "Bolota",
    ceu: "tempestade", cor: "#4b5679",
    velocidade: 2.0, carrosPorFaixa: 4, chanceOnibus: 0.25,
    tempo: 45, milhos: 5, ovos: 1, chuva: true,
    historiaInicio: "Trovões, chuva e pista molhada! O caçula Bolota está tremendo de frio. Esta é a travessia mais difícil de todas.",
    historiaFim: "Bolota está a salvo! A família está completa de novo."
  }
];
