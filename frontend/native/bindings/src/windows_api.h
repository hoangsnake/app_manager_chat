#ifndef WINDOWS_API_H
#define WINDOWS_API_H

#include <string>

class WindowsAPI {
public:
  // Get Windows OS version
  static std::string GetOSVersion();
  
  // Set application to run at Windows startup
  static bool SetStartup(bool enable);
  
  // Show Windows notification
  static bool ShowNotification(const std::string& title, const std::string& message);
  
  // Get registry value (example)
  static std::string GetRegistryValue(const std::string& key, const std::string& valueName);
  
  // Set registry value (example)
  static bool SetRegistryValue(const std::string& key, const std::string& valueName, const std::string& value);
};

#endif // WINDOWS_API_H

