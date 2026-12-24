import { join } from "node:path";
import { app, utilityProcess, type UtilityProcess } from "electron";
import type { Audio } from "../compartilhado/audio";
import type {
  ComandoParaMotor,
  EventoTranscricao,
  MensagemDoMotor,
} from "../compartilhado/transcricao";
import { Medidor } from "../medicao/medidor";

const PASTA_DO_MODELO = "sherpa-onnx-streaming-zipformer-en-kroko-2025-08-06";
// O áudio de exemplo tem 11 segundos, pouco para uma média confiável.
const SEGUNDOS_DA_MEDICAO = 60;

let processoAtual: UtilityProcess | undefined;

/** Liga o processo de transcrição. Só uma transcrição roda por vez. */
export function iniciarTranscricao(
  enviar: (evento: EventoTranscricao) => void,
  medir: boolean,
): void {
  if (processoAtual) {
    return;
  }

  const raiz = app.getAppPath();
  const medidor = medir ? new Medidor() : undefined;
  const audioDeExemplo = join(raiz, "testes", "audios", "exemplo-kennedy.wav");
  const processo = utilityProcess.fork(join(__dirname, "..", "transcricao", "processo.js"), [
    join(raiz, "modelos", PASTA_DO_MODELO),
    ...(medir ? [audioDeExemplo, String(SEGUNDOS_DA_MEDICAO)] : []),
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
    if (mensagem.tipo === "pronto" || mensagem.tipo === "texto") {
      enviar(mensagem);
      return;
    }
    if (!terminou) {
      encerrar(
        mensagem.tipo === "fim"
          ? { tipo: "fim", medicao: medidor?.concluir(mensagem.atrasosMs) }
          : mensagem,
      );
    }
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

export function transcreverSom(audio: Audio): void {
  comandar({ tipo: "audio", audio });
}

/** Pede as últimas palavras e o encerramento. O aviso de fim chega pelo "enviar" do início. */
export function pararTranscricao(): void {
  comandar({ tipo: "parar" });
}

function comandar(comando: ComandoParaMotor): void {
  processoAtual?.postMessage(comando);
}
