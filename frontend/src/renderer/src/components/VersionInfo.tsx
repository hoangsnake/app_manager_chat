import { useState, useEffect } from 'react'

function VersionInfo(): React.JSX.Element {
  const [appVersion, setAppVersion] = useState<string>('')
  const [systemInfo, setSystemInfo] = useState<{
    runtime?: { electron: string; chrome: string; node: string }
  } | null>(null)

  useEffect(() => {
    // Load app version
    if (window.electronAPI?.app?.getVersion) {
      window.electronAPI.app.getVersion().then((version) => {
        setAppVersion(version)
      }).catch((err) => {
        console.error('Failed to get app version:', err)
        setAppVersion('Unknown')
      })
    }

    // Load system info for runtime versions
    if (window.electronAPI?.app?.getSystemInfo) {
      window.electronAPI.app.getSystemInfo().then((info) => {
        setSystemInfo(info)
      }).catch((err) => {
        console.error('Failed to get system info:', err)
      })
    }
  }, [])

  // Fallback to process.versions if available (Electron renderer usually has this)
  const versions = systemInfo?.runtime || (typeof process !== 'undefined' && process.versions ? {
    electron: process.versions.electron || 'N/A',
    chrome: process.versions.chrome || 'N/A',
    node: process.versions.node || 'N/A'
  } : {
    electron: 'N/A',
    chrome: 'N/A',
    node: 'N/A'
  })

  return (
    <div className="version-info">
      <div className="version-card">
        <h3>Application Version</h3>
        <p className="version-number">{appVersion || 'Loading...'}</p>
      </div>
      <div className="version-card">
        <h3>Runtime Versions</h3>
        <ul className="runtime-versions">
          <li>
            <span className="label">Electron:</span>
            <span className="value">v{versions.electron}</span>
          </li>
          <li>
            <span className="label">Chromium:</span>
            <span className="value">v{versions.chrome}</span>
          </li>
          <li>
            <span className="label">Node.js:</span>
            <span className="value">v{versions.node}</span>
          </li>
        </ul>
      </div>
    </div>
  )
}

export default VersionInfo

