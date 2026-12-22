import { expect, it } from "vitest";
import { Legenda } from "../src/janela/legenda";

it("troca a frase em andamento e mantém as concluídas", () => {
  const legenda = new Legenda();

  expect(legenda.atualizar("Good", false)).toBe("Good");
  expect(legenda.atualizar("Good morning.", true)).toBe("Good morning.");
  expect(legenda.atualizar("How", false)).toBe("Good morning. How");
  expect(legenda.atualizar("How are you?", true)).toBe("Good morning. How are you?");
});
