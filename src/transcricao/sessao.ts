import type { Audio } from "../compartilhado/audio";
import type { Atualizacao, Transcritor } from "./transcritor";

/** Uma transcrição do começo ao fim, com som ao vivo ou gravado. Só avisa quando o texto muda. */
export class SessaoDeTranscricao {
  private ultimoTexto = "";

  constructor(
    private readonly transcritor: Transcritor,
    private readonly aoAtualizar: (atualizacao: Atualizacao) => void,
  ) {}

  receber(audio: Audio): void {
    this.avisar(this.transcritor.receber(audio));
  }

  encerrar(): void {
    this.avisar(this.transcritor.finalizar());
  }

  private avisar(atualizacao: Atualizacao): void {
    const { texto, fraseConcluida } = atualizacao;
    if (texto && (texto !== this.ultimoTexto || fraseConcluida)) {
      this.aoAtualizar(atualizacao);
    }
    this.ultimoTexto = fraseConcluida ? "" : texto;
  }
}
