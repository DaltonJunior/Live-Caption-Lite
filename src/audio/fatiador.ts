/** Junta os blocos minúsculos que o navegador entrega em pedaços do tamanho pedido. */
export class Fatiador {
  private pedaco: Float32Array<ArrayBuffer>;
  private preenchidas = 0;

  constructor(
    private readonly tamanho: number,
    private readonly aoCompletar: (pedaco: Float32Array<ArrayBuffer>) => void,
  ) {
    this.pedaco = new Float32Array(tamanho);
  }

  receber(bloco: Float32Array): void {
    let lidas = 0;
    while (lidas < bloco.length) {
      const parte = bloco.subarray(lidas, lidas + this.tamanho - this.preenchidas);
      this.pedaco.set(parte, this.preenchidas);
      this.preenchidas += parte.length;
      lidas += parte.length;

      if (this.preenchidas === this.tamanho) {
        this.aoCompletar(this.pedaco);
        this.pedaco = new Float32Array(this.tamanho);
        this.preenchidas = 0;
      }
    }
  }
}
