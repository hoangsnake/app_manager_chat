import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'

interface UpdateStatus {
  status: 'checking' | 'available' | 'not-available' | 'downloaded' | 'error' | 'dev-mode'
  message?: string
  version?: string
  releaseDate?: string
  releaseNotes?: string
}

interface UpdateProgress {
  percent: number
  transferred: number
  total: number
}

function AutoUpdate(): React.JSX.Element {
  const [updateStatus, setUpdateStatus] = useState<UpdateStatus>({ status: 'not-available' })
  const [progress, setProgress] = useState<UpdateProgress | null>(null)
  const [isChecking, setIsChecking] = useState(false)
  const [isDownloading, setIsDownloading] = useState(false)
  const [showUpdateModal, setShowUpdateModal] = useState(false)
  const [updateInfo, setUpdateInfo] = useState<any>(null)

  useEffect(() => {
    // Set up progress listener
    let cleanupProgress: (() => void) | undefined
    if (window.electronAPI?.update?.onProgress) {
      cleanupProgress = window.electronAPI.update.onProgress((percent: number) => {
        // Note: electronAPI.update.onProgress only gives percent, not full progress object
        // We'll use getStatus to get more details
        setProgress({ percent, transferred: 0, total: 0 })
        setIsDownloading(true)
      })
    }

    // Set up update available listener - tự động hiển thị popup khi có update
    let cleanupUpdateAvailable: (() => void) | undefined
    if (window.electronAPI?.update?.onUpdateAvailable) {
      cleanupUpdateAvailable = window.electronAPI.update.onUpdateAvailable((updateInfo: any) => {
        console.log('Update available event received:', updateInfo)
        if (updateInfo.hasUpdate && updateInfo.latestVersion) {
          setUpdateInfo(updateInfo.latestVersion)
          setUpdateStatus({
            status: 'available',
            version: updateInfo.latestVersion.version,
            message: `Có phiên bản mới: ${updateInfo.latestVersion.version}`,
            releaseNotes: updateInfo.latestVersion.releaseNotes
          })
          // Tự động hiển thị popup khi có update
          setShowUpdateModal(true)
        }
      })
    }

    // Poll for status updates (only for download/install status, not for manual check)
    const statusInterval = setInterval(async () => {
      if (window.electronAPI?.update?.getStatus) {
        try {
          const status = await window.electronAPI.update.getStatus()
          if (status.downloaded) {
            setUpdateStatus({ status: 'downloaded', message: 'Đã tải xong. Sẵn sàng cài đặt!' })
            setIsDownloading(false)
            setProgress(null)
            // Hiển thị modal khi download xong
            setShowUpdateModal(true)
          } else if (status.downloading) {
            setIsDownloading(true)
            if (status.progress !== undefined) {
              setProgress({ percent: status.progress, transferred: 0, total: 0 })
            }
          } else if (status.error) {
            setUpdateStatus({ status: 'error', message: status.error })
            setIsChecking(false)
            setIsDownloading(false)
          }
          // Note: We don't update checking status from polling to avoid conflicts with manual check
        } catch {}
      }
    }, 1000)

    // Cleanup
    return () => {
      if (cleanupProgress) cleanupProgress()
      if (cleanupUpdateAvailable) cleanupUpdateAvailable()
      clearInterval(statusInterval)
    }
  }, [])

  const handleCheckForUpdates = async () => {
    // Set checking state immediately
    setIsChecking(true)
    setProgress(null)
    setUpdateStatus({ status: 'checking', message: 'Đang kiểm tra cập nhật...' })
    
    let timeoutId: NodeJS.Timeout | null = null
    timeoutId = setTimeout(() => {
      setIsChecking(false)
      setUpdateStatus({
        status: 'error',
        message: 'Hết thời gian chờ. Vui lòng thử lại.'
      })
    }, 30000) // 30 seconds timeout

    try {
      if (window.electronAPI?.update?.check) {
        const result = await window.electronAPI.update.check()
        
        if (result.hasUpdate && result.latestVersion) {
          setUpdateInfo(result.latestVersion)
          setUpdateStatus({
            status: 'available',
            version: result.latestVersion.version,
            message: `Có phiên bản mới: ${result.latestVersion.version}`,
            releaseNotes: result.latestVersion.releaseNotes
          })
          // Hiển thị popup ngay khi có update
          setShowUpdateModal(true)
        } else {
          setUpdateStatus({
            status: 'not-available',
            message: 'Bạn đang sử dụng phiên bản mới nhất'
          })
        }
      } else {
        setUpdateStatus({
          status: 'dev-mode',
          message: 'Chế độ phát triển - Auto Update không khả dụng'
        })
      }
    } catch (error) {
      console.error('Error checking for updates:', error)
      
      // Extract user-friendly error message
      let errorMessage = 'Không thể kiểm tra cập nhật. Vui lòng thử lại.'
      
      if (error instanceof Error) {
        errorMessage = error.message || errorMessage
        
        // Check for specific error types
        if (error.message.includes('ECONNREFUSED') || error.message.includes('không thể kết nối')) {
          errorMessage = 'Không thể kết nối đến server cập nhật. Vui lòng đảm bảo backend server đang chạy tại http://localhost:3000'
        } else if (error.message.includes('timeout') || error.message.includes('thời gian chờ')) {
          errorMessage = 'Hết thời gian chờ kết nối. Vui lòng thử lại sau.'
        }
      } else if (typeof error === 'object' && error !== null) {
        const err = error as any
        if (err.message) {
          errorMessage = err.message
        } else if (err.code === 'ECONNREFUSED') {
          errorMessage = 'Không thể kết nối đến server cập nhật. Vui lòng đảm bảo backend server đang chạy.'
        }
      }
      
      setUpdateStatus({
        status: 'error',
        message: errorMessage
      })
    } finally {
      if (timeoutId) {
        clearTimeout(timeoutId)
      }
      setIsChecking(false)
    }
  }

  const handleDownloadAndShowModal = async () => {
    setIsDownloading(true)
    try {
      if (window.electronAPI?.update?.download) {
        await window.electronAPI.update.download()
        // Sau khi download xong, hiển thị modal
        setShowUpdateModal(true)
      }
    } catch (error) {
      console.error('Error downloading update:', error)
      setUpdateStatus({
        status: 'error',
        message: 'Lỗi khi tải cập nhật. Vui lòng thử lại.'
      })
    } finally {
      setIsDownloading(false)
    }
  }

  const handleDownloadUpdate = async () => {
    setIsDownloading(true)
    try {
      if (window.electronAPI?.update?.download) {
        await window.electronAPI.update.download()
        setShowUpdateModal(true)
      }
    } catch (error) {
      console.error('Error downloading update:', error)
      setUpdateStatus({
        status: 'error',
        message: 'Lỗi khi tải cập nhật. Vui lòng thử lại.'
      })
    } finally {
      setIsDownloading(false)
    }
  }

  const handleInstallUpdate = async () => {
    setShowUpdateModal(false)
    if (window.electronAPI?.update?.install) {
      window.electronAPI.update.install()
    }
  }

  const getStatusMessage = () => {
    switch (updateStatus.status) {
      case 'checking':
        return 'Đang kiểm tra cập nhật...'
      case 'available':
        return `Có phiên bản mới: ${updateStatus.version || ''}`
      case 'not-available':
        return 'Bạn đang sử dụng phiên bản mới nhất'
      case 'downloaded':
        return 'Đã tải xong. Sẵn sàng cài đặt!'
      case 'error':
        return `Lỗi: ${updateStatus.message || 'Không xác định'}`
      case 'dev-mode':
        return 'Chế độ phát triển - Auto Update không khả dụng'
      default:
        return 'Chưa kiểm tra cập nhật'
    }
  }

  const getStatusClass = () => {
    switch (updateStatus.status) {
      case 'available':
      case 'downloaded':
        return 'status-success'
      case 'error':
        return 'status-error'
      case 'checking':
      case 'dev-mode':
        return 'status-info'
      default:
        return 'status-default'
    }
  }

  return (
    <div className="auto-update">
      <div className="update-header">
        <h2>🔄 Cập nhật tự động</h2>
        <button
          className="btn btn-primary"
          onClick={handleCheckForUpdates}
          disabled={isChecking || isDownloading}
        >
          {isChecking ? '⏳ Đang kiểm tra...' : '🔍 Kiểm tra cập nhật'}
        </button>
      </div>

      <div className={`update-status ${getStatusClass()} ${isChecking ? 'status-checking' : ''}`}>
        <div className="status-icon-wrapper">
          <div className="status-icon">
            {updateStatus.status === 'available' || updateStatus.status === 'downloaded' ? (
              <span className="icon-success">✓</span>
            ) : updateStatus.status === 'error' ? (
              <span className="icon-error">✗</span>
            ) : isChecking ? (
              <span className="icon-checking">⟳</span>
            ) : (
              <span className="icon-info">ℹ</span>
            )}
          </div>
        </div>
        <div className="status-content">
          <div className="status-message">{getStatusMessage()}</div>
          {updateStatus.releaseDate && (
            <div className="release-date">
              Ngày phát hành: {new Date(updateStatus.releaseDate).toLocaleDateString('vi-VN')}
            </div>
          )}
        </div>
      </div>

      {progress && (
        <div className="update-progress">
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${progress.percent}%` }}
            ></div>
          </div>
          <div className="progress-info">
            <span>{Math.round(progress.percent)}%</span>
            <span>
              {(progress.transferred / 1024 / 1024).toFixed(2)} MB /{' '}
              {(progress.total / 1024 / 1024).toFixed(2)} MB
            </span>
          </div>
        </div>
      )}

      <div className="update-actions">
        {updateStatus.status === 'available' && !isDownloading && (
          <button
            className="btn btn-success"
            onClick={handleDownloadUpdate}
            disabled={isDownloading}
          >
            {isDownloading ? '⏳ Đang tải...' : '⬇️ Tải cập nhật'}
          </button>
        )}
        {updateStatus.status === 'downloaded' && (
          <button className="btn btn-success" onClick={() => setShowUpdateModal(true)}>
            🚀 Cài đặt và khởi động lại
          </button>
        )}
      </div>

      {/* Update Modal Popup - Render outside DOM tree using Portal */}
      {showUpdateModal && (updateStatus.status === 'downloaded' || updateStatus.status === 'available') &&
        createPortal(
          <div className="modal-overlay" onClick={() => setShowUpdateModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>🚀 Có bản cập nhật mới!</h2>
                <button className="btn-icon" onClick={() => setShowUpdateModal(false)}>
                  ✕
                </button>
              </div>
              <div className="modal-body">
                <div className="update-modal-content">
                  <div className="update-version-info">
                    <p className="update-version-label">Phiên bản mới:</p>
                    <p className="update-version-value">{updateStatus.version || updateInfo?.version}</p>
                  </div>
                  {updateStatus.releaseNotes && (
                    <div className="update-release-notes">
                      <h3>Ghi chú phát hành:</h3>
                      <p>{updateStatus.releaseNotes}</p>
                    </div>
                  )}
                  {updateStatus.status === 'downloaded' ? (
                    <div className="update-ready-message">
                      <p>✅ Đã tải xong. Sẵn sàng cài đặt!</p>
                    </div>
                  ) : isDownloading ? (
                    <div className="update-downloading">
                      <p>⏳ Đang tải cập nhật...</p>
                      {progress && (
                        <div className="update-progress">
                          <div className="progress-bar">
                            <div
                              className="progress-fill"
                              style={{ width: `${progress.percent}%` }}
                            ></div>
                          </div>
                          <div className="progress-info">
                            <span>{Math.round(progress.percent)}%</span>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : null}
                </div>
              </div>
              <div className="modal-footer">
                <button
                  className="btn btn-secondary"
                  onClick={() => setShowUpdateModal(false)}
                  disabled={isDownloading}
                >
                  Để sau
                </button>
                {updateStatus.status === 'downloaded' ? (
                  <button className="btn btn-primary" onClick={handleInstallUpdate}>
                    🚀 Cài đặt ngay
                  </button>
                ) : updateStatus.status === 'available' && !isDownloading ? (
                  <button className="btn btn-primary" onClick={handleDownloadUpdate}>
                    ⬇️ Tải và cài đặt
                  </button>
                ) : null}
              </div>
            </div>
          </div>,
          document.body
        )
      }
    </div>
  )
}

export default AutoUpdate

