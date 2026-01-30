import { useState } from 'react'
import VersionInfo from '../components/VersionInfo'
import AutoUpdate from '../components/AutoUpdate'
import WindowControls from '../components/WindowControls'
import NativeModule from '../components/NativeModule'
import Statistics from '../components/Statistics'
import PerformanceMonitor from '../components/PerformanceMonitor'

function Dashboard(): React.JSX.Element {
  const [activeTab, setActiveTab] = useState<'overview' | 'statistics'>('overview')

  return (
    <div className="page-content">
      <div className="page-header">
        <h1>Trang chu</h1>
        <p>Tong quan ve ung dung va he thong</p>
      </div>

      <div className="dashboard-tabs">
        <button
          className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          Tong quan
        </button>
        <button
          className={`tab-btn ${activeTab === 'statistics' ? 'active' : ''}`}
          onClick={() => setActiveTab('statistics')}
        >
          Thong ke
        </button>
      </div>

      {activeTab === 'overview' ? (
        <div className="page-sections">
          <div className="section">
            <PerformanceMonitor />
          </div>

          <div className="section">
            <VersionInfo />
          </div>

          <div className="section">
            <AutoUpdate />
          </div>

          <div className="section">
            <WindowControls />
          </div>

          <div className="section">
            <NativeModule />
          </div>
        </div>
      ) : (
        <div className="page-sections">
          <div className="section">
            <Statistics />
          </div>
        </div>
      )}
    </div>
  )
}

export default Dashboard


