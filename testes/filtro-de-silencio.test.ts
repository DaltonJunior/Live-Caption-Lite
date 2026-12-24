import { beforeEach, describe, expect, it } from "vitest";
import { FiltroDeSilencio } from "../src/audio/filtro-de-silencio";

const TAXA = 1000;
const MEIO_SEGUNDO = TAXA / 2;

function som(volume: number): Float32Array {
  const amostras = new Float32Array(MEIO_SEGUNDO);
  // Uma única amostra negativa basta: o som oscila para os dois lados do zero.
  amostras[MEIO_SEGUNDO - 1] = -volume;
  return amostras;
}

describe("FiltroDeSilencio", () => {
  let filtro: FiltroDeSilencio;

  /** Entrega vários meios segundos de silêncio e conta quantos passaram. */
  function contarSilenciosQuePassam(quantidade: number): number {
    return Array.from({ length: quantidade }, () => filtro.devePassar(som(0))).filter(Boolean)
      .length;
  }

  beforeEach(() => {
    filtro = new FiltroDeSilencio(TAXA);
  });

  it("não deixa passar silêncio antes do primeiro som", () => {
    expect(contarSilenciosQuePassam(4)).toBe(0);
  });

  it("deixa passar uma fala baixa, mas não um ruído inaudível", () => {
    expect(filtro.devePassar(som(0.0005))).toBe(false);
    expect(filtro.devePassar(som(0.002))).toBe(true);
  });

  it("deixa passar 3 segundos de silêncio depois da fala, para a frase terminar", () => {
    filtro.devePassar(som(0.5));

    expect(contarSilenciosQuePassam(20)).toBe(6);
  });

  it("volta a contar os 3 segundos quando o som retorna", () => {
    filtro.devePassar(som(0.5));
    contarSilenciosQuePassam(20);

    expect(filtro.devePassar(som(0.5))).toBe(true);
    expect(contarSilenciosQuePassam(20)).toBe(6);
  });
});
