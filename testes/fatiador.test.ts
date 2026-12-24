import { expect, it } from "vitest";
import { Fatiador } from "../src/audio/fatiador";

/** Som numerado de 0 em diante, para qualquer amostra perdida, repetida ou trocada aparecer. */
function numerar(inicio: number, quantidade: number): Float32Array {
  return Float32Array.from({ length: quantidade }, (_, indice) => inicio + indice);
}

it("junta blocos pequenos em pedaços do tamanho pedido, sem perder nem trocar amostras", () => {
  const pedacos: Float32Array[] = [];
  const fatiador = new Fatiador(5, (pedaco) => pedacos.push(pedaco));

  fatiador.receber(numerar(0, 3));
  expect(pedacos).toEqual([]);

  fatiador.receber(numerar(3, 3));
  fatiador.receber(numerar(6, 4));
  expect(pedacos).toEqual([numerar(0, 5), numerar(5, 5)]);
});

it("divide um bloco maior que o pedaço", () => {
  const pedacos: Float32Array[] = [];
  const fatiador = new Fatiador(4, (pedaco) => pedacos.push(pedaco));

  fatiador.receber(numerar(0, 10));
  fatiador.receber(numerar(10, 2));

  expect(pedacos).toEqual([numerar(0, 4), numerar(4, 4), numerar(8, 4)]);
});
