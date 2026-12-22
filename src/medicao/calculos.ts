/** Uso do app inteiro em um instante. */
export interface Amostra {
  memoriaKb: number;
  processador: number;
}

export interface Resumo {
  memoriaMaximaMb: number;
  processadorMedio: number;
  atrasoMedioMs: number;
  atrasoMaximoMs: number;
}

export function calcularMedia(valores: number[]): number {
  if (valores.length === 0) {
    return 0;
  }
  return valores.reduce((soma, valor) => soma + valor, 0) / valores.length;
}

export function calcularMaximo(valores: number[]): number {
  return valores.reduce((maior, valor) => Math.max(maior, valor), 0);
}

export function resumir(amostras: Amostra[], atrasosMs: number[]): Resumo {
  return {
    memoriaMaximaMb: calcularMaximo(amostras.map(({ memoriaKb }) => memoriaKb)) / 1024,
    processadorMedio: calcularMedia(amostras.map(({ processador }) => processador)),
    atrasoMedioMs: calcularMedia(atrasosMs),
    atrasoMaximoMs: calcularMaximo(atrasosMs),
  };
}
