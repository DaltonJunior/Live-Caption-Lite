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
