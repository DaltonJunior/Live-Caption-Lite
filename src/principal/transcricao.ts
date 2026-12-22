import { join } from "node:path";
import { app, utilityProcess, type UtilityProcess } from "electron";
import type { EventoTranscricao, MensagemDoMotor } from "../compartilhado/transcricao";
import { Medidor } from "../medicao/medidor";

const PASTA_DO_MODELO = "sherpa-onnx-streaming-zipformer-en-kroko-2025-08-06";
// O áudio de exemplo tem 11 segundos, pouco para uma média confiável.
const SEGUNDOS_DA_MEDICAO = 60;

let processoAtual: UtilityProcess | undefined;

/** Liga o processo de transcrição com o áudio de exemplo. Só uma transcrição roda por vez. */
export function transcreverExemplo(
  enviar: (evento: EventoTranscricao) => void,
  medir: boolean,
): void {
  if (processoAtual) {
    return;
  }

  const raiz = app.getAppPath();
  const medidor = medir ? new Medidor() : undefined;
  const processo = utilityProcess.fork(join(__dirname, "..", "transcricao", "processo.js"), [
    join(raiz, "modelos", PASTA_DO_MODELO),
    join(raiz, "testes", "audios", "exemplo-kennedy.wav"),
    String(medir ? SEGUNDOS_DA_MEDICAO : 0),
  ]);
  processoAtual = processo;
  let terminou = false;

  const encerrar = (evento: EventoTranscricao): void => {
    terminou = true;
    processoAtual = undefined;
    medidor?.parar();
    enviar(evento);
  };

  processo.on("message", (mensagem: MensagemDoMotor) => {
    if (mensagem.tipo === "texto") {
      enviar(mensagem);
      return;
    }
    encerrar(
      mensagem.tipo === "fim"
        ? { tipo: "fim", medicao: medidor?.concluir(mensagem.atrasosMs) }
        : mensagem,
    );
    // Encerrar o processo devolve a memória usada pelo modelo.
    processo.kill();
  });

  // Se o motor fechar sozinho, a janela recebe um aviso em vez de esperar para sempre.
  processo.on("exit", () => {
    if (!terminou) {
      encerrar({ tipo: "erro", codigo: "falha-inesperada" });
    }
  });
}
