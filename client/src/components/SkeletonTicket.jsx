export default function SkeletonTicket({ count = 3 }) {
  return (
    <div className="job-list">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="skeleton-ticket" />
      ))}
    </div>
  );
}
