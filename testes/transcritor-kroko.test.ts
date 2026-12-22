import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { Legenda } from "../src/janela/legenda";
import { lerAudio } from "../src/transcricao/ler-audio";
import { transcreverAudio } from "../src/transcricao/transcrever-audio";
import { TranscritorKroko } from "../src/transcricao/transcritor-kroko";

const raiz = join(import.meta.dirname, "..");
const pastaModelo = join(raiz, "modelos", "sherpa-onnx-streaming-zipformer-en-kroko-2025-08-06");
const audioExemplo = join(raiz, "testes", "audios", "exemplo-kennedy.wav");

describe("erros conhecidos", () => {
  it("avisa quando o modelo não está na pasta", () => {
    expect(() => new TranscritorKroko("pasta-que-nao-existe")).toThrow(
      expect.objectContaining({ codigo: "modelo-ausente" }),
    );
  });

  it("avisa quando o arquivo não é um áudio válido", () => {
    expect(() => lerAudio(join(raiz, "package.json"))).toThrow(
      expect.objectContaining({ codigo: "audio-invalido" }),
    );
  });
});

// O modelo não vai para o GitHub, então este teste só roda onde ele foi baixado.
describe.skipIf(!existsSync(pastaModelo))("modelo Kroko", () => {
  it("transcreve o áudio de exemplo", async () => {
    const legenda = new Legenda();
    let texto = "";
    let avisos = 0;
    const instantes: number[] = [];

    await transcreverAudio(
      lerAudio(audioExemplo),
      new TranscritorKroko(pastaModelo),
      (atualizacao) => {
        texto = legenda.atualizar(atualizacao.texto, atualizacao.fraseConcluida);
        avisos += 1;
        instantes.push(...atualizacao.instantesFalados);
      },
      { agora: () => 0, esperarAte: () => Promise.resolve() },
    );

    const palavras = texto.toLowerCase().replace(/[^a-z ]/g, "");
    expect(palavras).toContain("and so my fellow americans");
    expect(palavras).toContain("what your country can do for you");
    expect(palavras).toContain("what you can do for your country");
    // O texto precisa aparecer aos poucos, e não só no final.
    expect(avisos).toBeGreaterThan(5);
    // A medição do atraso depende destes instantes: em ordem e dentro dos 11 segundos do áudio.
    expect(instantes).toEqual(instantes.toSorted((a, b) => a - b));
    expect(Math.min(...instantes)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...instantes)).toBeLessThanOrEqual(11);
  }, 30_000);
});
