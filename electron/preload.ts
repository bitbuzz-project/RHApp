import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('api', {
  getPersonnel: () => ipcRenderer.invoke('get-personnel'),
  importExcel: () => ipcRenderer.invoke('import-excel'),
})