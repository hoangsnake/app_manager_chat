import { useEffect, useState, useCallback } from 'react';

interface PerformanceData {
    cpu: number;
    memory: {
        totalPhysical: number;
        availablePhysical: number;
        usagePercent: number;
    } | null;
    disk: {
        totalBytes: number;
        freeBytes: number;
        usagePercent: number;
    } | null;
    processCount: number;
    activeWindow: string;
    idleTime: number;
    timestamp: number;
}

function formatBytes(bytes: number): string {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function formatIdleTime(seconds: number): string {
    if (seconds < 60) return `${seconds}s`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
    return `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`;
}

function PerformanceMonitor(): React.JSX.Element {
    const [data, setData] = useState<PerformanceData | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [autoRefresh, setAutoRefresh] = useState(false);

    const fetchData = useCallback(async () => {
        if (!window.electronAPI?.app?.getPerformance) {
            setError('Performance API not available');
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const result = await window.electronAPI.app.getPerformance();
            setData(result);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Unknown error');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    useEffect(() => {
        if (!autoRefresh) return;

        const interval = setInterval(fetchData, 2000);
        return () => clearInterval(interval);
    }, [autoRefresh, fetchData]);

    return (
        <div className="performance-monitor">
            <div className="perf-header">
                <h3>System Performance Monitor (C++)</h3>
                <div className="perf-controls">
                    <label className="auto-refresh-toggle">
                        <input
                            type="checkbox"
                            checked={autoRefresh}
                            onChange={(e) => setAutoRefresh(e.target.checked)}
                        />
                        Auto-refresh (2s)
                    </label>
                    <button
                        className="btn btn-secondary"
                        onClick={fetchData}
                        disabled={loading}
                    >
                        {loading ? 'Loading...' : 'Refresh'}
                    </button>
                </div>
            </div>

            {error && <div className="perf-error">{error}</div>}

            {data && (
                <div className="perf-grid">
                    <div className="perf-card">
                        <div className="perf-card-title">CPU Usage</div>
                        <div className="perf-card-value">{data.cpu.toFixed(1)}%</div>
                        <div className="perf-bar">
                            <div
                                className="perf-bar-fill"
                                style={{
                                    width: `${Math.min(data.cpu, 100)}%`,
                                    backgroundColor: data.cpu > 80 ? '#ef4444' : data.cpu > 50 ? '#f59e0b' : '#22c55e'
                                }}
                            />
                        </div>
                    </div>

                    {data.memory && (
                        <div className="perf-card">
                            <div className="perf-card-title">Memory Usage</div>
                            <div className="perf-card-value">{data.memory.usagePercent.toFixed(1)}%</div>
                            <div className="perf-card-detail">
                                {formatBytes(data.memory.totalPhysical - data.memory.availablePhysical)} / {formatBytes(data.memory.totalPhysical)}
                            </div>
                            <div className="perf-bar">
                                <div
                                    className="perf-bar-fill"
                                    style={{
                                        width: `${Math.min(data.memory.usagePercent, 100)}%`,
                                        backgroundColor: data.memory.usagePercent > 80 ? '#ef4444' : data.memory.usagePercent > 50 ? '#f59e0b' : '#22c55e'
                                    }}
                                />
                            </div>
                        </div>
                    )}

                    {data.disk && (
                        <div className="perf-card">
                            <div className="perf-card-title">Disk Usage (C:)</div>
                            <div className="perf-card-value">{data.disk.usagePercent.toFixed(1)}%</div>
                            <div className="perf-card-detail">
                                {formatBytes(data.disk.totalBytes - data.disk.freeBytes)} / {formatBytes(data.disk.totalBytes)}
                            </div>
                            <div className="perf-bar">
                                <div
                                    className="perf-bar-fill"
                                    style={{
                                        width: `${Math.min(data.disk.usagePercent, 100)}%`,
                                        backgroundColor: data.disk.usagePercent > 90 ? '#ef4444' : data.disk.usagePercent > 70 ? '#f59e0b' : '#22c55e'
                                    }}
                                />
                            </div>
                        </div>
                    )}

                    <div className="perf-card">
                        <div className="perf-card-title">Running Processes</div>
                        <div className="perf-card-value">{data.processCount}</div>
                    </div>

                    <div className="perf-card">
                        <div className="perf-card-title">Idle Time</div>
                        <div className="perf-card-value">{formatIdleTime(data.idleTime)}</div>
                    </div>

                    <div className="perf-card perf-card-wide">
                        <div className="perf-card-title">Active Window</div>
                        <div className="perf-card-detail">{data.activeWindow || '(No active window)'}</div>
                    </div>
                </div>
            )}

            <style>{`
        .performance-monitor {
          background: linear-gradient(135deg, #1e1e2e 0%, #2d2d44 100%);
          border-radius: 12px;
          padding: 20px;
          margin: 16px 0;
          color: #fff;
        }
        .perf-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }
        .perf-header h3 {
          margin: 0;
          font-size: 1.2rem;
          color: #a78bfa;
        }
        .perf-controls {
          display: flex;
          gap: 12px;
          align-items: center;
        }
        .auto-refresh-toggle {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 0.85rem;
          color: #94a3b8;
        }
        .perf-error {
          background: rgba(239, 68, 68, 0.2);
          color: #fca5a5;
          padding: 10px;
          border-radius: 8px;
          margin-bottom: 16px;
        }
        .perf-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 16px;
        }
        .perf-card {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
          padding: 16px;
          border: 1px solid rgba(255, 255, 255, 0.1);
        }
        .perf-card-wide {
          grid-column: span 2;
        }
        .perf-card-title {
          font-size: 0.8rem;
          color: #94a3b8;
          margin-bottom: 8px;
        }
        .perf-card-value {
          font-size: 2rem;
          font-weight: 700;
          color: #e2e8f0;
        }
        .perf-card-detail {
          font-size: 0.85rem;
          color: #64748b;
          margin-top: 4px;
          word-break: break-all;
        }
        .perf-bar {
          height: 6px;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 3px;
          margin-top: 10px;
          overflow: hidden;
        }
        .perf-bar-fill {
          height: 100%;
          border-radius: 3px;
          transition: width 0.3s ease;
        }
      `}</style>
        </div>
    );
}

export default PerformanceMonitor;
