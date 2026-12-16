export default function Card({ children, className = '', ...props }) {
  return (
    <div
      className={`bg-white rounded-2xl border border-[#E6DEDA] shadow-[0_1px_3px_0_rgb(0_0_0/0.05)] ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}
