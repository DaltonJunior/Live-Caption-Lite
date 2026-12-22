import type { Medicao } from "./medicao";

/** Problemas que a janela sabe explicar para o usuário. */
export type CodigoErro = "modelo-ausente" | "audio-invalido" | "falha-inesperada";

/** Avisos enviados durante uma transcrição, na ordem em que acontecem. */
export type EventoTranscricao =
  | { tipo: "texto"; texto: string; fraseConcluida: boolean }
  | { tipo: "fim"; medicao?: Medicao }
  | { tipo: "erro"; codigo: CodigoErro };

/** O que o processo de transcrição manda para o processo principal. */
export type MensagemDoMotor =
  Exclude<EventoTranscricao, { tipo: "fim" }> | { tipo: "fim"; atrasosMs: number[] };

/** Nomes das mensagens trocadas entre a janela e o processo principal. */
export type CanalIniciar = "transcricao:iniciar";
export type CanalEvento = "transcricao:evento";
