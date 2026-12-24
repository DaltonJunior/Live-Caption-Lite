import type { Audio } from "../compartilhado/audio";
import type { CodigoErro } from "../compartilhado/transcricao";

export interface Atualizacao {
  texto: string;
  /** Verdadeiro quando a frase terminou e o próximo texto começa do zero. */
  fraseConcluida: boolean;
  /** Em que segundo do áudio foi falado cada trecho novo do texto. */
  instantesFalados: number[];
}

/** O que o app espera de qualquer motor de transcrição. Trocar de modelo é criar outra classe. */
export interface Transcritor {
  receber(audio: Audio): Atualizacao;
  finalizar(): Atualizacao;
}

export class ErroTranscricao extends Error {
  constructor(
    readonly codigo: CodigoErro,
    mensagem: string,
  ) {
    super(mensagem);
    this.name = "ErroTranscricao";
  }
}
