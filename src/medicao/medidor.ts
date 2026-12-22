import { readFileSync } from "node:fs";
import { cpus, totalmem, version } from "node:os";
import { app, type ProcessMetric } from "electron";
import type { Medicao } from "../compartilhado/medicao";
import { type Amostra, resumir } from "./calculos";

const INTERVALO_MS = 1000;

/** Acompanha a memória e o processador de todos os processos do app durante a transcrição. */
export class Medidor {
  private readonly amostras: Amostra[] = [];
  private readonly temporizador: NodeJS.Timeout;

  constructor() {
    // A primeira leitura do processador é sempre zero: ela só marca o ponto de partida.
    app.getAppMetrics();
    this.temporizador = setInterval(() => this.amostras.push(lerAmostra()), INTERVALO_MS);
  }

  parar(): void {
    clearInterval(this.temporizador);
  }

  concluir(atrasosMs: number[]): Medicao {
    this.parar();
    return {
      ...resumir(this.amostras, atrasosMs),
      aceleracaoDeVideo: app.isHardwareAccelerationEnabled(),
      computador: descreverComputador(),
    };
  }
}

// No Linux, dois processos auxiliares do Electron (cerca de 30 MB) ficam fora desta lista.
function lerAmostra(): Amostra {
  const processos = app.getAppMetrics();
  return {
    memoriaKb: processos.reduce((soma, processo) => soma + lerMemoriaKb(processo), 0),
    processador: processos.reduce((soma, { cpu }) => soma + cpu.percentCPUUsage, 0),
  };
}

/** Conta a memória de cada processo sem somar duas vezes o que eles compartilham. */
function lerMemoriaKb({ pid, memory }: ProcessMetric): number {
  if (process.platform === "linux") {
    return lerMemoriaNoLinuxKb(pid) ?? memory.workingSetSize;
  }
  return memory.privateBytes ?? memory.workingSetSize;
}

function lerMemoriaNoLinuxKb(pid: number): number | undefined {
  try {
    const relatorio = readFileSync(`/proc/${pid}/smaps_rollup`, "utf8");
    const valor = /^Pss:\s+(\d+)/m.exec(relatorio)?.[1];
    return valor === undefined ? undefined : Number(valor);
  } catch {
    // O processo pode ter terminado ou ser protegido pelo sistema.
    return undefined;
  }
}

function descreverComputador(): string {
  const nucleos = cpus();
  const modelo = nucleos[0]?.model.trim() ?? "?";
  const memoriaGb = Math.round(totalmem() / 1024 ** 3);
  return `${modelo}, ${nucleos.length} threads, ${memoriaGb} GB RAM, ${version()}`;
}
