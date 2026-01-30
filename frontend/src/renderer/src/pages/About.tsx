import { useState, useEffect } from 'react'
import electronLogo from '../assets/electron.svg'

function About(): React.JSX.Element {
  const [appVersion, setAppVersion] = useState<string>('')
  const [versions, setVersions] = useState<{ electron: string; chrome: string; node: string }>({
    electron: 'N/A',
    chrome: 'N/A',
    node: 'N/A'
  })

  useEffect(() => {
    // Load app version
    if (window.electronAPI?.app?.getVersion) {
      window.electronAPI.app.getVersion().then((version) => {
        setAppVersion(version)
      }).catch(() => {
        setAppVersion('Unknown')
      })
    }

    // Load runtime versions
    if (window.electronAPI?.app?.getSystemInfo) {
      window.electronAPI.app.getSystemInfo().then((info) => {
        if (info.runtime) {
          setVersions({
            electron: info.runtime.electron,
            chrome: info.runtime.chrome,
            node: info.runtime.node
          })
        }
      }).catch(() => {
        // Fallback to process.versions if available
        if (typeof process !== 'undefined' && process.versions) {
          setVersions({
            electron: process.versions.electron || 'N/A',
            chrome: process.versions.chrome || 'N/A',
            node: process.versions.node || 'N/A'
          })
        }
      })
    } else if (typeof process !== 'undefined' && process.versions) {
      setVersions({
        electron: process.versions.electron || 'N/A',
        chrome: process.versions.chrome || 'N/A',
        node: process.versions.node || 'N/A'
      })
    }
  }, [])

  return (
    <div className="page-content">
      <div className="page-header">
        <h1>Giới thiệu</h1>
        <p>Thông tin về ứng dụng</p>
      </div>

      <div className="page-sections">
        <div className="section about-section">
          <div className="about-logo">
            <img alt="logo" className="logo" src={electronLogo} />
          </div>
          <h2>Electron Desktop App</h2>
          <p className="about-description">
            Ứng dụng desktop được xây dựng với Electron, React và TypeScript. Hỗ trợ quản lý version,
            auto-update, tích hợp native module và nhiều tính năng tiện ích khác.
            Tác giả: NGUYỄN VĂN HOÀNG
          </p>

          <div className="about-info">
            <div className="about-info-item">
              <strong>Phiên bản:</strong>
              <span>{appVersion || 'Loading...'}</span>
            </div>
            <div className="about-info-item">
              <strong>Electron:</strong>
              <span>v{versions.electron}</span>
            </div>
            <div className="about-info-item">
              <strong>Chromium:</strong>
              <span>v{versions.chrome}</span>
            </div>
            <div className="about-info-item">
              <strong>Node.js:</strong>
              <span>v{versions.node}</span>
            </div>
          </div>

          <div className="about-features">
            <h3>Tính năng chính</h3>
            <ul>
              <li>✓ Quản lý version và auto-update</li>
              <li>✓ Tích hợp Native C++ Module</li>
              <li>✓ Quản lý nhiều cửa sổ (Main, Overlay, Tray)</li>
              <li>✓ Kiểm soát Taskbar và Progress</li>
              <li>✓ Thông tin hệ thống chi tiết</li>
              <li>✓ Công cụ tiện ích (Text, Base64, JSON)</li>
              <li>✓ Nhật ký hoạt động</li>
              <li>✓ Cài đặt tùy chỉnh</li>
            </ul>
          </div>

          <div className="about-footer">
            <p>© 2024 Electron Desktop App. Được xây dựng với ❤️</p>
            <p className="about-tech">
              Powered by Electron, React, TypeScript & Native C++
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default About

