import { desktopCapturer, type Session } from "electron";

/** Deixa a janela ouvir o som do computador, e nega qualquer outro acesso, como câmera ou local. */
export function permitirSomDoComputador(sessao: Session): void {
  sessao.setPermissionCheckHandler((_conteudo, permissao) => permissao === "display-capture");
  sessao.setPermissionRequestHandler((_conteudo, permissao, responder) =>
    responder(permissao === "display-capture"),
  );

  sessao.setDisplayMediaRequestHandler((_pedido, responder) => {
    desktopCapturer
      // Tamanho zero evita gerar uma foto da tela, que o app não usa.
      .getSources({ types: ["screen"], thumbnailSize: { width: 0, height: 0 } })
      .then(([tela]) => responder(tela ? { video: tela, audio: "loopback" } : {}))
      .catch((erro: unknown) => {
        console.error("Não foi possível acessar o som do computador:", erro);
        responder({});
      });
  });
}
