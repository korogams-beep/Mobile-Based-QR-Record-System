import Card from './ui/Card'

export default function StatCard({ label, value, icon: Icon, color = 'text-brand-dark', className = '' }) {
  return (
    <Card className={`p-4 flex flex-col gap-1 ${className}`}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide leading-tight">{label}</span>
        {Icon && <Icon size={18} className={color} />}
      </div>
      <span className={`text-2xl font-bold ${color}`}>{value}</span>
    </Card>
  )
}
