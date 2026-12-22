import { describe, expect, it } from "vitest";
import { criarOpcoesJanela } from "../src/principal/opcoes-janela";

describe("criarOpcoesJanela", () => {
  const opcoes = criarOpcoesJanela("caminho/da/ponte.js");

  it("mantém a janela sempre visível sobre as outras", () => {
    expect(opcoes.alwaysOnTop).toBe(true);
  });

  it("usa a ponte informada", () => {
    expect(opcoes.webPreferences?.preload).toBe("caminho/da/ponte.js");
  });

  it("impede a janela de acessar o computador diretamente", () => {
    expect(opcoes.webPreferences).toMatchObject({
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    });
  });

  it("desliga o corretor ortográfico", () => {
    expect(opcoes.webPreferences?.spellcheck).toBe(false);
  });
});
