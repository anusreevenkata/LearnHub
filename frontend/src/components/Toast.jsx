import useUIStore from '../store/uiStore'

const icons = { success: '✅', error: '❌', info: 'ℹ️' }

export default function Toast() {
  const { toasts, removeToast } = useUIStore()

  return (
    <div className="toast-container">
      {toasts.map(t => (
        <div key={t.id} className={`toast-item ${t.type}`}>
          <span className="toast-icon">{icons[t.type]}</span>
          <div className="toast-body">
            <div className="toast-title">{t.title}</div>
            {t.message && <div className="toast-msg">{t.message}</div>}
          </div>
          <button
            onClick={() => removeToast(t.id)}
            style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '1rem', padding: 0, marginLeft: '0.5rem' }}
          >×</button>
        </div>
      ))}
    </div>
  )
}
