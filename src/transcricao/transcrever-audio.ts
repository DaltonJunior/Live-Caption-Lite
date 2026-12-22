import { setTimeout as esperarMs } from "node:timers/promises";
import type { Atualizacao, Audio, Transcritor } from "./transcritor";

const PEDACOS_POR_SEGUNDO = 10;

/** Espera até o áudio chegar ao ponto informado, em milissegundos desde o início. */
export type Ritmo = (posicaoMs: number) => Promise<unknown>;

/** Segue o relógio, como se a pessoa estivesse falando agora. */
export function criarRitmoDaFala(): Ritmo {
  const inicio = performance.now();
  return (posicaoMs) => esperarMs(Math.max(0, inicio + posicaoMs - performance.now()));
}

/** Entrega o áudio em pedaços, como o microfone faria, e avisa sempre que o texto muda. */
export async function transcreverAudio(
  { amostras, taxa }: Audio,
  transcritor: Transcritor,
  aoAtualizar: (atualizacao: Atualizacao) => void,
  ritmo: Ritmo,
): Promise<void> {
  const tamanho = Math.round(taxa / PEDACOS_POR_SEGUNDO);
  let ultimoTexto = "";

  const avisar = (atualizacao: Atualizacao): void => {
    const { texto, fraseConcluida } = atualizacao;
    if (texto && (texto !== ultimoTexto || fraseConcluida)) {
      aoAtualizar(atualizacao);
    }
    ultimoTexto = fraseConcluida ? "" : texto;
  };

  for (let inicio = 0; inicio < amostras.length; inicio += tamanho) {
    const pedaco = amostras.slice(inicio, inicio + tamanho);
    await ritmo(((inicio + pedaco.length) / taxa) * 1000);
    avisar(transcritor.receber({ amostras: pedaco, taxa }));
  }
  avisar(transcritor.finalizar());
}
