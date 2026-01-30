/**
 * Shared types - single source of truth for all processes
 */

// Task domain types
export type {
    Task,
    Project,
    Tag,
    TaskStatus,
    TaskPriority,
    TimeView,
    TaskFilters,
    TaskStats,
} from './task.types';

// IPC types
export type {
    WindowOverlayIconPayload,
    FlashFramePayload,
    BadgeCountPayload,
    OpenPagePayload,
    ClosePagePayload,
    UpdateInfo,
    UpdateStatus,
    SystemInfo,
    NativeServiceStatus,
    IpcResponse,
} from './ipc.types';
