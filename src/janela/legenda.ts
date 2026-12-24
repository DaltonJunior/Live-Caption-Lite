/** Junta as frases já concluídas com a que ainda está sendo falada. */
export class Legenda {
  private concluidas = "";
  private fraseAtual = "";
  // Começo da frase atual que o usuário limpou. O motor continua reenviando essa parte.
  private trechoLimpo = "";

  atualizar(texto: string, fraseConcluida: boolean): string {
    const visivel = this.removerTrechoLimpo(texto);
    const completa = [this.concluidas, visivel].filter(Boolean).join(" ");
    this.fraseAtual = texto;
    if (fraseConcluida) {
      this.concluidas = completa;
      this.fraseAtual = "";
      this.trechoLimpo = "";
    }
    return completa;
  }

  /** Apaga tudo. Da frase em andamento, só aparece o que for falado daqui para a frente. */
  limpar(): void {
    this.concluidas = "";
    this.trechoLimpo = this.fraseAtual;
  }

  private removerTrechoLimpo(texto: string): string {
    if (!this.trechoLimpo || !texto.startsWith(this.trechoLimpo)) {
      return texto;
    }
    // Se a limpeza cortou uma palavra ao meio, o resto dela também sai ("Amer" + "icans").
    return texto.slice(this.trechoLimpo.length).replace(/^\S+/, "").trim();
  }
}
