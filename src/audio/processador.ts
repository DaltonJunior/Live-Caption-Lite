// Este arquivo roda na linha de execução do áudio, separada da tela, para não perder som.
import { Fatiador } from "./fatiador.js";

const PEDACOS_POR_SEGUNDO = 10;

class ProcessadorDeSom extends AudioWorkletProcessor {
  private readonly fatiador = new Fatiador(sampleRate / PEDACOS_POR_SEGUNDO, (pedaco) =>
    this.port.postMessage(pedaco, [pedaco.buffer]),
  );

  process(entradas: Float32Array[][]): boolean {
    const canal = entradas[0]?.[0];
    if (canal) {
      this.fatiador.receber(canal);
    }
    return true;
  }
}

registerProcessor("processador-de-som", ProcessadorDeSom);
