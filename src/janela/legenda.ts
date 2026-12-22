/** Junta as frases já concluídas com a que ainda está sendo falada. */
export class Legenda {
  private concluidas = "";

  atualizar(texto: string, fraseConcluida: boolean): string {
    const completa = [this.concluidas, texto].filter(Boolean).join(" ");
    if (fraseConcluida) {
      this.concluidas = completa;
    }
    return completa;
  }
}
