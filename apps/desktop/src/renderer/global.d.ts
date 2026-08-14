export interface IElectronAPI {
  selectDirectory: () => Promise<string | null>;
  loadSettings: () => Promise<any>;
  saveSettings: (settings: any) => Promise<{ success: boolean; error?: string }>;
}

declare global {
  interface Window {
    electronAPI: IElectronAPI;
  }
}
