import { useEffect, useState } from 'react'

type PageInfo = { id: string; page: string; exists: boolean; visible: boolean }

interface WindowState {
  main: { exists: boolean; visible: boolean; skipTaskbar: boolean }
  overlay: { exists: boolean; visible: boolean }
  tray: { exists: boolean; visible: boolean }
  pages?: PageInfo[]
  taskbar?: {
    progress: number | null
    overlayIcon: { icon: string | null; description?: string } | null
    flashFrame: boolean
    badgeCount: number
  }
  taskbarProgress?: number | null // Legacy support
}

function WindowControls(): React.JSX.Element {
  const [overlayVisible, setOverlayVisible] = useState(false)
  const [skipTaskbar, setSkipTaskbar] = useState(false)
  const [taskbarProgress, setTaskbarProgressValue] = useState<number | null>(null)
  const [overlayIcon, setOverlayIcon] = useState<string | null>(null)
  const [flashFrame, setFlashFrame] = useState(false)
  const [badgeCount, setBadgeCount] = useState(0)
  const [state, setState] = useState<WindowState | null>(null)
  const [loading, setLoading] = useState(false)
  const [openingPage, setOpeningPage] = useState<string | null>(null)
  const [pageWindows, setPageWindows] = useState<string[]>([])
  const [closingAll, setClosingAll] = useState(false)

  const refreshState = async () => {
    if (window.electronAPI?.window?.getState) {
      const next = await window.electronAPI.window.getState()
      setState(next)
      setOverlayVisible(next.overlay.visible)
      setSkipTaskbar(next.main.skipTaskbar)
      setTaskbarProgressValue(next.taskbar?.progress ?? next.taskbarProgress ?? null)
      setOverlayIcon(next.taskbar?.overlayIcon?.icon ?? null)
      setFlashFrame(next.taskbar?.flashFrame ?? false)
      setBadgeCount(next.taskbar?.badgeCount ?? 0)
      setPageWindows(
        next.pages?.filter((p: PageInfo) => p.exists).map((p: PageInfo) => `${p.page}#${p.id.slice(-4)}${p.visible ? '' : ' (ẩn)'}`) ??
          []
      )
    }
  }

  useEffect(() => {
    refreshState().catch(() => {})
  }, [])

  const handleToggleOverlay = async () => {
    setLoading(true)
    try {
      if (overlayVisible) {
        if (window.electronAPI?.window?.hideOverlay) {
          window.electronAPI.window.hideOverlay()
          setOverlayVisible(false)
        }
      } else {
        if (window.electronAPI?.window?.showOverlay) {
          window.electronAPI.window.showOverlay()
          setOverlayVisible(true)
        }
      }
    } finally {
      setLoading(false)
    }
  }

  const handleToggleTaskbar = async () => {
    setLoading(true)
    try {
      if (window.electronAPI?.window?.toggleTaskbar) {
        const res = await window.electronAPI.window.toggleTaskbar()
        setSkipTaskbar(res.skip)
      }
    } finally {
      setLoading(false)
    }
  }

  const handleSetProgress = async (val: number | null) => {
    setLoading(true)
    try {
      if (window.electronAPI?.window?.setTaskbarProgress) {
        const res = await window.electronAPI.window.setTaskbarProgress(val)
        setTaskbarProgressValue(res.progress ?? null)
      }
    } finally {
      setLoading(false)
    }
  }

  const handleSetOverlayIcon = async (icon: string | null) => {
    setLoading(true)
    try {
      if (window.electronAPI?.window?.setTaskbarOverlayIcon) {
        const res = await window.electronAPI.window.setTaskbarOverlayIcon(icon, icon ? 'Notification' : undefined)
        setOverlayIcon(res.overlayIcon?.icon ?? null)
      }
    } finally {
      setLoading(false)
    }
  }

  const handleFlashFrame = async (flag: boolean) => {
    setLoading(true)
    try {
      if (window.electronAPI?.window?.flashFrame) {
        await window.electronAPI.window.flashFrame(flag)
        setFlashFrame(flag)
      }
    } finally {
      setLoading(false)
    }
  }

  const handleSetBadgeCount = async (count: number) => {
    setLoading(true)
    try {
      if (window.electronAPI?.window?.setBadgeCount) {
        const res = await window.electronAPI.window.setBadgeCount(count)
        setBadgeCount(res.badgeCount)
      }
    } finally {
      setLoading(false)
    }
  }

  const handleOpenPageWindow = async (page: string) => {
    setOpeningPage(page)
    try {
      if (window.electronAPI?.window?.openPage) {
        const id = `${page}-${Date.now()}`
        await window.electronAPI.window.openPage(page, id)
        await refreshState()
      }
    } finally {
      setOpeningPage(null)
    }
  }

  const handleCloseAllPages = async () => {
    setClosingAll(true)
    try {
      if (window.electronAPI?.window?.closeAllPages) {
        await window.electronAPI.window.closeAllPages()
      }

      // Fallback: nếu vì lý do nào đó vẫn còn pages, đóng từng cái
      const stateAfter = await window.electronAPI?.window?.getState?.()
      const pagesLeft = stateAfter?.pages || []
      for (const p of pagesLeft) {
        await window.electronAPI?.window?.closePage?.(p.id)
      }

      await refreshState()
    } finally {
      setClosingAll(false)
    }
  }

  return (
    <div className="window-controls">
      <div className="native-header">
        <h2>Window & Tray Controls</h2>
        <button className="btn btn-secondary" onClick={refreshState} disabled={loading}>
          Làm mới
        </button>
      </div>

      <div className="controls-grid">
        <div className="control-card">
          <div className="control-title">Overlay Window</div>
          <p className="control-desc">Cửa sổ luôn nổi, bỏ qua taskbar.</p>
          <button className="btn btn-primary" onClick={handleToggleOverlay} disabled={loading}>
            {overlayVisible ? 'Ẩn overlay' : 'Hiển thị overlay'}
          </button>
        </div>

        <div className="control-card">
          <div className="control-title">Taskbar</div>
          <p className="control-desc">Ẩn/hiện biểu tượng cửa sổ chính trên taskbar.</p>
          <button className="btn btn-primary" onClick={handleToggleTaskbar} disabled={loading}>
            {skipTaskbar ? 'Hiện trên taskbar' : 'Ẩn khỏi taskbar'}
          </button>
        </div>

        <div className="control-card">
          <div className="control-title">Icon Tray</div>
          <p className="control-desc">Click icon tray để mở cửa sổ chính, menu bật/tắt overlay.</p>
          <div className="status-label">{state?.tray?.exists ? 'Tray đang hoạt động' : 'Chưa tạo tray'}</div>
        </div>

        <div className="control-card">
          <div className="control-title">Taskbar Progress</div>
          <p className="control-desc">Thiết lập progress bar trên taskbar (Windows).</p>
          <div className="btn-group">
            <button className="btn btn-primary" onClick={() => handleSetProgress(0.3)} disabled={loading}>
              30%
            </button>
            <button className="btn btn-primary" onClick={() => handleSetProgress(0.7)} disabled={loading}>
              70%
            </button>
            <button className="btn btn-secondary" onClick={() => handleSetProgress(null)} disabled={loading}>
              Xóa
            </button>
          </div>
          <div className="status-label">
            {taskbarProgress === null ? 'Đang tắt' : `Đang đặt: ${Math.round(taskbarProgress * 100)}%`}
          </div>
        </div>

        <div className="control-card">
          <div className="control-title">Overlay Icon</div>
          <p className="control-desc">Hiển thị icon overlay trên taskbar (Windows/Linux).</p>
          <div className="btn-group">
            <button
              className="btn btn-primary"
              onClick={() => handleSetOverlayIcon('icon.png')}
              disabled={loading}
            >
              Hiển thị
            </button>
            <button className="btn btn-secondary" onClick={() => handleSetOverlayIcon(null)} disabled={loading}>
              Xóa
            </button>
          </div>
          <div className="status-label">
            {overlayIcon ? `Icon: ${overlayIcon}` : 'Không có overlay icon'}
          </div>
        </div>

        <div className="control-card">
          <div className="control-title">Flash Frame</div>
          <p className="control-desc">Làm nhấp nháy cửa sổ trên taskbar để thu hút sự chú ý.</p>
          <div className="btn-group">
            <button className="btn btn-primary" onClick={() => handleFlashFrame(true)} disabled={loading || flashFrame}>
              Bật nhấp nháy
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => handleFlashFrame(false)}
              disabled={loading || !flashFrame}
            >
              Tắt nhấp nháy
            </button>
          </div>
          <div className="status-label">{flashFrame ? 'Đang nhấp nháy' : 'Đã tắt'}</div>
        </div>

        <div className="control-card">
          <div className="control-title">Badge Count</div>
          <p className="control-desc">Hiển thị số badge trên dock/taskbar (macOS/Linux).</p>
          <div className="btn-group">
            <button className="btn btn-primary" onClick={() => handleSetBadgeCount(5)} disabled={loading}>
              5
            </button>
            <button className="btn btn-primary" onClick={() => handleSetBadgeCount(10)} disabled={loading}>
              10
            </button>
            <button className="btn btn-secondary" onClick={() => handleSetBadgeCount(0)} disabled={loading}>
              Xóa
            </button>
          </div>
          <div className="status-label">{badgeCount > 0 ? `Badge: ${badgeCount}` : 'Không có badge'}</div>
        </div>

        <div className="control-card">
          <div className="control-title">Cửa sổ phụ</div>
          <p className="control-desc">Mở thêm cửa sổ Settings hoặc Logs tách khỏi main.</p>
          <div className="btn-group">
            <button
              className="btn btn-primary"
              onClick={() => handleOpenPageWindow('settings')}
              disabled={!!openingPage}
            >
              {openingPage === 'settings' ? 'Đang mở...' : 'Mở Settings'}
            </button>
            <button
              className="btn btn-primary"
              onClick={() => handleOpenPageWindow('logs')}
              disabled={!!openingPage}
            >
              {openingPage === 'logs' ? 'Đang mở...' : 'Mở Logs'}
            </button>
            <button
              className="btn btn-secondary"
              onClick={handleCloseAllPages}
              disabled={closingAll}
            >
              {closingAll ? 'Đang đóng...' : 'Đóng tất cả'}
            </button>
          </div>
          <div className="status-label">
            {pageWindows.length === 0 ? 'Chưa mở cửa sổ phụ' : `Đang mở: ${pageWindows.join(', ')}`}
          </div>
        </div>
      </div>
    </div>
  )
}

export default WindowControls

