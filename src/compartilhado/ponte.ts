import type { EventoTranscricao } from "./transcricao";

/** Versões das tecnologias que estão rodando no app. */
export interface VersoesApp {
  electron: string;
  node: string;
}

/** Tudo o que a janela pode pedir ao resto do app. Nada além disso fica acessível a ela. */
export interface PonteApp {
  versoes: VersoesApp;
  transcreverExemplo(): void;
  aoReceberTranscricao(receber: (evento: EventoTranscricao) => void): void;
}

declare global {
  interface Window {
    ponteApp: PonteApp;
  }
}
