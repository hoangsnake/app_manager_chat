import { useEffect, useState } from 'react'
import type { Task } from '../types/task'
import { taskService } from '../services/dataService'

function Statistics(): React.JSX.Element {
  const [stats, setStats] = useState({
    total: 0,
    completedToday: 0,
    overdue: 0,
    completedByDay: [] as { date: string; count: number }[],
    weeklyPerformance: [] as { day: string; completed: number; total: number }[]
  })

  useEffect(() => {
    loadTasks()
    const interval = setInterval(loadTasks, 5000)
    return () => clearInterval(interval)
  }, [])

  const loadTasks = () => {
    const allTasks = taskService.getAll()
    calculateStats(allTasks)
  }

  const calculateStats = (allTasks: Task[]) => {
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())

    // Total tasks
    const total = allTasks.length

    // Completed today
    const completedToday = allTasks.filter((task) => {
      if (task.status !== 'Done' || !task.completedAt) return false
      const completedDate = new Date(task.completedAt)
      return (
        completedDate.getDate() === today.getDate() &&
        completedDate.getMonth() === today.getMonth() &&
        completedDate.getFullYear() === today.getFullYear()
      )
    }).length

    // Overdue tasks
    const overdue = allTasks.filter((task) => {
      if (!task.dueTime || task.status === 'Done') return false
      return new Date(task.dueTime) < now
    }).length

    // Completed by day (last 7 days)
    const completedByDay: { date: string; count: number }[] = []
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      const dateStr = date.toISOString().split('T')[0]
      const count = allTasks.filter((task) => {
        if (task.status !== 'Done' || !task.completedAt) return false
        const completedDate = new Date(task.completedAt).toISOString().split('T')[0]
        return completedDate === dateStr
      }).length
      // Format ngày ngắn gọn hơn để tránh chồng chéo
      const dayName = date.toLocaleDateString('vi-VN', { weekday: 'short' })
      const dayNum = date.getDate()
      const monthNum = date.getMonth() + 1
      completedByDay.push({
        date: `${dayName}, ${dayNum}/${monthNum}`,
        count
      })
    }

    // Weekly performance (last 7 days)
    const weeklyPerformance: { day: string; completed: number; total: number }[] = []
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      const dateStr = date.toISOString().split('T')[0]
      const dayName = date.toLocaleDateString('vi-VN', { weekday: 'short' })
      
      const completed = allTasks.filter((task) => {
        if (task.status !== 'Done' || !task.completedAt) return false
        const completedDate = new Date(task.completedAt).toISOString().split('T')[0]
        return completedDate === dateStr
      }).length

      const total = allTasks.filter((task) => {
        if (!task.dueTime && !task.startTime) return false
        const taskDate = task.dueTime
          ? new Date(task.dueTime).toISOString().split('T')[0]
          : new Date(task.startTime!).toISOString().split('T')[0]
        return taskDate === dateStr
      }).length

      weeklyPerformance.push({
        day: dayName,
        completed,
        total
      })
    }

    setStats({
      total,
      completedToday,
      overdue,
      completedByDay,
      weeklyPerformance
    })
  }

  return (
    <div className="statistics-container">
      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card stat-primary">
          <div className="stat-icon">📊</div>
          <div className="stat-info">
            <div className="stat-value">{stats.total}</div>
            <div className="stat-label">Tổng số task</div>
          </div>
        </div>

        <div className="stat-card stat-success">
          <div className="stat-icon">✅</div>
          <div className="stat-info">
            <div className="stat-value">{stats.completedToday}</div>
            <div className="stat-label">Hoàn thành hôm nay</div>
          </div>
        </div>

        <div className="stat-card stat-danger">
          <div className="stat-icon">⚠️</div>
          <div className="stat-info">
            <div className="stat-value">{stats.overdue}</div>
            <div className="stat-label">Quá hạn</div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="charts-grid">
        {/* Completed by Day Chart */}
        <div className="chart-card">
          <h3 className="chart-title">
            <span>📊</span>
            <span>Task hoàn thành theo ngày</span>
          </h3>
          <div className="chart-container">
            <BarChart data={stats.completedByDay} />
          </div>
        </div>

        {/* Weekly Performance Chart */}
        <div className="chart-card">
          <h3 className="chart-title">
            <span>📈</span>
            <span>Hiệu suất theo tuần</span>
          </h3>
          <div className="chart-container">
            <PerformanceChart data={stats.weeklyPerformance} />
          </div>
        </div>
      </div>
    </div>
  )
}

