import type { Session } from "electron";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { permitirSomDoComputador } from "../src/principal/som-do-computador";

const buscarTelas = vi.hoisted(() => vi.fn<() => Promise<unknown[]>>());
vi.mock("electron", () => ({ desktopCapturer: { getSources: buscarTelas } }));

type Responder = (resposta: unknown) => void;

describe("permitirSomDoComputador", () => {
  let conferir: (conteudo: unknown, permissao: string) => boolean;
  let pedirPermissao: (conteudo: unknown, permissao: string, responder: Responder) => void;
  let pedirSom: (pedido: unknown, responder: Responder) => void;

  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    permitirSomDoComputador({
      setPermissionCheckHandler: (tratar: typeof conferir) => (conferir = tratar),
      setPermissionRequestHandler: (tratar: typeof pedirPermissao) => (pedirPermissao = tratar),
      setDisplayMediaRequestHandler: (tratar: typeof pedirSom) => (pedirSom = tratar),
    } as unknown as Session);
  });

  it.each([
    ["display-capture", true],
    ["media", false],
    ["geolocation", false],
  ])("responde ao pedido de %s com %s", (permissao, permitido) => {
    const responder = vi.fn();
    pedirPermissao(null, permissao, responder);

    expect(responder).toHaveBeenCalledExactlyOnceWith(permitido);
    expect(conferir(null, permissao)).toBe(permitido);
  });

  it("entrega o som do sistema junto com a primeira tela", async () => {
    buscarTelas.mockResolvedValue(["tela 1", "tela 2"]);
    const resposta = await new Promise((responder) => pedirSom(null, responder));

    expect(resposta).toEqual({ video: "tela 1", audio: "loopback" });
  });

  it("recusa o pedido, em vez de deixar a janela esperando, quando não há tela ou dá erro", async () => {
    buscarTelas.mockResolvedValueOnce([]);
    expect(await new Promise((responder) => pedirSom(null, responder))).toEqual({});

    buscarTelas.mockRejectedValueOnce(new Error("sem acesso"));
    expect(await new Promise((responder) => pedirSom(null, responder))).toEqual({});
  });
});
