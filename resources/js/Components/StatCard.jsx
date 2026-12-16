import Card from './ui/Card'

export default function StatCard({ label, value, icon: Icon, color = 'text-brand-700', className = '' }) {
  return (
    <Card className={`p-4 flex flex-col gap-2 ${className}`}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-ink-2 leading-tight">{label}</span>
        {Icon && <Icon size={16} className={`${color} shrink-0`} aria-hidden="true" />}
      </div>
      <span className={`text-2xl font-bold tabular-nums ${color}`}>{value}</span>
    </Card>
  )
}
