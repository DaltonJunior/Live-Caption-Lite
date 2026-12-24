import { capturarSomDoComputador } from "../audio/captura.js";
import type { Medicao } from "../compartilhado/medicao";
import type { CodigoErro, EventoTranscricao } from "../compartilhado/transcricao";
import { Escuta, type Estado } from "./escuta.js";
import { Legenda } from "./legenda.js";
import { RolagemAutomatica } from "./rolagem.js";
import { descreverMedicao, TEXTOS } from "./textos.js";

const { ponteApp } = window;
const areaRolavel = buscar("#rolavel", HTMLElement);
const areaLegenda = buscar("#legenda", HTMLParagraphElement);
const areaMedicao = buscar("#medicao", HTMLUListElement);
const areaErro = buscar("#erro", HTMLParagraphElement);
const botao = buscar("#transcrever", HTMLButtonElement);
const botaoLimpar = buscar("#limpar", HTMLButtonElement);
const rolagem = new RolagemAutomatica(areaRolavel);
const legenda = new Legenda();
let textoDaLegenda = "";
const textosDoBotao = ponteApp.medindo ? TEXTOS.botaoMedindo : TEXTOS.botao;

const escuta = new Escuta(
  ponteApp,
  // Na medição, o motor lê o áudio de exemplo, então não há nada para captar.
  ponteApp.medindo ? () => Promise.resolve({ parar: () => undefined }) : capturarSomDoComputador,
  { aoMudar: mostrarEstado, aoFalhar: mostrarErro },
);

function buscar<T extends Element>(seletor: string, tipo: new () => T): T {
  const elemento = document.querySelector(seletor);
  if (!(elemento instanceof tipo)) {
    throw new Error(`Elemento não encontrado na tela: ${seletor}`);
  }
  return elemento;
}

function mostrarLegenda(texto: string): void {
  textoDaLegenda = texto;
  areaLegenda.textContent = texto || TEXTOS.legendaVazia;
  atualizarBotaoLimpar();
}

function limpar(): void {
  legenda.limpar();
  areaErro.textContent = "";
  areaMedicao.replaceChildren();
  mostrarLegenda("");
  rolagem.reiniciar();
}

/** Só dá para limpar quando existe algo na tela. */
function atualizarBotaoLimpar(): void {
  const telaVazia = !textoDaLegenda && !areaErro.textContent && !areaMedicao.hasChildNodes();
  botaoLimpar.disabled = telaVazia;
}

function mostrarMedicao(medicao: Medicao): void {
  const linhas = descreverMedicao(medicao).map((texto) => {
    const linha = document.createElement("li");
    linha.textContent = texto;
    return linha;
  });
  areaMedicao.replaceChildren(...linhas);
  atualizarBotaoLimpar();
  rolagem.acompanhar();
}

function mostrarEstado(estado: Estado): void {
  botao.textContent = textosDoBotao[estado];
  botao.disabled = estado === "carregando" || estado === "parando";
  if (estado === "carregando") {
    areaErro.textContent = "";
    areaMedicao.replaceChildren();
    atualizarBotaoLimpar();
    rolagem.reiniciar();
  }
}

function mostrarErro(codigo: CodigoErro): void {
  areaErro.textContent = TEXTOS.erros[codigo];
  atualizarBotaoLimpar();
}

function receber(evento: EventoTranscricao): void {
  switch (evento.tipo) {
    case "pronto":
      escuta.confirmarPronto();
      break;
    case "texto":
      mostrarLegenda(legenda.atualizar(evento.texto, evento.fraseConcluida));
      rolagem.acompanhar();
      break;
    case "erro":
      mostrarErro(evento.codigo);
      escuta.encerrar();
      break;
    case "fim":
      if (evento.medicao) {
        mostrarMedicao(evento.medicao);
      }
      escuta.encerrar();
      break;
  }
}

botaoLimpar.textContent = TEXTOS.limpar;
mostrarLegenda("");
mostrarEstado("parada");
ponteApp.aoReceberTranscricao(receber);
botao.addEventListener("click", () => void escuta.alternar());
botaoLimpar.addEventListener("click", limpar);
areaRolavel.addEventListener("scroll", () => rolagem.aoRolar());
// Mudar o tamanho da janela também muda onde fica o fim do texto.
new ResizeObserver(() => rolagem.acompanhar()).observe(areaRolavel);
