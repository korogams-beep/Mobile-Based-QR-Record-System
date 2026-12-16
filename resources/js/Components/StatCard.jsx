import Card from './ui/Card'

export default function StatCard({ label, value, icon: Icon, color = 'text-brand-dark', className = '' }) {
  return (
    <Card className={`p-4 flex flex-col gap-2 ${className}`}>
      <div className="flex items-center justify-between gap-2">
        {/* Plain label — no uppercase/tracking to avoid the generic dashboard look */}
        <span className="text-xs font-medium text-gray-500 leading-tight">{label}</span>
        {Icon && <Icon size={16} className={`${color} shrink-0`} aria-hidden="true" />}
      </div>
      {/* tabular-nums so digits align when multiple cards are side by side */}
      <span className={`text-2xl font-bold tabular-nums ${color}`}>{value}</span>
    </Card>
  )
}
