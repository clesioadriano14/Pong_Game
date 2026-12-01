const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// ---------- Tela ----------
function ajustarTela() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", ajustarTela);
ajustarTela();

// ---------- Recursos (imagem e sons) ----------
const logo = new Image();
logo.src = "oPong.png";

const musica = new Audio("026491_pixel-song-8-72675.mp3");
musica.loop = true;
const somEsquerda = new Audio("bateuesquerdo.mp3");
const somDireita = new Audio("bateudireita.mp3");
const somPonto = new Audio("cute-level-up-3-189853.mp3");

function tocar(som) {
  som.currentTime = 0;
  // O navegador pode bloquear o som antes da primeira interação
  som.play().catch(() => {});
}

// ---------- Classe Barra ----------
class Barra {
  constructor(x, y, largura, altura) {
    this.x = x;
    this.y = y;
    this.largura = largura;
    this.altura = altura;
    this.velocidade = 0;
  }

  mover() {
    this.y += this.velocidade;

    // Não deixa sair da tela
    const metade = this.altura / 2;
    if (this.y < metade) this.y = metade;
    if (this.y > canvas.height - metade) this.y = canvas.height - metade;
  }

  desenhar() {
    ctx.fillStyle = "#fff";
    ctx.fillRect(
      this.x - this.largura / 2,
      this.y - this.altura / 2,
      this.largura,
      this.altura
    );
  }

  esquerda() { return this.x - this.largura / 2; }
  direita() { return this.x + this.largura / 2; }
  topo() { return this.y - this.altura / 2; }
  base() { return this.y + this.altura / 2; }
}

// ---------- Classe Bola ----------
class Bola {
  constructor(raio) {
    this.raio = raio;
    this.reiniciar();
  }

  // Volta para o centro e sorteia a direção
  reiniciar() {
    this.x = canvas.width / 2;
    this.y = canvas.height / 2;
    this.vx = Math.random() > 0.5 ? 5 : -5;
    this.vy = Math.random() > 0.5 ? 5 : -5;
  }

  mover() {
    this.x += this.vx;
    this.y += this.vy;

    // Rebate no teto e no chão
    if (this.y - this.raio < 0 || this.y + this.raio > canvas.height) {
      this.vy *= -1;
    }
  }

  desenhar() {
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.raio, 0, Math.PI * 2);
    ctx.fill();
  }

  esquerda() { return this.x - this.raio; }
  direita() { return this.x + this.raio; }
}

// ---------- Jogo ----------
const VELOCIDADE_BARRA = 7;
const VELOCIDADE_MAXIMA = 20;

const bola = new Bola(25);
const barraEsquerda = new Barra(15, canvas.height / 2, 30, 200);
const barraDireita = new Barra(canvas.width - 15, canvas.height / 2, 30, 200);

let placarEsquerda = 0;
let placarDireita = 0;

// Teclas pressionadas
const teclas = {};
window.addEventListener("keydown", (e) => {
  teclas[e.key.toLowerCase()] = true;
  musica.play().catch(() => {});
});
window.addEventListener("keyup", (e) => {
  teclas[e.key.toLowerCase()] = false;
});

// Clique reinicia o jogo
window.addEventListener("mousedown", () => {
  placarEsquerda = 0;
  placarDireita = 0;
  bola.reiniciar();
  musica.play().catch(() => {});
});

function lerControles() {
  barraEsquerda.velocidade = 0;
  if (teclas["w"]) barraEsquerda.velocidade = -VELOCIDADE_BARRA;
  if (teclas["s"]) barraEsquerda.velocidade = VELOCIDADE_BARRA;

  barraDireita.velocidade = 0;
  if (teclas["arrowup"]) barraDireita.velocidade = -VELOCIDADE_BARRA;
  if (teclas["arrowdown"]) barraDireita.velocidade = VELOCIDADE_BARRA;
}

// Devolve a bola: inverte X, acelera um pouco e muda o ângulo
// conforme o ponto da barra que foi atingido
function rebater(barra, direcao) {
  const posicao = (bola.y - barra.y) / (barra.altura / 2); // de -1 a 1
  const novaVelocidade = Math.min(Math.abs(bola.vx) * 1.1, VELOCIDADE_MAXIMA);
  bola.vx = novaVelocidade * direcao;
  bola.vy = posicao * 10;
}

function verificarColisoes() {
  const dentroEsquerda = bola.y > barraEsquerda.topo() && bola.y < barraEsquerda.base();
  const dentroDireita = bola.y > barraDireita.topo() && bola.y < barraDireita.base();

  // Só rebate se a bola estiver indo na direção da barra
  if (bola.vx < 0 && bola.esquerda() <= barraEsquerda.direita() && dentroEsquerda) {
    rebater(barraEsquerda, 1);
    tocar(somEsquerda);
  }

  if (bola.vx > 0 && bola.direita() >= barraDireita.esquerda() && dentroDireita) {
    rebater(barraDireita, -1);
    tocar(somDireita);
  }
}

function verificarPontos() {
  if (bola.direita() < 0) {
    placarDireita++;
    tocar(somPonto);
    bola.reiniciar();
  }
  if (bola.esquerda() > canvas.width) {
    placarEsquerda++;
    tocar(somPonto);
    bola.reiniciar();
  }
}

function desenharPlacar() {
  ctx.fillStyle = "#fff";
  ctx.font = "40px Arial";
  ctx.textAlign = "center";
  ctx.fillText(placarEsquerda, canvas.width / 2 - 30, 40);
  ctx.fillText(placarDireita, canvas.width / 2 + 30, 40);
}

function atualizar() {
  lerControles();

  barraDireita.x = canvas.width - 15; // acompanha o tamanho da tela
  barraEsquerda.mover();
  barraDireita.mover();
  bola.mover();

  verificarColisoes();
  verificarPontos();
}

function desenhar() {
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (logo.complete && logo.naturalWidth > 0) {
    ctx.drawImage(logo, canvas.width / 2 - 100, 0, 200, 200);
  }

  barraEsquerda.desenhar();
  barraDireita.desenhar();
  bola.desenhar();
  desenharPlacar();
}

function loop() {
  atualizar();
  desenhar();
  requestAnimationFrame(loop);
}

loop();