import { readWave } from "sherpa-onnx-node";
import type { Audio } from "../compartilhado/audio";
import { ErroTranscricao } from "./transcritor";

/** Lê um arquivo WAV do computador. */
export function lerAudio(caminho: string): Audio {
  try {
    // O Electron não aceita a memória externa que a biblioteca usa por padrão, por isso o "false".
    const { samples, sampleRate } = readWave(caminho, false);
    return { amostras: samples, taxa: sampleRate };
  } catch (causa) {
    throw new ErroTranscricao(
      "audio-invalido",
      `Não foi possível ler ${caminho}: ${String(causa)}`,
    );
  }
}
