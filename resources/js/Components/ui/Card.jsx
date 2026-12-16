// Single card style used everywhere. border-rose-100 moved here so it's one source of truth.
export default function Card({ children, className = '', ...props }) {
  return (
    <div
      className={`bg-white rounded-2xl border border-rose-100 shadow-[0_1px_3px_0_rgb(0_0_0/0.06)] ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}
