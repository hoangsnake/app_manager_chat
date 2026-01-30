import { useState, useEffect } from 'react'

function Versions(): React.JSX.Element {
  const [versions, setVersions] = useState<{ electron: string; chrome: string; node: string }>({
    electron: 'N/A',
    chrome: 'N/A',
    node: 'N/A'
  })

  useEffect(() => {
    // Try to get from systemInfo first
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
    <ul className="versions">
      <li className="electron-version">Electron v{versions.electron}</li>
      <li className="chrome-version">Chromium v{versions.chrome}</li>
      <li className="node-version">Node v{versions.node}</li>
    </ul>
  )
}

export default Versions