// Bar Chart Component
function BarChart({ data }: { data: { date: string; count: number }[] }): React.JSX.Element {
  const maxValue = Math.max(...data.map((d) => d.count), 1)
  const chartHeight = 200
  const barWidth = 50
  const spacing = 30 // Tăng spacing để tránh chồng chéo

  return (
    <div className="bar-chart">
      <svg width="100%" height={chartHeight + 70} viewBox={`0 0 ${data.length * (barWidth + spacing) + spacing} ${chartHeight + 70}`}>
        {/* Grid lines */}
        <defs>
          <pattern id="grid" width="100%" height="100%" patternUnits="userSpaceOnUse">
            <line x1="0" y1="0" x2="0" y2={chartHeight} stroke="#e5e7ff" strokeWidth="1" opacity="0.3" />
          </pattern>
        </defs>
        
        {/* Bars */}
        {data.map((item, index) => {
          const barHeight = maxValue > 0 ? (item.count / maxValue) * chartHeight : 0
          const x = spacing + index * (barWidth + spacing)
          const y = chartHeight - barHeight

          return (
            <g key={index}>
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                fill="url(#barGradient)"
                rx="8"
                className="chart-bar"
                style={{ 
                  transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                  animation: `barGrow 0.6s ease-out ${index * 0.1}s both`
                }}
              />
              {item.count > 0 && (
                <text
                  x={x + barWidth / 2}
                  y={y - 10}
                  textAnchor="middle"
                  className="chart-value"
                  fontSize="13"
                  fontWeight="700"
                  fill="#667eea"
                  style={{
                    animation: `fadeIn 0.5s ease-out ${index * 0.1 + 0.3}s both`
                  }}
                >
                  {item.count}
                </text>
              )}
              <text
                x={x + barWidth / 2}
                y={chartHeight + 40}
                textAnchor="middle"
                className="chart-label"
                fontSize="11"
                fill="#555"
                fontWeight="600"
                style={{ 
                  letterSpacing: '0.2px',
                  wordSpacing: '0px'
                }}
              >
                {item.date.split(',')[0]}
              </text>
              <text
                x={x + barWidth / 2}
                y={chartHeight + 55}
                textAnchor="middle"
                className="chart-label"
                fontSize="10"
                fill="#888"
                fontWeight="500"
              >
                {item.date.split(',')[1]?.trim() || ''}
              </text>
            </g>
          )
        })}
        <defs>
          <linearGradient id="barGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#667eea" stopOpacity="1" />
            <stop offset="50%" stopColor="#764ba2" stopOpacity="1" />
            <stop offset="100%" stopColor="#5a4fcf" stopOpacity="1" />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
      </svg>
    </div>
  )
}

// Performance Chart Component (Stacked Bar Chart)
function PerformanceChart({
  data
}: {
  data: { day: string; completed: number; total: number }[]
}): React.JSX.Element {
  const maxValue = Math.max(...data.map((d) => d.total), 1)
  const chartHeight = 200
  const barWidth = 55
  const spacing = 25 // Tăng spacing để tránh chồng chéo

  return (
    <div className="performance-chart">
      <svg width="100%" height={chartHeight + 60} viewBox={`0 0 ${data.length * (barWidth + spacing) + spacing} ${chartHeight + 60}`}>
        {/* Legend */}
        <g>
          <rect x={spacing} y={4} width={14} height={14} fill="url(#completedGradient)" rx="3" />
          <text x={spacing + 20} y={14} fontSize="12" fill="#333" fontWeight="600">
            Hoàn thành
          </text>
          <rect x={spacing + 120} y={4} width={14} height={14} fill="url(#totalGradient)" rx="3" />
          <text x={spacing + 140} y={14} fontSize="12" fill="#333" fontWeight="600">
            Tổng task
          </text>
        </g>
        <defs>
          <linearGradient id="completedGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#28a745" />
            <stop offset="100%" stopColor="#20c997" />
          </linearGradient>
          <linearGradient id="totalGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffc107" />
            <stop offset="100%" stopColor="#ff9800" />
          </linearGradient>
        </defs>

        {/* Bars */}
        {data.map((item, index) => {
          const totalHeight = maxValue > 0 ? (item.total / maxValue) * chartHeight : 0
          const completedHeight = maxValue > 0 ? (item.completed / maxValue) * chartHeight : 0
          const x = spacing + index * (barWidth + spacing)
          const yTotal = chartHeight - totalHeight
          const yCompleted = chartHeight - completedHeight

          return (
            <g key={index}>
              {/* Total bar (background) */}
              <rect
                x={x}
                y={yTotal}
                width={barWidth}
                height={totalHeight}
                fill="url(#totalGradient)"
                opacity="0.25"
                rx="8"
                className="chart-bar"
                style={{ 
                  transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                  animation: `barGrow 0.6s ease-out ${index * 0.1}s both`
                }}
              />
              {/* Completed bar */}
              <rect
                x={x}
                y={yCompleted}
                width={barWidth}
                height={completedHeight}
                fill="url(#completedGradient)"
                rx="8"
                className="chart-bar"
                style={{ 
                  transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                  animation: `barGrow 0.6s ease-out ${index * 0.1 + 0.2}s both`
                }}
              />
              {/* Value labels */}
              {item.completed > 0 && (
                <text
                  x={x + barWidth / 2}
                  y={yCompleted - 8}
                  textAnchor="middle"
                  className="chart-value"
                  fontSize="12"
                  fontWeight="700"
                  fill="#28a745"
                >
                  {item.completed}
                </text>
              )}
              {item.total > 0 && item.total !== item.completed && (
                <text
                  x={x + barWidth / 2}
                  y={yTotal - 8}
                  textAnchor="middle"
                  className="chart-value"
                  fontSize="12"
                  fontWeight="700"
                  fill="#ff9800"
                >
                  {item.total}
                </text>
              )}
              {/* Day label */}
              <text
                x={x + barWidth / 2}
                y={chartHeight + 35}
                textAnchor="middle"
                className="chart-label"
                fontSize="12"
                fill="#555"
                fontWeight="600"
                style={{ 
                  letterSpacing: '0.3px'
                }}
              >
                {item.day}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

export default Statistics

