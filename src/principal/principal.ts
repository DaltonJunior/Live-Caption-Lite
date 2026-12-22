import { join } from "node:path";
import { app, BrowserWindow, ipcMain, session } from "electron";
import type { CanalEvento, CanalIniciar } from "../compartilhado/transcricao";
import { criarOpcoesJanela } from "./opcoes-janela";
import { transcreverExemplo } from "./transcricao";

const CANAL_INICIAR: CanalIniciar = "transcricao:iniciar";
const CANAL_EVENTO: CanalEvento = "transcricao:evento";

// Opções usadas pelos comandos "npm run medir" e "npm run medir:com-aceleracao".
const medir = app.commandLine.hasSwitch("medir");
// A tela só mostra texto. Desenhar sem a placa de vídeo economizou 65 MB no Windows.
if (!app.commandLine.hasSwitch("com-aceleracao")) {
  app.disableHardwareAcceleration();
}

async function abrirJanela(): Promise<void> {
  // Sem isto, o Electron baixa um dicionário da internet ao abrir, mesmo com o corretor desligado.
  session.defaultSession.setSpellCheckerLanguages([]);

  const caminhoPonte = join(__dirname, "..", "ponte", "ponte.js");
  const janela = new BrowserWindow(criarOpcoesJanela(caminhoPonte));

  // A janela só mostra a tela do app: não abre outras janelas nem navega para sites.
  janela.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  janela.webContents.on("will-navigate", (evento) => evento.preventDefault());
  janela.once("ready-to-show", () => janela.show());

  ipcMain.on(CANAL_INICIAR, () => {
    transcreverExemplo((evento) => {
      if (!janela.isDestroyed()) {
        janela.webContents.send(CANAL_EVENTO, evento);
      }
    }, medir);
  });

  await janela.loadFile(join(__dirname, "..", "janela", "index.html"));
}

app.on("window-all-closed", () => app.quit());

app
  .whenReady()
  .then(abrirJanela)
  .catch((erro: unknown) => {
    console.error("Não foi possível abrir o Live Caption Lite:", erro);
    app.exit(1);
  });
