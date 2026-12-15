import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import Card from '../ui/Card'

export default function LineChartCard({ title, data, dataKey = 'amount', nameKey = 'month' }) {
  return (
    <Card className="p-4">
      <p className="text-sm font-semibold text-brand-dark mb-3">{title}</p>
      <ResponsiveContainer width="100%" height={180}>
        <LineChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey={nameKey} tick={{ fontSize: 10 }} />
          <YAxis tick={{ fontSize: 10 }} />
          <Tooltip formatter={(v) => `₱${v.toLocaleString()}`} />
          <Line type="monotone" dataKey={dataKey} stroke="#9B1C23" strokeWidth={2} dot={{ r: 3, fill: '#9B1C23' }} activeDot={{ r: 5 }} />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  )
}
