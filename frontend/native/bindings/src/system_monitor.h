#ifndef SYSTEM_MONITOR_H
#define SYSTEM_MONITOR_H

#include <string>

namespace SystemMonitor {
    double GetCpuUsage();
    
    struct MemoryInfo {
        unsigned long long totalPhysical;
        unsigned long long availablePhysical;
        unsigned long long totalVirtual;
        unsigned long long availableVirtual;
        double usagePercent;
    };
    
    MemoryInfo GetMemoryInfo();
    
    struct DiskInfo {
        unsigned long long totalBytes;
        unsigned long long freeBytes;
        double usagePercent;
    };
    
    DiskInfo GetDiskInfo(const std::string& drive);
    
    int GetProcessCount();
    
    std::string GetActiveWindowTitle();
    
    unsigned long GetIdleTime();
}

#endif
