#include "system_monitor.h"
#include "windows_api.h"
#include <napi.h>


// Example: Get Windows version
Napi::Value GetWindowsVersion(const Napi::CallbackInfo &info) {
  Napi::Env env = info.Env();

  std::string version = WindowsAPI::GetOSVersion();
  return Napi::String::New(env, version);
}

// Example: Set application to run at Windows startup
Napi::Value SetWindowsStartup(const Napi::CallbackInfo &info) {
  Napi::Env env = info.Env();

  if (info.Length() < 1 || !info[0].IsBoolean()) {
    Napi::TypeError::New(env, "Boolean expected").ThrowAsJavaScriptException();
    return env.Null();
  }

  bool enable = info[0].As<Napi::Boolean>().Value();
  bool success = WindowsAPI::SetStartup(enable);

  return Napi::Boolean::New(env, success);
}

// Example: Show Windows notification
Napi::Value ShowNotification(const Napi::CallbackInfo &info) {
  Napi::Env env = info.Env();

  if (info.Length() < 2 || !info[0].IsString() || !info[1].IsString()) {
    Napi::TypeError::New(env, "Two strings expected (title, message)")
        .ThrowAsJavaScriptException();
    return env.Null();
  }

  std::string title = info[0].As<Napi::String>().Utf8Value();
  std::string message = info[1].As<Napi::String>().Utf8Value();

  bool success = WindowsAPI::ShowNotification(title, message);

  return Napi::Boolean::New(env, success);
}

// Get registry value
Napi::Value GetRegistryValue(const Napi::CallbackInfo &info) {
  Napi::Env env = info.Env();

  if (info.Length() < 2 || !info[0].IsString() || !info[1].IsString()) {
    Napi::TypeError::New(env, "Two strings expected (key, valueName)")
        .ThrowAsJavaScriptException();
    return env.Null();
  }

  std::string key = info[0].As<Napi::String>().Utf8Value();
  std::string valueName = info[1].As<Napi::String>().Utf8Value();

  std::string value = WindowsAPI::GetRegistryValue(key, valueName);

  return Napi::String::New(env, value);
}

// Set registry value
Napi::Value SetRegistryValue(const Napi::CallbackInfo &info) {
  Napi::Env env = info.Env();

  if (info.Length() < 3 || !info[0].IsString() || !info[1].IsString() ||
      !info[2].IsString()) {
    Napi::TypeError::New(env, "Three strings expected (key, valueName, value)")
        .ThrowAsJavaScriptException();
    return env.Null();
  }

  std::string key = info[0].As<Napi::String>().Utf8Value();
  std::string valueName = info[1].As<Napi::String>().Utf8Value();
  std::string value = info[2].As<Napi::String>().Utf8Value();

  bool success = WindowsAPI::SetRegistryValue(key, valueName, value);

  return Napi::Boolean::New(env, success);
}

// System Monitor: Get CPU Usage
Napi::Value GetCpuUsage(const Napi::CallbackInfo &info) {
  Napi::Env env = info.Env();
  double usage = SystemMonitor::GetCpuUsage();
  return Napi::Number::New(env, usage);
}

// System Monitor: Get Memory Info
Napi::Value GetMemoryInfo(const Napi::CallbackInfo &info) {
  Napi::Env env = info.Env();

  SystemMonitor::MemoryInfo mem = SystemMonitor::GetMemoryInfo();

  Napi::Object result = Napi::Object::New(env);
  result.Set("totalPhysical",
             Napi::Number::New(env, (double)mem.totalPhysical));
  result.Set("availablePhysical",
             Napi::Number::New(env, (double)mem.availablePhysical));
  result.Set("totalVirtual", Napi::Number::New(env, (double)mem.totalVirtual));
  result.Set("availableVirtual",
             Napi::Number::New(env, (double)mem.availableVirtual));
  result.Set("usagePercent", Napi::Number::New(env, mem.usagePercent));

  return result;
}

// System Monitor: Get Disk Info
Napi::Value GetDiskInfo(const Napi::CallbackInfo &info) {
  Napi::Env env = info.Env();

  std::string drive = "C:\\";
  if (info.Length() >= 1 && info[0].IsString()) {
    drive = info[0].As<Napi::String>().Utf8Value();
  }

  SystemMonitor::DiskInfo disk = SystemMonitor::GetDiskInfo(drive);

  Napi::Object result = Napi::Object::New(env);
  result.Set("totalBytes", Napi::Number::New(env, (double)disk.totalBytes));
  result.Set("freeBytes", Napi::Number::New(env, (double)disk.freeBytes));
  result.Set("usagePercent", Napi::Number::New(env, disk.usagePercent));

  return result;
}

// System Monitor: Get Process Count
Napi::Value GetProcessCount(const Napi::CallbackInfo &info) {
  Napi::Env env = info.Env();
  int count = SystemMonitor::GetProcessCount();
  return Napi::Number::New(env, count);
}

// System Monitor: Get Active Window Title
Napi::Value GetActiveWindowTitle(const Napi::CallbackInfo &info) {
  Napi::Env env = info.Env();
  std::string title = SystemMonitor::GetActiveWindowTitle();
  return Napi::String::New(env, title);
}

// System Monitor: Get Idle Time (seconds)
Napi::Value GetIdleTime(const Napi::CallbackInfo &info) {
  Napi::Env env = info.Env();
  unsigned long idleTime = SystemMonitor::GetIdleTime();
  return Napi::Number::New(env, idleTime);
}

// Initialize native addon
Napi::Object Init(Napi::Env env, Napi::Object exports) {
  // Windows API functions
  exports.Set(Napi::String::New(env, "getWindowsVersion"),
              Napi::Function::New(env, GetWindowsVersion));

  exports.Set(Napi::String::New(env, "setWindowsStartup"),
              Napi::Function::New(env, SetWindowsStartup));

  exports.Set(Napi::String::New(env, "showNotification"),
              Napi::Function::New(env, ShowNotification));

  exports.Set(Napi::String::New(env, "getRegistryValue"),
              Napi::Function::New(env, GetRegistryValue));

  exports.Set(Napi::String::New(env, "setRegistryValue"),
              Napi::Function::New(env, SetRegistryValue));

  // System Monitor functions
  exports.Set(Napi::String::New(env, "getCpuUsage"),
              Napi::Function::New(env, GetCpuUsage));

  exports.Set(Napi::String::New(env, "getMemoryInfo"),
              Napi::Function::New(env, GetMemoryInfo));

  exports.Set(Napi::String::New(env, "getDiskInfo"),
              Napi::Function::New(env, GetDiskInfo));

  exports.Set(Napi::String::New(env, "getProcessCount"),
              Napi::Function::New(env, GetProcessCount));

  exports.Set(Napi::String::New(env, "getActiveWindowTitle"),
              Napi::Function::New(env, GetActiveWindowTitle));

  exports.Set(Napi::String::New(env, "getIdleTime"),
              Napi::Function::New(env, GetIdleTime));

  return exports;
}

NODE_API_MODULE(native_addon, Init)
