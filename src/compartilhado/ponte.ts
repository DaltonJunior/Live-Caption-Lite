import type { Audio } from "./audio";
import type { EventoTranscricao } from "./transcricao";

/** Tudo o que a janela pode pedir ao resto do app. Nada além disso fica acessível a ela. */
export interface PonteApp {
  /** Verdadeiro no "npm run medir", que transcreve o áudio de exemplo em vez do computador. */
  medindo: boolean;
  iniciar(): void;
  enviarAudio(audio: Audio): void;
  parar(): void;
  aoReceberTranscricao(receber: (evento: EventoTranscricao) => void): void;
}

declare global {
  interface Window {
    ponteApp: PonteApp;
  }
}
