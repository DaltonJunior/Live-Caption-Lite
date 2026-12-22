/** Problemas que a janela sabe explicar para o usuário. */
export type CodigoErro = "modelo-ausente" | "audio-invalido" | "falha-inesperada";

/** Avisos enviados durante uma transcrição, na ordem em que acontecem. */
export type EventoTranscricao =
  | { tipo: "texto"; texto: string; fraseConcluida: boolean }
  | { tipo: "fim" }
  | { tipo: "erro"; codigo: CodigoErro };

/** Nomes das mensagens trocadas entre a janela e o processo principal. */
export type CanalIniciar = "transcricao:iniciar";
export type CanalEvento = "transcricao:evento";
