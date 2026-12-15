export default function Card({ children, className = '', ...props }) {
  return (
    <div
      className={`bg-white rounded-2xl shadow-sm border border-rose-100 ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}
