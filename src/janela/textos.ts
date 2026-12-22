import type { Medicao } from "../compartilhado/medicao";
import type { CodigoErro } from "../compartilhado/transcricao";

/** Textos que o usuário vê, reunidos aqui para facilitar uma futura troca de idioma. */
export const TEXTOS = {
  legendaVazia: "Captions will appear here.",
  transcrever: "Transcribe",
  transcrevendo: "Transcribing...",
  erros: {
    "modelo-ausente": "Speech model not found.",
    "audio-invalido": "Could not read the audio file.",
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
