import { describe, expect, it } from "vitest";
import { calcularMaximo, calcularMedia, resumir } from "../src/medicao/calculos";

describe("cálculos da medição", () => {
  it("calcula a média e o máximo", () => {
    expect(calcularMedia([10, 20, 60])).toBe(30);
    expect(calcularMaximo([10, 60, 20])).toBe(60);
  });

  it("devolve zero quando não há valores", () => {
    expect(calcularMedia([])).toBe(0);
    expect(calcularMaximo([])).toBe(0);
  });

  it("resume a memória em MB, o processador e o atraso", () => {
    const amostras = [
      { memoriaKb: 102_400, processador: 10 },
      { memoriaKb: 307_200, processador: 30 },
    ];

    expect(resumir(amostras, [500, 1500])).toEqual({
      memoriaMaximaMb: 300,
      processadorMedio: 20,
      atrasoMedioMs: 1000,
      atrasoMaximoMs: 1500,
    });
  });
});
