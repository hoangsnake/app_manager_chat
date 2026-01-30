#include "system_monitor.h"

#ifdef _WIN32
#include <pdh.h>
#include <psapi.h>
#include <tlhelp32.h>
#include <windows.h>


#pragma comment(lib, "pdh.lib")

static PDH_HQUERY cpuQuery = NULL;
static PDH_HCOUNTER cpuTotal = NULL;
static bool cpuInitialized = false;

void InitCpuQuery() {
  if (!cpuInitialized) {
    PdhOpenQuery(NULL, NULL, &cpuQuery);
    PdhAddEnglishCounter(cpuQuery, "\\Processor(_Total)\\% Processor Time",
                         NULL, &cpuTotal);
    PdhCollectQueryData(cpuQuery);
    cpuInitialized = true;
  }
}

double SystemMonitor::GetCpuUsage() {
  InitCpuQuery();

  PDH_FMT_COUNTERVALUE counterVal;
  PdhCollectQueryData(cpuQuery);
  PdhGetFormattedCounterValue(cpuTotal, PDH_FMT_DOUBLE, NULL, &counterVal);

  return counterVal.doubleValue;
}

SystemMonitor::MemoryInfo SystemMonitor::GetMemoryInfo() {
  MemoryInfo info = {0};

  MEMORYSTATUSEX memInfo;
  memInfo.dwLength = sizeof(MEMORYSTATUSEX);

  if (GlobalMemoryStatusEx(&memInfo)) {
    info.totalPhysical = memInfo.ullTotalPhys;
    info.availablePhysical = memInfo.ullAvailPhys;
    info.totalVirtual = memInfo.ullTotalVirtual;
    info.availableVirtual = memInfo.ullAvailVirtual;
    info.usagePercent = (double)memInfo.dwMemoryLoad;
  }

  return info;
}

SystemMonitor::DiskInfo SystemMonitor::GetDiskInfo(const std::string &drive) {
  DiskInfo info = {0};

  ULARGE_INTEGER freeBytesAvailable, totalBytes, freeBytes;

  if (GetDiskFreeSpaceExA(drive.c_str(), &freeBytesAvailable, &totalBytes,
                          &freeBytes)) {
    info.totalBytes = totalBytes.QuadPart;
    info.freeBytes = freeBytes.QuadPart;
    info.usagePercent = 100.0 * (1.0 - (double)freeBytes.QuadPart /
                                           (double)totalBytes.QuadPart);
  }

  return info;
}

int SystemMonitor::GetProcessCount() {
  int count = 0;

  HANDLE snapshot = CreateToolhelp32Snapshot(TH32CS_SNAPPROCESS, 0);
  if (snapshot != INVALID_HANDLE_VALUE) {
    PROCESSENTRY32 pe32;
    pe32.dwSize = sizeof(pe32);

    if (Process32First(snapshot, &pe32)) {
      do {
        count++;
      } while (Process32Next(snapshot, &pe32));
    }

    CloseHandle(snapshot);
  }

  return count;
}

std::string SystemMonitor::GetActiveWindowTitle() {
  char title[256] = {0};
  HWND hwnd = GetForegroundWindow();

  if (hwnd) {
    GetWindowTextA(hwnd, title, sizeof(title));
  }

  return std::string(title);
}

unsigned long SystemMonitor::GetIdleTime() {
  LASTINPUTINFO lii;
  lii.cbSize = sizeof(LASTINPUTINFO);

  if (GetLastInputInfo(&lii)) {
    return (GetTickCount() - lii.dwTime) / 1000;
  }

  return 0;
}

#else

double SystemMonitor::GetCpuUsage() { return 0.0; }

SystemMonitor::MemoryInfo SystemMonitor::GetMemoryInfo() {
  return {0, 0, 0, 0, 0.0};
}

SystemMonitor::DiskInfo SystemMonitor::GetDiskInfo(const std::string &drive) {
  return {0, 0, 0.0};
}

int SystemMonitor::GetProcessCount() { return 0; }

std::string SystemMonitor::GetActiveWindowTitle() { return ""; }

unsigned long SystemMonitor::GetIdleTime() { return 0; }

#endif
