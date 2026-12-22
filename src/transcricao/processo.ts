// Este arquivo roda em um processo separado, para a transcrição não travar a janela.
import type { MensagemDoMotor } from "../compartilhado/transcricao";
import { lerAudio } from "./ler-audio";
import { RelogioDaFala, repetirAudio, transcreverAudio } from "./transcrever-audio";
import { ErroTranscricao } from "./transcritor";
import { TranscritorKroko } from "./transcritor-kroko";

function enviar(mensagem: MensagemDoMotor): void {
  process.parentPort.postMessage(mensagem);
}

async function executar(
  pastaModelo: string,
  caminhoAudio: string,
  segundosMinimos: number,
): Promise<void> {
  const transcritor = new TranscritorKroko(pastaModelo);
  const exemplo = lerAudio(caminhoAudio);
  const audio = segundosMinimos > 0 ? repetirAudio(exemplo, segundosMinimos) : exemplo;
  const relogio = new RelogioDaFala();
  const atrasosMs: number[] = [];

  await transcreverAudio(
    audio,
    transcritor,
    ({ texto, fraseConcluida, instantesFalados }) => {
      enviar({ tipo: "texto", texto, fraseConcluida });
      const agora = relogio.agora();
      atrasosMs.push(...instantesFalados.map((segundo) => agora - segundo * 1000));
    },
    relogio,
  );
  enviar({ tipo: "fim", atrasosMs });
}

const [pastaModelo = "", caminhoAudio = "", segundosMinimos = "0"] = process.argv.slice(2);

executar(pastaModelo, caminhoAudio, Number(segundosMinimos)).catch((erro: unknown) => {
  console.error("Falha na transcrição:", erro);
  enviar({
    tipo: "erro",
    codigo: erro instanceof ErroTranscricao ? erro.codigo : "falha-inesperada",
  });
});
