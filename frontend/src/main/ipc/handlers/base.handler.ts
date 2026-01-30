/**
 * Base IPC Handler - Common patterns for IPC handlers
 */

import { ipcMain, IpcMainInvokeEvent } from 'electron';
import type { IpcResponse } from '@shared/types';

export type IpcHandler<TArgs = unknown, TResult = unknown> = (
    event: IpcMainInvokeEvent,
    ...args: TArgs[]
) => Promise<TResult>;

/**
 * Creates a wrapped IPC handler with consistent error handling
 * Returns IpcResponse format: { success: boolean, data?: T, error?: string }
 */
export function createSafeHandler<TArgs = unknown, TResult = unknown>(
    channel: string,
    handler: (...args: TArgs[]) => Promise<TResult>
): void {
    ipcMain.handle(channel, async (_event: IpcMainInvokeEvent, ...args: TArgs[]): Promise<IpcResponse<TResult>> => {
        try {
            const data = await handler(...args);
            return { success: true, data };
        } catch (error) {
            console.error(`IPC Error [${channel}]:`, error);
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error',
            };
        }
    });
}

/**
 * Creates a simple IPC handler (without IpcResponse wrapper)
 */
export function createHandler<TArgs = unknown, TResult = unknown>(
    channel: string,
    handler: (...args: TArgs[]) => Promise<TResult>
): void {
    ipcMain.handle(channel, async (_event: IpcMainInvokeEvent, ...args: TArgs[]): Promise<TResult> => {
        return handler(...args);
    });
}

/**
 * Base class for IPC handlers
 */
export abstract class BaseIpcHandler {
    protected abstract readonly handlerName: string;

    protected log(message: string, ...args: unknown[]): void {
        console.log(`[${this.handlerName}] ${message}`, ...args);
    }

    protected error(message: string, ...args: unknown[]): void {
        console.error(`[${this.handlerName}] ${message}`, ...args);
    }
}
