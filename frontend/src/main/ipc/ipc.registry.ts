import { WindowManager } from '../window/WindowManager';
import { UpdateService } from '../services/update/UpdateService';
import { NativeService } from '../services/native/NativeService';
import { WindowIpcHandler } from './handlers/window.handler';
import { UpdateIpcHandler } from './handlers/update.handler';
import { AppIpcHandler } from './handlers/app.handler';
import { TaskIpcHandler } from './handlers/task.handler';
import { TaskService } from '../services/task/TaskService';

export class IpcRegistry {
  private static instance: IpcRegistry;

  private windowHandler?: WindowIpcHandler;
  private updateHandler?: UpdateIpcHandler;
  private appHandler?: AppIpcHandler;
  private taskHandler?: TaskIpcHandler;

  private constructor() {}

  static getInstance(): IpcRegistry {
    if (!IpcRegistry.instance) {
      IpcRegistry.instance = new IpcRegistry();
    }
    return IpcRegistry.instance;
  }

  registerAll(
    windowManager: WindowManager,
    updateService: UpdateService,
    nativeService: NativeService,
    taskService: TaskService,
  ): void {
    console.log('📡 Registering all IPC handlers...');

    try {
      console.log('  - Registering WindowIpcHandler...');
      this.windowHandler = new WindowIpcHandler(windowManager);
      console.log('  ✅ WindowIpcHandler registered');

      console.log('  - Registering UpdateIpcHandler...');
      this.updateHandler = new UpdateIpcHandler(updateService);
      console.log('  ✅ UpdateIpcHandler registered');

      console.log('  - Registering AppIpcHandler...');
      this.appHandler = new AppIpcHandler(nativeService);
      console.log('  ✅ AppIpcHandler registered');

      console.log('  - Registering TaskIpcHandler...');
      this.taskHandler = new TaskIpcHandler(taskService);
      console.log('  ✅ TaskIpcHandler registered');

      console.log('✅ All IPC handlers registered successfully');
    } catch (error) {
      console.error('❌ Error registering IPC handlers:', error);
      throw error;
    }
  }
}

