# 🐔 Cocota Cruza a Rua

> Jogo de travessia de rodovia em HTML5 + JavaScript. Projeto A3 – jogo digital.

---

## 1. Identificação

| Campo | Informação |
|---|---|
| Jogo | Cocota Cruza a Rua |
| Grupo | 23 |
| Curso | Engenharia de Software |
| UC | Usabilidade, desenvolvimento web, mobile e jogos |
| Professores | Fabio Tadeu Doro e Patricia Vitorino Gomes |

**Integrantes:**

| Nome | RA |
|---|---|
| Bruno Amorim Rocha | 825154783 |
| César Paulino da Silva | 825119224 |
| Diego Targino Calhau | 82610168 |
| Pedro Henrique Porfirio dos Santos | 825159443 |
| Raphael Santos do Nascimento | 825142166 |
| Richard Euzebio de Almeida | 825156797 |

## 2. Descrição

Cocota Cruza a Rua é um jogo 2D de visão superior. O jogador controla a galinha Cocota, que atravessa uma rodovia de seis faixas, desvia de carros e ônibus e resgata um pintinho por fase. São 5 fases com ambientes e dificuldade crescentes (manhã, tarde, entardecer, noite e tempestade), com pontuação, vidas, tempo e recorde salvo no navegador.

**Premissa da história:** na Granja Pé de Milho, o portão do galinheiro se abre numa manhã de ventania e os cinco pintinhos (Pipo, Piu, Pingo, Pituca e Bolota) atravessam a rodovia atrás de uma borboleta. Cocota decide buscá-los, um por um. A história é contada dentro do jogo: introdução em 3 telas, texto no início e no fim de cada fase e um final de vitória. Na derrota, a tela de fim de jogo mostra até onde a Cocota chegou.

## 3. Como rodar

**Pré-requisito:** um navegador atual (Chrome, Edge ou Firefox). Não precisa instalar nada nem ter internet.

1. Extraia o `.zip` (botão direito → *Extrair tudo*). **Não abra de dentro do zip.**
2. Abra a pasta extraída (se o zip foi baixado do GitHub, ela se chama `cocota-cruza-a-rua-main`).
3. Dê duplo clique em `index.html`.
4. Aperte **ENTER** e jogue.

Alternativa (se o navegador bloquear o som; precisa ter o Python instalado): na pasta do jogo, rode `python -m http.server 8000` e abra `http://localhost:8000`.

Dependências: nenhuma (veja `requirements.txt`).

Testado em outro computador: 26/11/2026, Google Chrome.

## 4. Controles

| Tecla | Ação |
|---|---|
| Setas ou W A S D | Mover a galinha (inclusive na diagonal) |
| ENTER ou ESPAÇO | Avançar nas telas de texto e começar o jogo (1º aperto mostra o texto todo, 2º avança) |
| P ou ESC | Pausar / continuar |
| R (durante a pausa) | Reiniciar: volta ao menu |
| M | Ligar / desligar o som (o ícone de alto-falante no topo da tela fica vermelho, com "MUDO", quando o som está desligado) |
| Toque (celular/tablet) | Botões direcionais, pausa e som aparecem na tela |

Os controles principais também aparecem dentro do jogo (menu, tela de pausa e cantinho da partida).

## 5. Regras

**Como ganhar:** resgatar os 5 pintinhos, um por fase. Ao final, o jogador recebe de 1 a 3 estrelas conforme as vidas que sobraram.

**Como perder:** ficar sem vidas. Começa com 3 vidas (máximo 5). Perde 1 vida ao ser atingida por um veículo ou quando o tempo da fase acaba. Depois de perder uma vida, a galinha volta ao início com cerca de 2 segundos de proteção.

**Como pontuar:**

| Ação | Pontos |
|---|---|
| Pisar pela 1ª vez em uma faixa nova | +10 |
| Grão de milho | +50 |
| Ovo dourado | +200 e +1 vida (até o máximo de 5) |
| Concluir a travessia | +100 × número da fase |
| Bônus de tempo | +5 por segundo que sobrou |
| Fase perfeita (sem ser atingida) | +150 |

**Fases:**

| Fase | Nome | Velocidade | Veículos/faixa | Ônibus | Tempo | Milhos | Ovos |
|---|---|---|---|---|---|---|---|
| 1 | Manhã na Rodovia | 1,00 | 2 | 0% | 50 s | 3 | 0 |
| 2 | Tarde de Sol | 1,25 | 3 | 12% | 50 s | 3 | 1 |
| 3 | Hora do Rush | 1,50 | 3 | 18% | 45 s | 4 | 0 |
| 4 | Noite de Faróis | 1,75 | 4 | 20% | 45 s | 4 | 1 |
| 5 | Tempestade | 2,00 | 4 | 25% | 45 s | 5 | 1 |

