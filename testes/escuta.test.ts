import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Audio } from "../src/compartilhado/audio";
import { Escuta, type Estado } from "../src/janela/escuta";

const AUDIO: Audio = { amostras: new Float32Array([0.5]), taxa: 16_000 };

describe("Escuta", () => {
  let motor: { iniciar: () => void; enviarAudio: (audio: Audio) => void; parar: () => void };
  let captura: { parar: () => void };
  let estados: Estado[];
  let erros: string[];
  let receberSom: (audio: Audio) => void;
  let interromper: () => void;

  function criarEscuta(capturar = () => Promise.resolve(captura)): Escuta {
    return new Escuta(
      motor,
      (aoReceber, aoInterromper) => {
        receberSom = aoReceber;
        interromper = aoInterromper;
        return capturar();
      },
      { aoMudar: (estado) => estados.push(estado), aoFalhar: (codigo) => erros.push(codigo) },
    );
  }

  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    motor = { iniciar: vi.fn(), enviarAudio: vi.fn(), parar: vi.fn() };
    captura = { parar: vi.fn() };
    estados = [];
    erros = [];
  });

  it("inicia, leva o som ao motor, para e termina", async () => {
    const escuta = criarEscuta();
    await escuta.alternar();
    escuta.confirmarPronto();
    receberSom(AUDIO);
    expect(motor.enviarAudio).toHaveBeenCalledExactlyOnceWith(AUDIO);
    expect(captura.parar).not.toHaveBeenCalled();

    await escuta.alternar();
    expect(captura.parar).toHaveBeenCalledOnce();
    expect(motor.parar).toHaveBeenCalledOnce();

    escuta.encerrar();
    expect(estados).toEqual(["carregando", "ouvindo", "parando", "parada"]);
    expect(erros).toEqual([]);
  });

  it("aproveita o som que toca enquanto o modelo carrega", async () => {
    await criarEscuta().alternar();
    receberSom(AUDIO);

    expect(estados).toEqual(["carregando"]);
    expect(motor.enviarAudio).toHaveBeenCalledExactlyOnceWith(AUDIO);
  });

  it("ignora cliques enquanto carrega ou para", async () => {
    const escuta = criarEscuta();
    await escuta.alternar();
    await escuta.alternar();
    expect(motor.iniciar).toHaveBeenCalledOnce();
    expect(motor.parar).not.toHaveBeenCalled();

    escuta.confirmarPronto();
    await escuta.alternar();
    await escuta.alternar();
    expect(motor.iniciar).toHaveBeenCalledOnce();
    expect(motor.parar).toHaveBeenCalledOnce();
  });

  it("avisa e desliga o motor quando não consegue captar o som", async () => {
    await criarEscuta(() => Promise.reject(new Error("sem som"))).alternar();

    expect(erros).toEqual(["som-indisponivel"]);
    expect(motor.parar).toHaveBeenCalledOnce();
  });

  it("avisa e para quando o sistema corta o som no meio", async () => {
    const escuta = criarEscuta();
    await escuta.alternar();
    escuta.confirmarPronto();
    interromper();

    expect(erros).toEqual(["som-indisponivel"]);
    expect(captura.parar).toHaveBeenCalledOnce();
    expect(estados.at(-1)).toBe("parando");
  });

  it("desliga a captura quando o motor falha", async () => {
    const escuta = criarEscuta();
    await escuta.alternar();
    escuta.confirmarPronto();
    escuta.encerrar();

    expect(captura.parar).toHaveBeenCalledOnce();
    expect(estados.at(-1)).toBe("parada");
  });

  it("desliga uma captura que só respondeu depois de o motor falhar", async () => {
    const respostas: ((captura: { parar: () => void }) => void)[] = [];
    const escuta = criarEscuta(() => new Promise((responder) => respostas.push(responder)));
    const segundaCaptura = { parar: vi.fn() };

    const primeira = escuta.alternar();
    escuta.encerrar();
    const segunda = escuta.alternar();
    respostas[0]?.(captura);
    respostas[1]?.(segundaCaptura);
    await Promise.all([primeira, segunda]);

    // Só a captura da tentativa que está valendo pode continuar ligada.
    expect(captura.parar).toHaveBeenCalledOnce();
    expect(segundaCaptura.parar).not.toHaveBeenCalled();
  });

  it("pode recomeçar depois de parar", async () => {
    const escuta = criarEscuta();
    await escuta.alternar();
    escuta.confirmarPronto();
    await escuta.alternar();
    escuta.encerrar();
    await escuta.alternar();

    expect(motor.iniciar).toHaveBeenCalledTimes(2);
    expect(estados.at(-1)).toBe("carregando");
  });
});
