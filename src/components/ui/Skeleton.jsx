export function Skeleton({ w = '100%', h = 16, r, className = '', style }) {
  return <div className={'skel ' + className} style={{ width: w, height: h, borderRadius: r, ...style }} aria-hidden="true" />
}
const Head = () => (
  <div className="skel-head">
    <Skeleton w="55%" h={30} r={10} />
    <Skeleton w="35%" h={14} r={8} />
  </div>
)
const CardSk = ({ h = 110 }) => (
  <div className="card">
    <Skeleton w="40%" h={14} r={8} />
    <Skeleton h={h} r={14} className="mt" />
  </div>
)
export function PageSkeleton({ variant = 'cards' }) {
  return (
    <div className="skel-page" role="status" aria-label="Loading">
      <Head />
      {variant === 'list' ? (
        <>
          <Skeleton h={48} r={16} />
          {[0, 1, 2, 3, 4, 5].map((i) => <Skeleton key={i} h={64} r={16} />)}
        </>
      ) : variant === 'chart' ? (
        <>
          <Skeleton h={38} r={19} />
          <CardSk h={220} />
          <CardSk h={80} />
        </>
      ) : variant === 'form' ? (
        <>
          {[0, 1, 2, 3, 4].map((i) => <Skeleton key={i} h={56} r={16} />)}
          <Skeleton h={52} r={16} />
        </>
      ) : (
        <>
          <CardSk h={140} />
          <div className="grid2"><CardSk h={70} /><CardSk h={70} /></div>
          <CardSk h={100} />
        </>
      )}
    </div>
  )
}
