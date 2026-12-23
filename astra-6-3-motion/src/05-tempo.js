// Mapa de tempo do filme inteiro, em segundos. Mexa aqui para acertar com a narração.
(() => {
const A = window.AST ||= {};
A.W = 1920; A.H = 1080; A.FPS = 60;
A.T = {
  busca: 0,          // caixa de pesquisa
  titulo: 2.66,      // bolinha escreve o nome
  onda: 5.75,        // onda de luz no nome
  mergulho: 7.05,    // câmera entra no ponto do 6.3
  ve: 7.50,          // o ponto vira olho, fundo branco
  pisca: 9.25,       // o olho pisca e abre como vídeo
  ouve: 11.02,       // o vídeo vira áudio
  modo: 14.85,       // o áudio vira um ajuste com chave
  relogio: 16.37,    // a chave vira relógio, fundo preto
  codigo: 20.80,     // os traços viram código
  design: 23.90,      // a divisória revela o site
  cinco: 26.55,       // cinco comparações, quatro vencidas
  uso: 30.65,         // os selos viram a barra de uso
  onde: 34.55,        // a seta dispara e se divide em três
  fim: 38.85,         // volta a caixa de pesquisa e fecha com a estrela
  brilho: 44.60,      // última onda de luz na assinatura
  DUR: 47.2,
};
})();
