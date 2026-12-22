import { contextBridge, ipcRenderer } from "electron";
import type { PonteApp } from "../compartilhado/ponte";
import type { CanalEvento, CanalIniciar, EventoTranscricao } from "../compartilhado/transcricao";

const CANAL_INICIAR: CanalIniciar = "transcricao:iniciar";
const CANAL_EVENTO: CanalEvento = "transcricao:evento";

const ponteApp: PonteApp = {
  versoes: {
    electron: process.versions.electron ?? "desconhecida",
    node: process.versions.node,
  },
  transcreverExemplo: () => ipcRenderer.send(CANAL_INICIAR),
  aoReceberTranscricao: (receber) => {
    ipcRenderer.on(CANAL_EVENTO, (_evento, dados: EventoTranscricao) => receber(dados));
  },
};

contextBridge.exposeInMainWorld("ponteApp", ponteApp);
