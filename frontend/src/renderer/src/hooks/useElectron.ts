/**
 * useElectron - Custom hook for accessing Electron API
 * Type-safe wrapper for window.electronAPI
 */

export function useElectron() {
    return window.electronAPI;
}

export function useElectronWindow() {
    const api = useElectron();
    return api?.window;
}

export function useElectronUpdate() {
    const api = useElectron();
    return api?.update;
}

export function useElectronApp() {
    const api = useElectron();
    return api?.app;
}

export function useElectronNative() {
    const api = useElectron();
    return api?.native;
}

export function useElectronTasks() {
    const api = useElectron();
    return api?.tasks;
}
