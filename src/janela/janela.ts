import type { Medicao } from "../compartilhado/medicao";
import type { EventoTranscricao } from "../compartilhado/transcricao";
import { Legenda } from "./legenda.js";
import { RolagemAutomatica } from "./rolagem.js";
import { descreverMedicao, TEXTOS } from "./textos.js";

const areaRolavel = buscar("#rolavel", HTMLElement);
const areaLegenda = buscar("#legenda", HTMLParagraphElement);
const areaMedicao = buscar("#medicao", HTMLUListElement);
const areaErro = buscar("#erro", HTMLParagraphElement);
const botao = buscar("#transcrever", HTMLButtonElement);
const rolagem = new RolagemAutomatica(areaRolavel);
let legenda = new Legenda();

function buscar<T extends Element>(seletor: string, tipo: new () => T): T {
  const elemento = document.querySelector(seletor);
  if (!(elemento instanceof tipo)) {
    throw new Error(`Elemento não encontrado na tela: ${seletor}`);
  }
  return elemento;
}

function mostrarMedicao(medicao: Medicao): void {
  const linhas = descreverMedicao(medicao).map((texto) => {
    const linha = document.createElement("li");
    linha.textContent = texto;
    return linha;
  });
  areaMedicao.replaceChildren(...linhas);
  rolagem.acompanhar();
}

function mostrarOcupado(ocupado: boolean): void {
  botao.disabled = ocupado;
  botao.textContent = ocupado ? TEXTOS.transcrevendo : TEXTOS.transcrever;
}

function iniciar(): void {
  legenda = new Legenda();
  areaLegenda.textContent = "";
  areaErro.textContent = "";
  areaMedicao.replaceChildren();
  rolagem.reiniciar();
  mostrarOcupado(true);
  window.ponteApp.transcreverExemplo();
}

function receber(evento: EventoTranscricao): void {
  if (evento.tipo === "texto") {
    areaLegenda.textContent = legenda.atualizar(evento.texto, evento.fraseConcluida);
    rolagem.acompanhar();
    return;
  }
  if (evento.tipo === "erro") {
    areaErro.textContent = TEXTOS.erros[evento.codigo];
  } else if (evento.medicao) {
    mostrarMedicao(evento.medicao);
  }
  mostrarOcupado(false);
}

areaLegenda.textContent = TEXTOS.legendaVazia;
mostrarOcupado(false);
window.ponteApp.aoReceberTranscricao(receber);
botao.addEventListener("click", iniciar);
areaRolavel.addEventListener("scroll", () => rolagem.aoRolar());
// Mudar o tamanho da janela também muda onde fica o fim do texto.
new ResizeObserver(() => rolagem.acompanhar()).observe(areaRolavel);
