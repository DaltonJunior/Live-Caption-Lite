/** Som em números: cada amostra vai de -1 a 1, e a taxa diz quantas existem por segundo. */
export interface Audio {
  amostras: Float32Array;
  taxa: number;
}
