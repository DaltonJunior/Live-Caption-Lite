import type { Audio } from "../compartilhado/audio";
import { FiltroDeSilencio } from "./filtro-de-silencio.js";

const TAXA_DO_MODELO = 16_000;

export interface Captura {
  parar(): void;
}

/** Ouve tudo o que o computador está tocando e entrega em pedaços de 100 ms. */
export async function capturarSomDoComputador(
  aoReceber: (audio: Audio) => void,
  aoInterromper: () => void,
): Promise<Captura> {
  const fluxo = await navigator.mediaDevices.getDisplayMedia({
    // O Electron só libera o som junto com a imagem da tela.
    video: true,
    // Estes tratamentos são para microfone e estragariam o som do computador.
    audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
  });
  // A imagem é desligada na hora: o app nunca olha para ela.
  fluxo.getVideoTracks().forEach((faixa) => faixa.stop());

  const [som] = fluxo.getAudioTracks();
  if (!som) {
    throw new Error("O sistema não entregou o som do computador.");
  }

  // O navegador converte o som para a taxa pedida e junta os canais em um só.
  const contexto = new AudioContext({ sampleRate: TAXA_DO_MODELO });
  const parar = (): void => {
    som.stop();
    void contexto.close();
  };

  try {
    await contexto.audioWorklet.addModule(new URL("./processador.js", import.meta.url));
    const processador = new AudioWorkletNode(contexto, "processador-de-som", {
      channelCount: 1,
      channelCountMode: "explicit",
    });
    const filtro = new FiltroDeSilencio(TAXA_DO_MODELO);
    processador.port.onmessage = ({ data }: MessageEvent<Float32Array>) => {
      if (filtro.devePassar(data)) {
        aoReceber({ amostras: data, taxa: TAXA_DO_MODELO });
      }
    };
    // O processador não produz som. Ligá-lo à saída só faz o navegador mantê-lo funcionando.
    contexto.createMediaStreamSource(fluxo).connect(processador).connect(contexto.destination);
  } catch (erro) {
    parar();
    throw erro;
  }

  // Só acontece se o sistema cortar o som. Parar pelo botão não dispara este aviso.
  som.addEventListener("ended", aoInterromper);
  return { parar };
}
