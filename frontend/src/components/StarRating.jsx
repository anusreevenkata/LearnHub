export default function StarRating({ rating = 0, size = 14, interactive = false, onChange }) {
  const stars = [1, 2, 3, 4, 5]
  return (
    <div className="star-rating">
      {stars.map(s => (
        <i
          key={s}
          className={`bi bi-star${s <= Math.round(rating) ? '-fill' : ''} ${s <= Math.round(rating) ? 'star-filled' : 'star-empty'}`}
          style={{ fontSize: size, cursor: interactive ? 'pointer' : 'default' }}
          onClick={() => interactive && onChange?.(s)}
        />
      ))}
      {!interactive && <span style={{ fontSize: size - 1, color: 'var(--text-muted)', marginLeft: 4 }}>{Number(rating).toFixed(1)}</span>}
    </div>
  )
}
