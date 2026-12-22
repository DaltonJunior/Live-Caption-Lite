import { setTimeout as esperarMs } from "node:timers/promises";
import type { Atualizacao, Audio, Transcritor } from "./transcritor";

const PEDACOS_POR_SEGUNDO = 10;
const SEGUNDOS_DE_SILENCIO_FINAL = 2;

/** Marca o tempo da fala, em milissegundos desde o início do áudio. */
export interface Relogio {
  agora(): number;
  esperarAte(posicaoMs: number): Promise<unknown>;
}

/** Segue o tempo real, como se a pessoa estivesse falando agora. */
export class RelogioDaFala implements Relogio {
  private readonly inicio = performance.now();

  agora(): number {
    return performance.now() - this.inicio;
  }

  esperarAte(posicaoMs: number): Promise<unknown> {
    return esperarMs(Math.max(0, posicaoMs - this.agora()));
  }
}

/** Repete o áudio até passar da duração pedida e deixa um silêncio no final. */
export function repetirAudio({ amostras, taxa }: Audio, segundosMinimos: number): Audio {
  const vezes = Math.max(1, Math.ceil((segundosMinimos * taxa) / amostras.length));
  const silencio = SEGUNDOS_DE_SILENCIO_FINAL * taxa;
  const repetido = new Float32Array(amostras.length * vezes + silencio);
  for (let vez = 0; vez < vezes; vez += 1) {
    repetido.set(amostras, vez * amostras.length);
  }
  return { amostras: repetido, taxa };
}

/** Entrega o áudio em pedaços, como o microfone faria, e avisa sempre que o texto muda. */
export async function transcreverAudio(
  { amostras, taxa }: Audio,
  transcritor: Transcritor,
  aoAtualizar: (atualizacao: Atualizacao) => void,
  relogio: Relogio,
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
    await relogio.esperarAte(((inicio + pedaco.length) / taxa) * 1000);
    avisar(transcritor.receber({ amostras: pedaco, taxa }));
  }
  avisar(transcritor.finalizar());
}
