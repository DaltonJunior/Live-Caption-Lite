// Este arquivo roda em um processo separado, para a transcrição não travar a janela.
import type { ComandoParaMotor, MensagemDoMotor } from "../compartilhado/transcricao";
import { lerAudio } from "./ler-audio";
import { SessaoDeTranscricao } from "./sessao";
import { RelogioDaFala, repetirAudio, transcreverAudio } from "./transcrever-audio";
import { type Atualizacao, ErroTranscricao, type Transcritor } from "./transcritor";
import { TranscritorKroko } from "./transcritor-kroko";

function enviar(mensagem: MensagemDoMotor): void {
  process.parentPort.postMessage(mensagem);
}

function enviarTexto({ texto, fraseConcluida }: Atualizacao): void {
  enviar({ tipo: "texto", texto, fraseConcluida });
}

function avisarErro(erro: unknown): void {
  console.error("Falha na transcrição:", erro);
  enviar({
    tipo: "erro",
    codigo: erro instanceof ErroTranscricao ? erro.codigo : "falha-inesperada",
  });
}

/** Transcreve o som que chega do processo principal, até receber o pedido para parar. */
function ouvirAoVivo(transcritor: Transcritor): void {
  const sessao = new SessaoDeTranscricao(transcritor, enviarTexto);

  process.parentPort.on("message", ({ data }: { data: ComandoParaMotor }) => {
    try {
      if (data.tipo === "audio") {
        sessao.receber(data.audio);
      } else {
        sessao.encerrar();
        enviar({ tipo: "fim", atrasosMs: [] });
      }
    } catch (erro) {
      avisarErro(erro);
    }
  });
  enviar({ tipo: "pronto" });
}

/** Transcreve um arquivo no ritmo da fala e anota o atraso de cada palavra. */
async function medirComArquivo(
  transcritor: Transcritor,
  caminhoAudio: string,
  segundosMinimos: number,
): Promise<void> {
  const audio = repetirAudio(lerAudio(caminhoAudio), segundosMinimos);
  const relogio = new RelogioDaFala();
  const atrasosMs: number[] = [];

  await transcreverAudio(
    audio,
    transcritor,
    (atualizacao) => {
      enviarTexto(atualizacao);
      const agora = relogio.agora();
      atrasosMs.push(...atualizacao.instantesFalados.map((segundo) => agora - segundo * 1000));
    },
    relogio,
  );
  enviar({ tipo: "fim", atrasosMs });
}

const [pastaModelo = "", caminhoAudio, segundosMinimos] = process.argv.slice(2);

try {
  const transcritor = new TranscritorKroko(pastaModelo);
  if (caminhoAudio) {
    medirComArquivo(transcritor, caminhoAudio, Number(segundosMinimos)).catch(avisarErro);
  } else {
    ouvirAoVivo(transcritor);
  }
} catch (erro) {
  avisarErro(erro);
}
