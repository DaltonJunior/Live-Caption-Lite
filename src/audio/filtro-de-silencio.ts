// Abaixo de 0,1% do volume máximo, nem uma fala muito baixa é audível.
const VOLUME_MINIMO = 0.001;
// O modelo precisa de um pouco de silêncio para terminar a frase, por isso o corte não é imediato.
const SEGUNDOS_ATE_CORTAR = 3;

/** Descarta o silêncio prolongado, para o processador descansar quando nada está tocando. */
export class FiltroDeSilencio {
  // Começa como se o silêncio já fosse longo: só vale a pena transcrever quando houver som.
  private segundosEmSilencio = SEGUNDOS_ATE_CORTAR;

  constructor(private readonly taxa: number) {}

  devePassar(amostras: Float32Array): boolean {
    if (amostras.some((amostra) => Math.abs(amostra) >= VOLUME_MINIMO)) {
      this.segundosEmSilencio = 0;
      return true;
    }
    const passa = this.segundosEmSilencio < SEGUNDOS_ATE_CORTAR;
    this.segundosEmSilencio += amostras.length / this.taxa;
    return passa;
  }
}
