import { join } from "node:path";
import { app, utilityProcess, type UtilityProcess } from "electron";
import type { EventoTranscricao } from "../compartilhado/transcricao";

const PASTA_DO_MODELO = "sherpa-onnx-streaming-zipformer-en-kroko-2025-08-06";

let processoAtual: UtilityProcess | undefined;

/** Liga o processo de transcrição com o áudio de exemplo. Só uma transcrição roda por vez. */
export function transcreverExemplo(enviar: (evento: EventoTranscricao) => void): void {
  if (processoAtual) {
    return;
  }

  const raiz = app.getAppPath();
  const processo = utilityProcess.fork(join(__dirname, "..", "transcricao", "processo.js"), [
    join(raiz, "modelos", PASTA_DO_MODELO),
    join(raiz, "testes", "audios", "exemplo-kennedy.wav"),
  ]);
  processoAtual = processo;
  let terminou = false;

  processo.on("message", (evento: EventoTranscricao) => {
    if (evento.tipo === "texto") {
      enviar(evento);
      return;
    }
    // Encerrar o processo devolve a memória usada pelo modelo.
    terminou = true;
    processoAtual = undefined;
    processo.kill();
    enviar(evento);
  });

  // Se o motor fechar sozinho, a janela recebe um aviso em vez de esperar para sempre.
  processo.on("exit", () => {
    if (!terminou) {
      processoAtual = undefined;
      enviar({ tipo: "erro", codigo: "falha-inesperada" });
    }
  });
}
