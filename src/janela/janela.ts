import type { VersoesApp } from "../compartilhado/ponte";

function mostrarVersoes({ electron, node }: VersoesApp): void {
  const elemento = document.querySelector("#versoes");
  if (elemento) {
    elemento.textContent = `Electron ${electron} | Node.js ${node}`;
  }
}

mostrarVersoes(window.ponteApp.versoes);
