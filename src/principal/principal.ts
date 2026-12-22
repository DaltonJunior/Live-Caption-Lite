import { join } from "node:path";
import { app, BrowserWindow, session } from "electron";
import { criarOpcoesJanela } from "./opcoes-janela";

async function abrirJanela(): Promise<void> {
  // Sem isto, o Electron baixa um dicionário da internet ao abrir, mesmo com o corretor desligado.
  session.defaultSession.setSpellCheckerLanguages([]);

  const caminhoPonte = join(__dirname, "..", "ponte", "ponte.js");
  const janela = new BrowserWindow(criarOpcoesJanela(caminhoPonte));

  // A janela só mostra a tela do app: não abre outras janelas nem navega para sites.
  janela.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  janela.webContents.on("will-navigate", (evento) => evento.preventDefault());
  janela.once("ready-to-show", () => janela.show());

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
