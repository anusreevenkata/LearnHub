export default function Spinner({ size = 40, fullPage = false }) {
  const spinner = (
    <div className="edu-spinner" style={{ width: size, height: size, borderWidth: size > 30 ? 3 : 2 }} />
  )
  if (!fullPage) return <div className="d-flex justify-content-center py-5">{spinner}</div>
  return (
    <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {spinner}
    </div>
  )
}
