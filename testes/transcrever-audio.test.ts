import { describe, expect, it } from "vitest";
import { transcreverAudio } from "../src/transcricao/transcrever-audio";
import type { Atualizacao, Audio, Transcritor } from "../src/transcricao/transcritor";

/** Transcritor de mentira: devolve respostas prontas e guarda o que recebeu. */
class TranscritorFalso implements Transcritor {
  readonly recebidos: Audio[] = [];

  constructor(
    private readonly respostas: Atualizacao[],
    private readonly final: Atualizacao,
  ) {}

  receber(audio: Audio): Atualizacao {
    this.recebidos.push(audio);
    return this.respostas.shift() ?? { texto: "", fraseConcluida: false };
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
    (posicaoMs) => Promise.resolve(posicoes.push(posicaoMs)),
  );
  return { atualizacoes, posicoes };
}

describe("transcreverAudio", () => {
  it("entrega o áudio em pedaços de 100 ms, sem perder o final", async () => {
    const transcritor = new TranscritorFalso([], { texto: "", fraseConcluida: true });
    const { posicoes } = await transcrever(0.25, transcritor);

    expect(transcritor.recebidos.map(({ amostras }) => amostras.length)).toEqual([100, 100, 50]);
    expect(posicoes).toEqual([100, 200, 250]);
  });

  it("avisa só quando o texto muda", async () => {
    const transcritor = new TranscritorFalso(
      [
        { texto: "", fraseConcluida: false },
        { texto: "hello", fraseConcluida: false },
        { texto: "hello", fraseConcluida: false },
      ],
      { texto: "hello world", fraseConcluida: true },
    );
    const { atualizacoes } = await transcrever(0.3, transcritor);

    expect(atualizacoes).toEqual([
      { texto: "hello", fraseConcluida: false },
      { texto: "hello world", fraseConcluida: true },
    ]);
  });

  it("avisa que a frase terminou mesmo sem mudança no texto", async () => {
    const transcritor = new TranscritorFalso(
      [
        { texto: "hello", fraseConcluida: false },
        { texto: "hello", fraseConcluida: true },
      ],
      { texto: "", fraseConcluida: true },
    );
    const { atualizacoes } = await transcrever(0.2, transcritor);

    expect(atualizacoes.at(-1)).toEqual({ texto: "hello", fraseConcluida: true });
  });
});
