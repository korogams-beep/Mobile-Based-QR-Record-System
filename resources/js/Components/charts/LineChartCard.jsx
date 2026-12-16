import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import Card from '../ui/Card'

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-rose-100 rounded-xl shadow-sm px-3 py-2 text-xs">
      <p className="font-semibold text-brand-dark">{label}</p>
      <p className="text-brand tabular-nums">₱{payload[0].value.toLocaleString()}</p>
    </div>
  )
}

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
        <p className="text-sm text-gray-500 py-10 text-center">No data yet.</p>
      </Card>
    )
  }

  return (
    <Card className="p-4 flex flex-col gap-2">
      <p className="text-sm font-semibold text-brand-dark">{title}</p>
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f5f0f0" />
          <XAxis
            dataKey={nameKey}
            tick={{ fontSize: 10, fill: '#6B7280' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 10, fill: '#6B7280' }}
            tickFormatter={(v) => v === 0 ? '0' : `₱${(v / 1000).toFixed(0)}k`}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#FBE4E4', strokeWidth: 1 }} />
          <Line
            type="monotone"
            dataKey={dataKey}
            stroke="#9B1C23"
            strokeWidth={2}
            dot={{ r: 3, fill: '#9B1C23', strokeWidth: 0 }}
            activeDot={{ r: 5, fill: '#5C0F14', strokeWidth: 0 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  )
}
