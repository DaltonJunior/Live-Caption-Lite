/** Resultado de uma medição de desempenho. */
export interface Medicao {
  /** Maior memória usada, somando todos os processos do app. */
  memoriaMaximaMb: number;
  /** Uso médio, em relação ao processador inteiro do computador. */
  processadorMedio: number;
  /** Tempo entre a palavra ser falada e aparecer na legenda. */
  atrasoMedioMs: number;
  atrasoMaximoMs: number;
  aceleracaoDeVideo: boolean;
  computador: string;
}
