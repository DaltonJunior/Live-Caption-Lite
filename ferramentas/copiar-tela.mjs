// O TypeScript só gera os arquivos .js. Este script copia o HTML e o CSS para junto deles.
import { copyFile, mkdir } from "node:fs/promises";
import { join } from "node:path";

const raiz = join(import.meta.dirname, "..");
const origem = join(raiz, "src", "janela");
const destino = join(raiz, "dist", "janela");

await mkdir(destino, { recursive: true });
for (const arquivo of ["index.html", "janela.css"]) {
  await copyFile(join(origem, arquivo), join(destino, arquivo));
}
