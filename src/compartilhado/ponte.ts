import type { EventoTranscricao } from "./transcricao";

/** Tudo o que a janela pode pedir ao resto do app. Nada além disso fica acessível a ela. */
export interface PonteApp {
  transcreverExemplo(): void;
  aoReceberTranscricao(receber: (evento: EventoTranscricao) => void): void;
}

declare global {
  interface Window {
    ponteApp: PonteApp;
  }
}
