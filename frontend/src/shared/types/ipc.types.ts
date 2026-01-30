/**
 * IPC Communication Types
 * Defines payload types for IPC messages between processes
 */

// Window IPC payloads
export interface WindowOverlayIconPayload {
    icon: string | null;
    description?: string;
}

export interface FlashFramePayload {
    flag: boolean;
}

export interface BadgeCountPayload {
    count: number;
}

export interface OpenPagePayload {
    page: string;
    id?: string;
}

export interface ClosePagePayload {
    id: string;
}

// Update IPC payloads
export interface UpdateInfo {
    version: string;
    releaseDate?: string;
    releaseNotes?: string;
}

export interface UpdateStatus {
    state: 'idle' | 'checking' | 'available' | 'downloading' | 'downloaded' | 'error';
    progress?: number;
    error?: string;
    updateInfo?: UpdateInfo;
}

// System info
export interface SystemInfo {
    platform: NodeJS.Platform;
    arch: string;
    version: string;
    hostname: string;
    memory: {
        total: number;
        free: number;
    };
}

// Native service status
export interface NativeServiceStatus {
    available: boolean;
    version?: string;
    features?: string[];
}

// Generic IPC response wrapper
export interface IpcResponse<T = unknown> {
    success: boolean;
    data?: T;
    error?: string;
}
