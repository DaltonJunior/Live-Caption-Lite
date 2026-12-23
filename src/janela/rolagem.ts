/** Medidas de uma área com rolagem, com os mesmos nomes que o navegador usa. */
export interface AreaRolavel {
  scrollTop: number;
  readonly scrollHeight: number;
  readonly clientHeight: number;
}

// Com zoom ou telas de alta resolução, o fim pode ficar alguns pixels fora da conta exata.
const TOLERANCIA_PX = 60;

/** Desce junto com o texto novo, a não ser que o usuário tenha rolado para cima para reler. */
export class RolagemAutomatica {
  private acompanhando = true;

  constructor(private readonly area: AreaRolavel) {}

  /** Chamar quando a área rolar. Só quem está no fim continua acompanhando. */
  aoRolar(): void {
    const { scrollTop, scrollHeight, clientHeight } = this.area;
    this.acompanhando = scrollHeight - scrollTop - clientHeight <= TOLERANCIA_PX;
  }

  /** Chamar depois de mudar o texto ou o tamanho da janela. */
  acompanhar(): void {
    if (this.acompanhando) {
      this.area.scrollTop = this.area.scrollHeight;
    }
  }

  /** Volta a acompanhar, mesmo que o usuário estivesse relendo o texto anterior. */
  reiniciar(): void {
    this.acompanhando = true;
    this.acompanhar();
  }
}
