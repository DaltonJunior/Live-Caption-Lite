import { describe, expect, it } from "vitest";
import {
  RelogioDaFala,
  repetirAudio,
  transcreverAudio,
} from "../src/transcricao/transcrever-audio";
import type { Audio } from "../src/compartilhado/audio";
import type { Atualizacao, Transcritor } from "../src/transcricao/transcritor";

/** Transcritor de mentira: devolve respostas prontas e guarda o que recebeu. */
class TranscritorFalso implements Transcritor {
  readonly recebidos: Audio[] = [];

  constructor(
    private readonly respostas: Atualizacao[],
    private readonly final: Atualizacao,
  ) {}

  receber(audio: Audio): Atualizacao {
    this.recebidos.push(audio);
    return this.respostas.shift() ?? { texto: "", fraseConcluida: false, instantesFalados: [] };
  }

  finalizar(): Atualizacao {
    return this.final;
  }
}

async function transcrever(segundos: number, transcritor: Transcritor) {
  const atualizacoes: Atualizacao[] = [];
  const posicoes: number[] = [];
  await transcreverAudio(
    { amostras: new Float32Array(1000 * segundos), taxa: 1000 },
    transcritor,
    (atualizacao) => atualizacoes.push(atualizacao),
    { agora: () => 0, esperarAte: (posicaoMs) => Promise.resolve(posicoes.push(posicaoMs)) },
  );
  return { atualizacoes, posicoes };
}

describe("transcreverAudio", () => {
  it("entrega o áudio em pedaços de 100 ms, sem perder o final", async () => {
    const transcritor = new TranscritorFalso([], {
      texto: "",
      fraseConcluida: true,
      instantesFalados: [],
    });
    const { posicoes } = await transcrever(0.25, transcritor);

    expect(transcritor.recebidos.map(({ amostras }) => amostras.length)).toEqual([100, 100, 50]);
    expect(posicoes).toEqual([100, 200, 250]);
  });

  it("avisa só quando o texto muda", async () => {
    const transcritor = new TranscritorFalso(
      [
        { texto: "", fraseConcluida: false, instantesFalados: [] },
        { texto: "hello", fraseConcluida: false, instantesFalados: [] },
        { texto: "hello", fraseConcluida: false, instantesFalados: [] },
      ],
      { texto: "hello world", fraseConcluida: true, instantesFalados: [] },
    );
    const { atualizacoes } = await transcrever(0.3, transcritor);

    expect(atualizacoes).toEqual([
      { texto: "hello", fraseConcluida: false, instantesFalados: [] },
      { texto: "hello world", fraseConcluida: true, instantesFalados: [] },
    ]);
  });

  it("avisa que a frase terminou mesmo sem mudança no texto", async () => {
    const transcritor = new TranscritorFalso(
      [
        { texto: "hello", fraseConcluida: false, instantesFalados: [] },
        { texto: "hello", fraseConcluida: true, instantesFalados: [] },
      ],
      { texto: "", fraseConcluida: true, instantesFalados: [] },
    );
    const { atualizacoes } = await transcrever(0.2, transcritor);

    expect(atualizacoes.at(-1)).toEqual({
      texto: "hello",
      fraseConcluida: true,
      instantesFalados: [],
    });
  });
});

describe("frases iguais seguidas", () => {
  it("mostra de novo uma frase repetida depois que a anterior terminou", async () => {
    const transcritor = new TranscritorFalso(
      [
        { texto: "yes", fraseConcluida: true, instantesFalados: [] },
        { texto: "yes", fraseConcluida: false, instantesFalados: [] },
      ],
      { texto: "", fraseConcluida: true, instantesFalados: [] },
    );
    const { atualizacoes } = await transcrever(0.2, transcritor);

    expect(atualizacoes.map(({ texto }) => texto)).toEqual(["yes", "yes"]);
  });
});

describe("RelogioDaFala", () => {
  it("espera o tempo real até a posição pedida", async () => {
    const inicio = performance.now();
    await new RelogioDaFala().esperarAte(100);

    // A folga de 5 ms cobre o arredondamento do temporizador do sistema.
    expect(performance.now() - inicio).toBeGreaterThanOrEqual(95);
  });
});

describe("repetirAudio", () => {
  it("repete o áudio até a duração pedida e termina com 2 segundos de silêncio", () => {
    const audio = { amostras: new Float32Array(10).fill(0.5), taxa: 10 };
    const { amostras, taxa } = repetirAudio(audio, 2.5);

    expect(taxa).toBe(10);
    expect(amostras.length).toBe(30 + 20);
    expect(amostras.slice(0, 30).every((amostra) => amostra === 0.5)).toBe(true);
    expect(amostras.slice(30).every((amostra) => amostra === 0)).toBe(true);
  });
});
