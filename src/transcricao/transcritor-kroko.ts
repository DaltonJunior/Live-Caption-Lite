import { existsSync } from "node:fs";
import { join } from "node:path";
import { OnlineRecognizer, type OnlineStream } from "sherpa-onnx-node";
import type { Audio } from "../compartilhado/audio";
import { type Atualizacao, ErroTranscricao, type Transcritor } from "./transcritor";

const TAXA_DO_MODELO = 16_000;
const SEGUNDOS_DE_SILENCIO = 1;

/** Transcreve inglês em tempo real com o modelo Kroko. */
export class TranscritorKroko implements Transcritor {
  private readonly reconhecedor: OnlineRecognizer;
  private readonly fluxo: OnlineStream;
  private trechosLidos = 0;

  constructor(pastaModelo: string) {
    this.reconhecedor = new OnlineRecognizer({
      featConfig: { sampleRate: TAXA_DO_MODELO, featureDim: 80 },
      modelConfig: {
        transducer: {
          encoder: localizarArquivo(pastaModelo, "encoder.onnx"),
          decoder: localizarArquivo(pastaModelo, "decoder.onnx"),
          joiner: localizarArquivo(pastaModelo, "joiner.onnx"),
        },
        tokens: localizarArquivo(pastaModelo, "tokens.txt"),
        // Um núcleo basta e deixa o resto do computador livre.
        numThreads: 1,
        provider: "cpu",
      },
      decodingMethod: "greedy_search",
      // Regras, em segundos, para considerar que uma frase terminou.
      enableEndpoint: true,
      rule1MinTrailingSilence: 2.4,
      rule2MinTrailingSilence: 1.2,
      rule3MinUtteranceLength: 20,
    });
    this.fluxo = this.reconhecedor.createStream();
    // Sem um pouco de silêncio antes, o modelo erra as primeiras palavras.
    this.receberSilencio();
  }

  receber({ amostras, taxa }: Audio): Atualizacao {
    this.fluxo.acceptWaveform({ samples: amostras, sampleRate: taxa });
    this.processarPendentes();

    const novidade = this.lerNovidade();
    const fraseConcluida = this.reconhecedor.isEndpoint(this.fluxo);
    if (fraseConcluida) {
      this.reconhecedor.reset(this.fluxo);
      this.trechosLidos = 0;
    }
    return { ...novidade, fraseConcluida };
  }

  finalizar(): Atualizacao {
    // O modelo precisa de um pouco de silêncio no fim para soltar as últimas palavras.
    this.receberSilencio();
    this.fluxo.inputFinished();
    this.processarPendentes();
    return { ...this.lerNovidade(), fraseConcluida: true };
  }

  private receberSilencio(): void {
    const silencio = new Float32Array(TAXA_DO_MODELO * SEGUNDOS_DE_SILENCIO);
    this.fluxo.acceptWaveform({ samples: silencio, sampleRate: TAXA_DO_MODELO });
  }

  private processarPendentes(): void {
    while (this.reconhecedor.isReady(this.fluxo)) {
      this.reconhecedor.decode(this.fluxo);
    }
  }

  private lerNovidade(): Pick<Atualizacao, "texto" | "instantesFalados"> {
    const { text, timestamps, start_time: inicio } = this.reconhecedor.getResult(this.fluxo);
    // O silêncio colocado no começo não faz parte do áudio, por isso é descontado.
    const instantesFalados = timestamps
      .slice(this.trechosLidos)
      .map((instante) => inicio + instante - SEGUNDOS_DE_SILENCIO);
    this.trechosLidos = timestamps.length;
    return { texto: text.trim(), instantesFalados };
  }
}

function localizarArquivo(pasta: string, nome: string): string {
  const caminho = join(pasta, nome);
  if (!existsSync(caminho)) {
    throw new ErroTranscricao("modelo-ausente", `Arquivo do modelo não encontrado: ${caminho}`);
  }
  return caminho;
}
