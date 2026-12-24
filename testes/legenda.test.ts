import { beforeEach, describe, expect, it } from "vitest";
import { Legenda } from "../src/janela/legenda";

describe("Legenda", () => {
  let legenda: Legenda;

  beforeEach(() => {
    legenda = new Legenda();
  });

  it("troca a frase em andamento e mantém as concluídas", () => {
    expect(legenda.atualizar("Good", false)).toBe("Good");
    expect(legenda.atualizar("Good morning.", true)).toBe("Good morning.");
    expect(legenda.atualizar("How", false)).toBe("Good morning. How");
    expect(legenda.atualizar("How are you?", true)).toBe("Good morning. How are you?");
  });

  it("limpa as frases concluídas", () => {
    legenda.atualizar("Good morning.", true);
    legenda.limpar();

    expect(legenda.atualizar("How are you?", false)).toBe("How are you?");
  });

  it("não traz de volta o começo da frase que foi limpo no meio da fala", () => {
    legenda.atualizar("Good morning", false);
    legenda.limpar();

    expect(legenda.atualizar("Good morning", false)).toBe("");
    expect(legenda.atualizar("Good morning everyone", false)).toBe("everyone");
    expect(legenda.atualizar("Good morning everyone here.", true)).toBe("everyone here.");
  });

  it("não deixa sobrar o final de uma palavra cortada pela limpeza", () => {
    legenda.atualizar("my fellow Amer", false);
    legenda.limpar();

    expect(legenda.atualizar("my fellow Americans", false)).toBe("");
    expect(legenda.atualizar("my fellow Americans ask not", false)).toBe("ask not");
  });

  it("mostra a frase seguinte inteira, mesmo que comece igual à que foi limpa", () => {
    legenda.atualizar("Good morning", false);
    legenda.limpar();
    legenda.atualizar("Good morning everyone.", true);

    expect(legenda.atualizar("Good morning again", false)).toBe("everyone. Good morning again");
  });

  it("aceita limpar mais de uma vez na mesma frase", () => {
    legenda.atualizar("one two", false);
    legenda.limpar();
    legenda.atualizar("one two three", false);
    legenda.limpar();

    expect(legenda.atualizar("one two three four", false)).toBe("four");
  });

  it("não guarda nada de uma frase já terminada ao limpar com a tela parada", () => {
    legenda.atualizar("Good morning", true);
    legenda.limpar();

    expect(legenda.atualizar("Good morning everyone", false)).toBe("Good morning everyone");
  });

  it("não corta um texto diferente do que foi limpo", () => {
    legenda.atualizar("and saw", false);
    legenda.limpar();

    expect(legenda.atualizar("So my fellow Americans", false)).toBe("So my fellow Americans");
  });
});
