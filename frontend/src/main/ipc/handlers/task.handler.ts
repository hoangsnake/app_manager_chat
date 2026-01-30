import { dialog, ipcMain } from 'electron';
import * as fs from 'fs';
import { IPC_CHANNELS } from '../ipc.types';
import { TaskFilters, TaskService } from '../../services/task/TaskService';

export class TaskIpcHandler {
  constructor(private taskService: TaskService) {
    this.registerHandlers();
  }

  private registerHandlers(): void {
    ipcMain.handle(IPC_CHANNELS.TASKS_LIST, async (_event, filters?: TaskFilters) => {
      return await this.taskService.list(filters);
    });

    ipcMain.handle(IPC_CHANNELS.TASKS_CREATE, async (_event, payload) => {
      return await this.taskService.create(payload);
    });

    ipcMain.handle(IPC_CHANNELS.TASKS_UPDATE, async (_event, id: string, patch) => {
      return await this.taskService.update(id, patch);
    });

    ipcMain.handle(IPC_CHANNELS.TASKS_DELETE, async (_event, id: string) => {
      await this.taskService.remove(id);
      return { ok: true };
    });

    ipcMain.handle(IPC_CHANNELS.TASKS_STATS, async () => {
      return await this.taskService.stats();
    });

    ipcMain.handle(IPC_CHANNELS.TASKS_SEARCH, async (_event, term: string) => {
      return await this.taskService.search(term);
    });

    ipcMain.handle(IPC_CHANNELS.TASKS_EXPORT, async (_event, format: 'json' | 'csv') => {
      const content = await this.taskService.export(format);
      const result = await dialog.showSaveDialog({
        title: 'Export tasks',
        defaultPath: `tasks-export.${format}`,
        filters: [
          { name: 'Task Export', extensions: [format] },
          { name: 'All Files', extensions: ['*'] },
        ],
      });

      if (result.canceled || !result.filePath) {
        return { saved: false };
      }

      await fs.promises.writeFile(result.filePath, content, 'utf-8');
      return { saved: true, path: result.filePath };
    });

    ipcMain.handle(IPC_CHANNELS.TASKS_IMPORT, async (_event, format: 'json' | 'csv') => {
      const result = await dialog.showOpenDialog({
        title: 'Import tasks',
        properties: ['openFile'],
        filters: [
          { name: 'Task Data', extensions: [format] },
          { name: 'All Files', extensions: ['*'] },
        ],
      });

      if (result.canceled || !result.filePaths.length) {
        return { imported: 0 };
      }

      const filePath = result.filePaths[0];
      const content = await fs.promises.readFile(filePath, 'utf-8');
      return await this.taskService.import(content, format);
    });
  }
}


