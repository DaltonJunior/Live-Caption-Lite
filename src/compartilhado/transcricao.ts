import type { Audio } from "./audio";
import type { Medicao } from "./medicao";

/** Problemas que a janela sabe explicar para o usuário. */
export type CodigoErro =
  "modelo-ausente" | "audio-invalido" | "som-indisponivel" | "falha-inesperada";

/** Avisos enviados durante uma transcrição, na ordem em que acontecem. */
export type EventoTranscricao =
  | { tipo: "pronto" }
  | { tipo: "texto"; texto: string; fraseConcluida: boolean }
  | { tipo: "fim"; medicao?: Medicao }
  | { tipo: "erro"; codigo: CodigoErro };

/** O que o processo principal manda para o processo de transcrição, ao ouvir ao vivo. */
export type ComandoParaMotor = { tipo: "audio"; audio: Audio } | { tipo: "parar" };

/** O que o processo de transcrição manda para o processo principal. */
export type MensagemDoMotor =
  Exclude<EventoTranscricao, { tipo: "fim" }> | { tipo: "fim"; atrasosMs: number[] };

/** Nomes das mensagens trocadas entre a janela e o processo principal. */
export type CanalIniciar = "transcricao:iniciar";
export type CanalAudio = "transcricao:audio";
export type CanalParar = "transcricao:parar";
export type CanalEvento = "transcricao:evento";