O trânsito é gerado sempre com um espaço mínimo entre os veículos, então existe passagem em todas as fases.

## 6. Divisão de tarefas

Cada integrante é responsável por uma área do projeto e por apresentá-la e explicá-la:

| Integrante | Responsabilidade |
|---|---|
| Bruno Amorim Rocha | Jogabilidade: regras, pontuação e fases |
| César Paulino da Silva | Ideia, história e visão geral do projeto; coordenação e abertura da apresentação |
| Diego Targino Calhau | Documentação e código (estrutura do programa e entrega); demonstração ao vivo |
| Pedro Henrique Porfirio dos Santos | Controles, usabilidade e testes |
| Raphael Santos do Nascimento | Som e material-base; repositório no GitHub |
| Richard Euzebio de Almeida | Gráficos e efeitos visuais |

## 7. Créditos

**Material-base (de terceiros):** reunido por Raphael Santos do Nascimento em um projeto anterior. As imagens foram obtidas principalmente por busca na internet, e a origem exata e a licença de cada arquivo não foram identificadas. O material é usado apenas para fins acadêmicos, sem fins comerciais.

| Arquivo | Origem | Autor | Link | Licença |
|---|---|---|---|---|
| `assets/img/estrada.png` | Busca na internet (origem não identificada) | Desconhecido | Não identificado | Desconhecida |
| `assets/img/carro-*.png` (3 dos 10) | Busca na internet (origem não identificada) | Desconhecido | Não identificado | Desconhecida |
| `assets/sons/trilha.mp3` | Material antigo (origem não identificada) | Desconhecido | Não identificado | Desconhecida |
| `assets/sons/colidiu.mp3` | Material antigo (origem não identificada) | Desconhecido | Não identificado | Desconhecida |
| `assets/sons/pontos.wav` | Material antigo (origem não identificada) | Desconhecido | Não identificado | Desconhecida |

**Criado pelo grupo para este projeto** (ver item 9 sobre o uso de IA):

- Imagens: `galinha-1.png`, `galinha-2.png`, `pintinho.png`, `milho.png`, `ovo-dourado.png`, `coracao.png`, `onibus-1.png`, `onibus-2.png` e as variações de cor dos carros.
- Sons (sintetizados por código): `pulo.wav`, `bonus.wav`, `vida.wav`, `fase.wav`, `gameover.wav`, `vitoria.wav`, `cacarejo.wav`, `trovao.wav`, `chuva.wav`.
- Todo o código em `src/` e o texto da história.

Inspiração de gênero: *Frogger* (Konami, 1981). Nenhum código ou arte desse jogo foi copiado.

## 8. Tecnologia

HTML5, CSS3 e JavaScript puro, com desenho no elemento `<canvas>`. Sem bibliotecas externas.

**Justificativa (não usamos pygame):** o jogo abre com um duplo clique em `index.html`, sem instalar Python, bibliotecas ou depender de internet. Isso facilita testar em outro computador e apresentar. Toda a lógica (laço principal, estados, colisão, regras, pontuação) foi escrita pelo grupo, sem engine, com apoio de IA (ver item 9).

## 9. Uso de IA

- **Ferramenta:** Claude (Anthropic).
- **Para quê:** apoio na escrita e organização do código do jogo (incluindo o indicador visual de som desligado); criação das imagens e dos efeitos sonoros novos; redação da documentação (README, relatório em Word no padrão ABNT, guias de estudo do grupo) e dos slides da apresentação.
- **Arquivos:** `src/jogo.js`, `src/fases.js`, `src/estilo.css`, `index.html`, `assets/img/` (imagens novas), `assets/sons/` (efeitos novos), `README.md`, relatório em Word e PDFs de apoio.
- O grupo revisou o código e consegue explicar cada parte; cada integrante estudou a sua parte com material de apoio.

## 10. Capturas de tela

| | |
|---|---|
| ![Menu](docs/capturas/01-menu.png) | ![História](docs/capturas/02-historia.png) |
| ![Início de fase](docs/capturas/03-inicio-fase.png) | ![Partida](docs/capturas/04-partida-fase1.png) |
| ![Pausa](docs/capturas/05-pausa.png) | ![Tempestade](docs/capturas/06-fase5-tempestade.png) |
| ![Fim de jogo](docs/capturas/07-fim-de-jogo.png) | ![Vitória](docs/capturas/08-vitoria.png) |

## 11. Estrutura de pastas

```
cocota-cruza-a-rua/
├── index.html          página que carrega o jogo
├── README.md
├── requirements.txt    (sem dependências)
├── src/                código: jogo.js (lógica), fases.js (dados e história), estilo.css
├── assets/
│   ├── img/            desenhos
│   └── sons/           trilha e efeitos
└── docs/capturas/      imagens do README
```
