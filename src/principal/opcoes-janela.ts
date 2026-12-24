import type { BrowserWindowConstructorOptions } from "electron";

/** Define o tamanho, o comportamento e as proteções da janela de legendas. */
export function criarOpcoesJanela(
  caminhoPonte: string,
  medir: boolean,
): BrowserWindowConstructorOptions {
  return {
    title: "Live Caption Lite",
    width: 720,
    height: 200,
    minWidth: 360,
    // Espaço para o botão e pelo menos uma linha de legenda, contando a barra de título.
    minHeight: 180,
    alwaysOnTop: true,
    autoHideMenuBar: true,
    backgroundColor: "#111111",
    // A janela só aparece quando a tela está pronta, para não piscar em branco.
    show: false,
    webPreferences: {
      preload: caminhoPonte,
      // Avisa a ponte que o app foi aberto para medir o desempenho.
      additionalArguments: medir ? ["--medir"] : [],
      // Proteções: a janela não acessa o computador, só o que a ponte oferece.
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      // O corretor ortográfico não tem uso em legendas.
      spellcheck: false,
    },
  };
}
