import type { Captura } from "../audio/captura";
import type { Audio } from "../compartilhado/audio";
import type { CodigoErro } from "../compartilhado/transcricao";

export type Estado = "parada" | "carregando" | "ouvindo" | "parando";

interface Motor {
  iniciar(): void;
  enviarAudio(audio: Audio): void;
  parar(): void;
}

type Capturar = (aoReceber: (audio: Audio) => void, aoInterromper: () => void) => Promise<Captura>;

interface Avisos {
  aoMudar(estado: Estado): void;
  aoFalhar(codigo: CodigoErro): void;
}

/** Coordena o Start e o Stop: a captura do som de um lado e o motor de transcrição do outro. */
export class Escuta {
  private estado: Estado = "parada";
  private captura?: Captura;
  private sessao = 0;

  constructor(
    private readonly motor: Motor,
    private readonly capturar: Capturar,
    private readonly avisos: Avisos,
  ) {}

  /** O botão único: inicia se estiver parada e para se estiver ouvindo. */
  async alternar(): Promise<void> {
    if (this.estado === "parada") {
      await this.iniciar();
    } else if (this.estado === "ouvindo") {
      this.parar();
    }
  }

  /** Chamar quando o motor terminar de carregar o modelo. */
  confirmarPronto(): void {
    if (this.estado === "carregando") {
      this.mudar("ouvindo");
    }
  }

  /** Chamar quando o motor terminar, por pedido ou por erro. */
  encerrar(): void {
    this.desligarCaptura();
    this.mudar("parada");
  }

  private async iniciar(): Promise<void> {
    this.sessao += 1;
    const sessao = this.sessao;
    const estaValendo = (): boolean =>
      sessao === this.sessao && (this.estado === "carregando" || this.estado === "ouvindo");

    this.mudar("carregando");
    // A captura começa junto com o modelo. O que tocar enquanto ele carrega espera na fila.
    this.motor.iniciar();
    try {
      const captura = await this.capturar(
        (audio) => this.motor.enviarAudio(audio),
        () => this.falhar(),
      );
      if (estaValendo()) {
        this.captura = captura;
      } else {
        captura.parar();
      }
    } catch (erro) {
      console.error("Não foi possível captar o som do computador:", erro);
      if (estaValendo()) {
        this.falhar();
      }
    }
  }

  private parar(): void {
    this.desligarCaptura();
    this.mudar("parando");
    this.motor.parar();
  }

  private falhar(): void {
    this.avisos.aoFalhar("som-indisponivel");
    this.parar();
  }

  private desligarCaptura(): void {
    this.captura?.parar();
    this.captura = undefined;
  }

  private mudar(estado: Estado): void {
    this.estado = estado;
    this.avisos.aoMudar(estado);
  }
}
