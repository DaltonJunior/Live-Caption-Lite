// O TypeScript não traz os tipos deste ambiente. Aqui ficam só os que o app usa.
declare abstract class AudioWorkletProcessor {
  readonly port: MessagePort;
  abstract process(entradas: Float32Array[][]): boolean;
}

declare function registerProcessor(
  nome: string,
  processador: new () => AudioWorkletProcessor,
): void;

/** Quantas amostras existem por segundo. */
declare const sampleRate: number;
