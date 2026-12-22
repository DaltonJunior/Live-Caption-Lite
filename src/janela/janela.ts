import type { VersoesApp } from "../compartilhado/ponte";
import type { Medicao } from "../compartilhado/medicao";
import type { EventoTranscricao } from "../compartilhado/transcricao";
import { Legenda } from "./legenda.js";
import { descreverMedicao, TEXTOS } from "./textos.js";

const areaLegenda = buscar("#legenda", HTMLParagraphElement);
const areaMedicao = buscar("#medicao", HTMLUListElement);
const areaErro = buscar("#erro", HTMLParagraphElement);
const areaVersoes = buscar("#versoes", HTMLParagraphElement);
const botao = buscar("#transcrever", HTMLButtonElement);
let legenda = new Legenda();

function buscar<T extends Element>(seletor: string, tipo: new () => T): T {
  const elemento = document.querySelector(seletor);
  if (!(elemento instanceof tipo)) {
    throw new Error(`Elemento não encontrado na tela: ${seletor}`);
  }
  return elemento;
}

function mostrarVersoes({ electron, node }: VersoesApp): void {
  areaVersoes.textContent = `Electron ${electron} | Node.js ${node}`;
}

function mostrarMedicao(medicao: Medicao): void {
  const linhas = descreverMedicao(medicao).map((texto) => {
    const linha = document.createElement("li");
    linha.textContent = texto;
    return linha;
  });
  areaMedicao.replaceChildren(...linhas);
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
  mostrarOcupado(true);
  window.ponteApp.transcreverExemplo();
}

function receber(evento: EventoTranscricao): void {
  if (evento.tipo === "texto") {
    areaLegenda.textContent = legenda.atualizar(evento.texto, evento.fraseConcluida);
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
mostrarVersoes(window.ponteApp.versoes);
window.ponteApp.aoReceberTranscricao(receber);
botao.addEventListener("click", iniciar);
