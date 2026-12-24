import type { Medicao } from "../compartilhado/medicao";
import type { CodigoErro } from "../compartilhado/transcricao";
import type { Estado } from "./escuta";

/** Textos que o usuário vê, reunidos aqui para facilitar uma futura troca de idioma. */
export const TEXTOS = {
  legendaVazia: "Captions will appear here.",
  botao: {
    parada: "Start",
    carregando: "Loading...",
    ouvindo: "Stop",
    parando: "Stopping...",
  } satisfies Record<Estado, string>,
  botaoMedindo: {
    parada: "Measure",
    carregando: "Measuring...",
    ouvindo: "Measuring...",
    parando: "Measuring...",
  } satisfies Record<Estado, string>,
  limpar: "Clear",
  erros: {
    "modelo-ausente": "Speech model not found.",
    "audio-invalido": "Could not read the audio file.",
    "som-indisponivel": "Could not capture the computer's sound.",
    "falha-inesperada": "Something went wrong. Please try again.",
  } satisfies Record<CodigoErro, string>,
};

/** Linhas mostradas no fim de uma medição, com a meta do projeto ao lado de cada número. */
export function descreverMedicao(medicao: Medicao): string[] {
  const segundos = (ms: number): string => (ms / 1000).toFixed(1);
  return [
    `Peak memory: ${medicao.memoriaMaximaMb.toFixed(0)} MB (goal: up to 500 MB)`,
    `Average CPU: ${medicao.processadorMedio.toFixed(1)}% (goal: up to 50%)`,
    `Delay: ${segundos(medicao.atrasoMedioMs)} s average, ${segundos(medicao.atrasoMaximoMs)} s maximum (goal: up to 2 s)`,
    `GPU acceleration: ${medicao.aceleracaoDeVideo ? "on" : "off"}`,
    medicao.computador,
  ];
}
