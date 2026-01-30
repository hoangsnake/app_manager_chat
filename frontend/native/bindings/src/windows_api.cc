#include "windows_api.h"

#ifdef _WIN32
#include <windows.h>
#include <string>
#include <sstream>

std::string WindowsAPI::GetOSVersion() {
  OSVERSIONINFOEX osvi;
  ZeroMemory(&osvi, sizeof(OSVERSIONINFOEX));
  osvi.dwOSVersionInfoSize = sizeof(OSVERSIONINFOEX);
  
  #pragma warning(disable: 4996) // GetVersionEx is deprecated but used for example
  if (GetVersionEx((OSVERSIONINFO*)&osvi)) {
    std::stringstream ss;
    ss << osvi.dwMajorVersion << "." << osvi.dwMinorVersion << "." << osvi.dwBuildNumber;
    return ss.str();
  }
  #pragma warning(default: 4996)
  
  return "Unknown";
}

bool WindowsAPI::SetStartup(bool enable) {
  HKEY hKey;
  const char* czStartName = "ElectronAutoUpdateApp";
  
  // Get current executable path
  char exePath[MAX_PATH];
  GetModuleFileNameA(NULL, exePath, MAX_PATH);
  
  LONG lnRes = RegOpenKeyEx(
    HKEY_CURRENT_USER,
    "SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Run",
    0,
    KEY_WRITE,
    &hKey
  );
  
  if (lnRes != ERROR_SUCCESS) {
    return false;
  }
  
  bool success = false;
  
  if (enable) {
    lnRes = RegSetValueEx(
      hKey,
      czStartName,
      0,
      REG_SZ,
      (LPBYTE)exePath,
      strlen(exePath) + 1
    );
    success = (lnRes == ERROR_SUCCESS);
  } else {
    lnRes = RegDeleteValue(hKey, czStartName);
    success = (lnRes == ERROR_SUCCESS || lnRes == ERROR_FILE_NOT_FOUND);
  }
  
  RegCloseKey(hKey);
  return success;
}

bool WindowsAPI::ShowNotification(const std::string& title, const std::string& message) {
  // Windows 10+ Toast notification would require more complex implementation
  // This is a simple MessageBox for demonstration
  MessageBoxA(NULL, message.c_str(), title.c_str(), MB_OK | MB_ICONINFORMATION);
  return true;
}

std::string WindowsAPI::GetRegistryValue(const std::string& key, const std::string& valueName) {
  HKEY hKey;
  char buffer[512];
  DWORD bufferSize = sizeof(buffer);
  
  LONG lnRes = RegOpenKeyExA(
    HKEY_CURRENT_USER,
    key.c_str(),
    0,
    KEY_READ,
    &hKey
  );
  
  if (lnRes != ERROR_SUCCESS) {
    return "";
  }
  
  lnRes = RegQueryValueExA(
    hKey,
    valueName.c_str(),
    NULL,
    NULL,
    (LPBYTE)buffer,
    &bufferSize
  );
  
  RegCloseKey(hKey);
  
  if (lnRes == ERROR_SUCCESS) {
    return std::string(buffer);
  }
  
  return "";
}

bool WindowsAPI::SetRegistryValue(const std::string& key, const std::string& valueName, const std::string& value) {
  HKEY hKey;
  
  LONG lnRes = RegCreateKeyExA(
    HKEY_CURRENT_USER,
    key.c_str(),
    0,
    NULL,
    REG_OPTION_NON_VOLATILE,
    KEY_WRITE,
    NULL,
    &hKey,
    NULL
  );
  
  if (lnRes != ERROR_SUCCESS) {
    return false;
  }
  
  lnRes = RegSetValueExA(
    hKey,
    valueName.c_str(),
    0,
    REG_SZ,
    (LPBYTE)value.c_str(),
    value.length() + 1
  );
  
  RegCloseKey(hKey);
  return (lnRes == ERROR_SUCCESS);
}

#else
// Non-Windows platforms - stub implementations

std::string WindowsAPI::GetOSVersion() {
  return "Not Windows";
}

bool WindowsAPI::SetStartup(bool enable) {
  return false;
}

bool WindowsAPI::ShowNotification(const std::string& title, const std::string& message) {
  return false;
}

std::string WindowsAPI::GetRegistryValue(const std::string& key, const std::string& valueName) {
  return "";
}

bool WindowsAPI::SetRegistryValue(const std::string& key, const std::string& valueName, const std::string& value) {
  return false;
}

#endif

