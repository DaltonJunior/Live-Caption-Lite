import { contextBridge, ipcRenderer } from "electron";
import type { PonteApp } from "../compartilhado/ponte";
import type {
  CanalAudio,
  CanalEvento,
  CanalIniciar,
  CanalParar,
  EventoTranscricao,
} from "../compartilhado/transcricao";

const CANAL_INICIAR: CanalIniciar = "transcricao:iniciar";
const CANAL_AUDIO: CanalAudio = "transcricao:audio";
const CANAL_PARAR: CanalParar = "transcricao:parar";
const CANAL_EVENTO: CanalEvento = "transcricao:evento";

const ponteApp: PonteApp = {
  medindo: process.argv.includes("--medir"),
  iniciar: () => ipcRenderer.send(CANAL_INICIAR),
  enviarAudio: (audio) => ipcRenderer.send(CANAL_AUDIO, audio),
  parar: () => ipcRenderer.send(CANAL_PARAR),
  aoReceberTranscricao: (receber) => {
    ipcRenderer.on(CANAL_EVENTO, (_evento, dados: EventoTranscricao) => receber(dados));
  },
};

contextBridge.exposeInMainWorld("ponteApp", ponteApp);
