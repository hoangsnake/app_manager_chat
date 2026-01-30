import { useEffect, useMemo, useState } from 'react'
import Navigation, { type Page } from './components/Navigation'
import Dashboard from './pages/Dashboard'
import Tasks from './pages/Tasks'
import SystemInfo from './pages/SystemInfo'
import Settings from './pages/Settings'
import Tools from './pages/Tools'
import Logs from './pages/Logs'
import About from './pages/About'
import QuickAddTask from './components/QuickAddTask'
import { taskService } from './services/dataService'
import type { Task } from './types/task'

function App(): React.JSX.Element {
  const isOverlay = useMemo(() => window.location.hash === '#overlay', [])

  const initialPage = useMemo(() => {
    const params = new URLSearchParams(window.location.search)
    const pageParam = params.get('page') as Page | null
    return (pageParam ?? 'dashboard') as Page
  }, [])

  const [currentPage, setCurrentPage] = useState<Page>(initialPage)
  const [overlayStatus, setOverlayStatus] = useState<'idle' | 'saved'>('idle')
  const [overlayHint, setOverlayHint] = useState<string | null>(null)
  const [overlayTasks, setOverlayTasks] = useState<Task[]>([])

  useEffect(() => {
    if (isOverlay) {
      document.title = 'APP - Quick Overlay'
      document.body.classList.add('overlay-mode')
      // Load initial tasks and refresh periodically in overlay mode
      const load = () => {
        const all = taskService.getAll()
        const now = new Date()
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
        const tomorrow = new Date(today)
        tomorrow.setDate(tomorrow.getDate() + 1)

        const todays = all
          .filter((t) => t.status !== 'Done')
          .filter((t) => {
            if (!t.dueTime && !t.startTime) return true
            const d = new Date(t.dueTime || t.startTime!)
            return d >= today && d < tomorrow
          })
          .slice(0, 5)

        setOverlayTasks(todays)
      }

      load()
      const interval = setInterval(load, 10000)

      return () => {
        document.body.classList.remove('overlay-mode')
        clearInterval(interval)
      }
    }

    // Sync title for main / page windows
    document.title = `APP Quản Lý Công Việc - ${currentPage}`
  }, [currentPage, isOverlay])

  if (isOverlay) {
    const handleQuickAdd = (taskData: any) => {
      taskService.create(taskData)
      setOverlayStatus('saved')
      setOverlayHint('Đã thêm công việc')
      setTimeout(() => setOverlayStatus('idle'), 1200)
      // Refresh list after add
      const all = taskService.getAll()
      const now = new Date()
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
      const tomorrow = new Date(today)
      tomorrow.setDate(tomorrow.getDate() + 1)
      const todays = all
        .filter((t) => t.status !== 'Done')
        .filter((t) => {
          if (!t.dueTime && !t.startTime) return true
          const d = new Date(t.dueTime || t.startTime!)
          return d >= today && d < tomorrow
        })
        .slice(0, 5)
      setOverlayTasks(todays)
    }

    const handlePreset = (text: string) => {
      const input = document.querySelector<HTMLInputElement>('.quick-add-input')
      if (input) {
        input.value = text
        input.dispatchEvent(new Event('input', { bubbles: true }))
        input.focus()
      }
    }

    const handleClose = () => {
      try {
        window.electronAPI?.window?.hideOverlay?.()
      } catch {
        window.close()
      }
    }

    return (
      <div className="overlay-root">
        <div className="overlay-card">
          <div className="overlay-header">
            <div className="overlay-title">
              <div className="overlay-icon">APP</div>
              <div className="overlay-text">
                <div className="overlay-title-main">Quick Task</div>
                <div className="overlay-title-sub">Thêm công việc cực nhanh</div>
              </div>
            </div>
            <button className="overlay-close-btn" onClick={handleClose} aria-label="Đóng overlay">
              ✕
            </button>
          </div>

          <div className="overlay-body">
            <QuickAddTask onAdd={handleQuickAdd} onAdded={() => setOverlayHint('Đã thêm công việc')} />

            {overlayTasks.length > 0 && (
              <div className="overlay-today">
                <div className="overlay-today-header">Hôm nay</div>
                <ul className="overlay-task-list">
                  {overlayTasks.map((task) => (
                    <li key={task.id} className="overlay-task-item">
                      <button
                        className="overlay-task-check"
                        onClick={() => {
                          taskService.markComplete(task.id)
                          setOverlayTasks((prev) => prev.filter((t) => t.id !== task.id))
                          setOverlayStatus('saved')
                          setOverlayHint('Đã đánh dấu hoàn thành')
                          setTimeout(() => setOverlayStatus('idle'), 1200)
                        }}
                        aria-label="Đánh dấu hoàn thành"
                      >
                        ✓
                      </button>
                      <div className="overlay-task-main">
                        <div className="overlay-task-title">{task.title}</div>
                        {task.dueTime && (
                          <div className="overlay-task-meta">
                            {new Date(task.dueTime).toLocaleTimeString('vi-VN', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </div>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="overlay-chip-row">
              <button className="overlay-chip" onClick={() => handlePreset('Học Electron #work !high 9am')}>
                ⚡ Mẫu nhanh
              </button>
              <button className="overlay-chip" onClick={() => handlePreset('Follow-up khách #email !medium 14:00')}>
                ✉️ Follow-up
              </button>
            </div>

            <div className="overlay-status-row">
              <span className={`overlay-status ${overlayStatus === 'saved' ? 'ok' : 'idle'}`}>
                {overlayStatus === 'saved' ? 'Đã lưu!' : 'Sẵn sàng nhập'}
              </span>
              {overlayHint && <span className="overlay-hint">{overlayHint}</span>}
            </div>
          </div>

          <div className="overlay-footer">
            <span>Nhấn</span>
            <code>Ctrl</code>
            <span>+</span>
            <code>Shift</code>
            <span>+</span>
            <code>T</code>
            <span>để mở nhanh từ mọi nơi</span>
          </div>
        </div>
      </div>
    )
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />
      case 'tasks':
        return <Tasks />
      case 'system':
        return <SystemInfo />
      case 'settings':
        return <Settings />
      case 'tools':
        return <Tools />
      case 'logs':
        return <Logs />
      case 'about':
        return <About />
      default:
        return <Dashboard />
    }
  }

  return (
    <div className="app-container">
      <div className="app-header">
        <div className="logo-container">
          <div className="logo-icon">
            <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="50" cy="50" r="45" fill="url(#gradient1)" />
              <path
                d="M30 50 L45 65 L70 35"
                stroke="white"
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <defs>
                <linearGradient id="gradient1" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#667eea" />
                  <stop offset="100%" stopColor="#764ba2" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>
        <div className="header-content">
          <h1>
            <span className="app-name">APP</span>
            <span className="app-title">Quản Lý Công Việc</span>
          </h1>
          <p className="subtitle">Hệ thống quản lý công việc chuyên nghiệp và hiện đại</p>
        </div>
      </div>

      <div className="app-layout">
        <Navigation currentPage={currentPage} onPageChange={setCurrentPage} />
        <div className="app-main-content">{renderPage()}</div>
      </div>
    </div>
  )
}

export default App
