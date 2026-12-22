// A biblioteca não traz os tipos para TypeScript. Aqui ficam só os que o app usa.
declare module "sherpa-onnx-node" {
  export interface Onda {
    samples: Float32Array;
    sampleRate: number;
  }

  export interface ConfiguracaoReconhecedor {
    featConfig: { sampleRate: number; featureDim: number };
    modelConfig: {
      transducer: { encoder: string; decoder: string; joiner: string };
      tokens: string;
      numThreads: number;
      provider: "cpu";
    };
    decodingMethod: "greedy_search";
    enableEndpoint: boolean;
    rule1MinTrailingSilence: number;
    rule2MinTrailingSilence: number;
    rule3MinUtteranceLength: number;
  }

  export class OnlineStream {
    acceptWaveform(onda: Onda): void;
    inputFinished(): void;
  }

  export class OnlineRecognizer {
    constructor(configuracao: ConfiguracaoReconhecedor);
    createStream(): OnlineStream;
    isReady(fluxo: OnlineStream): boolean;
    decode(fluxo: OnlineStream): void;
    isEndpoint(fluxo: OnlineStream): boolean;
    reset(fluxo: OnlineStream): void;
    getResult(fluxo: OnlineStream): {
      text: string;
      /** Segundo em que cada trecho foi falado, contado a partir de start_time. */
      timestamps: number[];
      start_time: number;
    };
  }

  export function readWave(caminho: string, usarMemoriaExterna: boolean): Onda;
}
