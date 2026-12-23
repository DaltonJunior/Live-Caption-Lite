import { beforeEach, describe, expect, it } from "vitest";
import { type AreaRolavel, RolagemAutomatica } from "../src/janela/rolagem";

/** Imita a área do navegador: a posição nunca passa do fim do texto. */
class AreaSimulada implements AreaRolavel {
  readonly clientHeight = 100;
  scrollHeight = 300;
  private posicao = 0;

  get scrollTop(): number {
    return this.posicao;
  }

  set scrollTop(valor: number) {
    this.posicao = Math.max(0, Math.min(valor, this.scrollHeight - this.clientHeight));
  }
}

describe("RolagemAutomatica", () => {
  let area: AreaSimulada;
  let rolagem: RolagemAutomatica;

  function chegarTexto(): void {
    area.scrollHeight += 50;
    rolagem.acompanhar();
  }

  function usuarioRolarPara(posicao: number): void {
    area.scrollTop = posicao;
    rolagem.aoRolar();
  }

  beforeEach(() => {
    area = new AreaSimulada();
    rolagem = new RolagemAutomatica(area);
  });

  it("desce até o fim a cada texto novo", () => {
    chegarTexto();
    expect(area.scrollTop).toBe(250);

    chegarTexto();
    expect(area.scrollTop).toBe(300);
  });

  it("fica parada quando o usuário rola para cima", () => {
    chegarTexto();
    usuarioRolarPara(40);
    chegarTexto();

    expect(area.scrollTop).toBe(40);
  });

  it("volta a descer quando o usuário retorna ao fim", () => {
    chegarTexto();
    usuarioRolarPara(40);
    usuarioRolarPara(250);
    chegarTexto();

    expect(area.scrollTop).toBe(300);
  });

  it("aceita poucos pixels de diferença como fim, mas não uma linha inteira", () => {
    chegarTexto();
    usuarioRolarPara(250 - 8);
    chegarTexto();
    expect(area.scrollTop).toBe(300);

    usuarioRolarPara(300 - 9);
    chegarTexto();
    expect(area.scrollTop).toBe(291);
  });

  it("volta a acompanhar em uma nova transcrição", () => {
    chegarTexto();
    usuarioRolarPara(0);
    rolagem.reiniciar();
    chegarTexto();

    expect(area.scrollTop).toBe(300);
  });
});
