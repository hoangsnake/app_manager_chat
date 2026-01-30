import { useState } from 'react'

function NativeModule(): React.JSX.Element {
  const [nativeInfo, setNativeInfo] = useState<{
    success: boolean
    info?: string
    error?: string
  } | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleGetNativeInfo = async (): Promise<void> => {
    setIsLoading(true)
    try {
      if (window.electronAPI?.native?.isAvailable && window.electronAPI?.app?.getSystemInfo) {
        const isAvailable = await window.electronAPI.native.isAvailable()
        const systemInfo = await window.electronAPI.app.getSystemInfo()
        
        let infoText = ''
        if (isAvailable) {
          if (window.electronAPI.native.getWindowsVersion) {
            try {
              const winVersion = await window.electronAPI.native.getWindowsVersion()
              infoText += `Windows Version: ${winVersion}\n`
            } catch {}
          }
          infoText += `Platform: ${systemInfo.platform}\n`
          infoText += `Architecture: ${systemInfo.arch}\n`
          infoText += `Hostname: ${systemInfo.hostname || systemInfo.computerName || 'N/A'}\n`
          infoText += `Username: ${systemInfo.username || 'N/A'}\n`
          if (systemInfo.runtime) {
            infoText += `Electron: ${systemInfo.runtime.electron}\n`
            infoText += `Chrome: ${systemInfo.runtime.chrome}\n`
            infoText += `Node: ${systemInfo.runtime.node}\n`
          }
        }
        
        setNativeInfo({
          success: isAvailable,
          info: isAvailable ? infoText || 'Native Module đã được tải thành công' : undefined,
          error: isAvailable ? undefined : 'Native Module chưa sẵn sàng'
        })
      } else {
        setNativeInfo({
          success: false,
          error: 'Electron API không khả dụng'
        })
      }
    } catch (error) {
      setNativeInfo({
        success: false,
        error: (error as Error).message
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="native-module">
      <div className="native-header">
        <h2>Native C++ Module</h2>
        <button className="btn btn-primary" onClick={handleGetNativeInfo} disabled={isLoading}>
          {isLoading ? 'Đang tải...' : 'Kiểm tra Native Module'}
        </button>
      </div>

      {nativeInfo && (
        <div className={`native-result ${nativeInfo.success ? 'success' : 'error'}`}>
          {nativeInfo.success ? (
            <div>
              <div className="result-icon">✓</div>
              <div className="result-message">
                <strong>Native Module hoạt động:</strong>
                <pre>{nativeInfo.info || 'Module đã được tải thành công'}</pre>
              </div>
            </div>
          ) : (
            <div>
              <div className="result-icon">✗</div>
              <div className="result-message">
                <strong>Lỗi:</strong>
                <pre>{nativeInfo.error || 'Không thể tải Native Module'}</pre>
                <p className="hint">
                  Gợi ý: Chạy <code>npm run native:build</code> để build Native Module
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default NativeModule
