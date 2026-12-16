import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine } from 'recharts'
import Card from '../ui/Card'

export default function LineChartCard({
  title,
  data = [],
  dataKey = 'amount',
  nameKey = 'month',
  height = 220,
}) {
  if (!data.length) {
    return (
      <Card className="p-4 flex flex-col gap-2">
        <p className="text-sm font-semibold text-brand-dark">{title}</p>
        <p className="text-xs text-gray-400 py-8 text-center">No data yet</p>
      </Card>
    )
  }

  return (
    <Card className="p-4 flex flex-col gap-2">
      <p className="text-sm font-semibold text-brand-dark">{title}</p>
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey={nameKey} tick={{ fontSize: 10 }} />
          <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => v === 0 ? '0' : `₱${(v / 1000).toFixed(0)}k`} />
          <Tooltip
            formatter={(v) => [`₱${v.toLocaleString()}`, 'Released']}
            contentStyle={{ fontSize: 12, borderRadius: 8 }}
          />
          <Line
            type="monotone"
            dataKey={dataKey}
            stroke="#9B1C23"
            strokeWidth={2}
            dot={{ r: 3, fill: '#9B1C23' }}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  )
}
