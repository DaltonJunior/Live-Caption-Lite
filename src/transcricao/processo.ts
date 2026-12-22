// Este arquivo roda em um processo separado, para a transcrição não travar a janela.
import type { EventoTranscricao } from "../compartilhado/transcricao";
import { lerAudio } from "./ler-audio";
import { criarRitmoDaFala, transcreverAudio } from "./transcrever-audio";
import { ErroTranscricao } from "./transcritor";
import { TranscritorKroko } from "./transcritor-kroko";

function enviar(evento: EventoTranscricao): void {
  process.parentPort.postMessage(evento);
}

async function executar(pastaModelo: string, caminhoAudio: string): Promise<void> {
  const transcritor = new TranscritorKroko(pastaModelo);
  const audio = lerAudio(caminhoAudio);
  await transcreverAudio(
    audio,
    transcritor,
    (atualizacao) => enviar({ tipo: "texto", ...atualizacao }),
    criarRitmoDaFala(),
  );
  enviar({ tipo: "fim" });
}

const [pastaModelo = "", caminhoAudio = ""] = process.argv.slice(2);

executar(pastaModelo, caminhoAudio).catch((erro: unknown) => {
  console.error("Falha na transcrição:", erro);
  enviar({
    tipo: "erro",
    codigo: erro instanceof ErroTranscricao ? erro.codigo : "falha-inesperada",
  });
});
