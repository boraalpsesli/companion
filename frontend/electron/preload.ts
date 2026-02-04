import { contextBridge, ipcRenderer } from 'electron';

// Expose type-safe API to renderer
contextBridge.exposeInMainWorld('electronAPI', {
    // Window controls
    minimize: () => ipcRenderer.invoke('window:minimize'),
    maximize: () => ipcRenderer.invoke('window:maximize'),
    close: () => ipcRenderer.invoke('window:close'),
    isMaximized: () => ipcRenderer.invoke('window:isMaximized'),

    // Platform info
    platform: process.platform
});

// Type declaration for TypeScript
declare global {
    interface Window {
        electronAPI: {
            minimize: () => Promise<void>;
            maximize: () => Promise<void>;
            close: () => Promise<void>;
            isMaximized: () => Promise<boolean>;
            platform: NodeJS.Platform;
        };
    }
}
