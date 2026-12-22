import { contextBridge } from "electron";
import type { PonteApp } from "../compartilhado/ponte";

const ponteApp: PonteApp = {
  versoes: {
    electron: process.versions.electron ?? "desconhecida",
    node: process.versions.node,
  },
};

contextBridge.exposeInMainWorld("ponteApp", ponteApp);
