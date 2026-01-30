/**
 * IPC Channel naming convention: app:<domain>:<action>
 * Single source of truth - imported by main, preload, and renderer
 */

export const IPC_CHANNELS = {
    // Window Management
    WINDOW_MINIMIZE: 'app:window:minimize',
    WINDOW_MAXIMIZE: 'app:window:maximize',
    WINDOW_CLOSE: 'app:window:close',
    WINDOW_SHOW_OVERLAY: 'app:window:show-overlay',
    WINDOW_HIDE_OVERLAY: 'app:window:hide-overlay',
    WINDOW_TOGGLE_TASKBAR: 'app:window:toggle-taskbar',
    WINDOW_SHOW_TRAY: 'app:window:show-tray',
    WINDOW_GET_STATE: 'app:window:get-state',
    WINDOW_SET_TASKBAR_PROGRESS: 'app:window:set-taskbar-progress',
    WINDOW_SET_TASKBAR_OVERLAY_ICON: 'app:window:set-taskbar-overlay-icon',
    WINDOW_FLASH_FRAME: 'app:window:flash-frame',
    WINDOW_SET_BADGE_COUNT: 'app:window:set-badge-count',
    WINDOW_OPEN_PAGE: 'app:window:open-page',
    WINDOW_CLOSE_PAGE: 'app:window:close-page',
    WINDOW_CLOSE_ALL_PAGES: 'app:window:close-all-pages',

    // Update Management
    UPDATE_CHECK: 'app:update:check',
    UPDATE_DOWNLOAD: 'app:update:download',
    UPDATE_INSTALL: 'app:update:install',
    UPDATE_STATUS: 'app:update:status',
    UPDATE_PROGRESS: 'app:update:progress',
    UPDATE_AVAILABLE: 'app:update:available',

    // System / Native
    SYSTEM_GET_INFO: 'app:system:get-info',
    SYSTEM_GET_PERFORMANCE: 'app:system:get-performance',
    NATIVE_EXECUTE: 'app:native:execute',
    NATIVE_IS_AVAILABLE: 'app:native:is-available',
    NATIVE_GET_STATUS: 'app:native:get-status',

    // Windows Native Functions
    NATIVE_GET_WINDOWS_VERSION: 'app:native:get-windows-version',
    NATIVE_SET_WINDOWS_STARTUP: 'app:native:set-windows-startup',
    NATIVE_SHOW_NOTIFICATION: 'app:native:show-notification',
    NATIVE_GET_REGISTRY_VALUE: 'app:native:get-registry-value',
    NATIVE_SET_REGISTRY_VALUE: 'app:native:set-registry-value',

    // App Info
    APP_GET_VERSION: 'app:info:version',
    APP_GET_PLATFORM: 'app:info:platform',
    APP_QUIT: 'app:quit',

    // Tasks
    TASKS_LIST: 'app:tasks:list',
    TASKS_CREATE: 'app:tasks:create',
    TASKS_UPDATE: 'app:tasks:update',
    TASKS_DELETE: 'app:tasks:delete',
    TASKS_STATS: 'app:tasks:stats',
    TASKS_SEARCH: 'app:tasks:search',
    TASKS_EXPORT: 'app:tasks:export',
    TASKS_IMPORT: 'app:tasks:import',
    TASKS_OPEN_QUICK_ADD: 'app:tasks:open-quick-add',
    TASKS_SHOW_TODAY: 'app:tasks:show-today',
    TASKS_REMINDER: 'app:tasks:reminder',
    TASKS_OPEN_DETAIL: 'app:tasks:open-detail',
} as const;

export type IpcChannel = (typeof IPC_CHANNELS)[keyof typeof IPC_CHANNELS];
