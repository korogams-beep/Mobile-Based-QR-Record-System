import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import Card from '../ui/Card'

const COLORS = ['#9B1C23', '#C8323A', '#D9A441', '#6B7280', '#5C0F14', '#E8A0A4']

// Custom legend that wraps instead of overflowing
function WrappedLegend({ payload }) {
  return (
    <ul className="flex flex-wrap justify-center gap-x-3 gap-y-1 mt-2">
      {payload.map((entry, i) => (
        <li key={i} className="flex items-center gap-1 text-[11px] text-gray-600">
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{ background: entry.color }}
          />
          {entry.value}
        </li>
      ))}
    </ul>
  )
}

export default function PieChartCard({
  title,
  data = [],
  nameKey = 'name',
  dataKey = 'count',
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

  const radius = Math.min(70, height / 3)

  return (
    <Card className="p-4 flex flex-col gap-2">
      <p className="text-sm font-semibold text-brand-dark">{title}</p>
      <ResponsiveContainer width="100%" height={height}>
        <PieChart>
          <Pie
            data={data}
            dataKey={dataKey}
            nameKey={nameKey}
            cx="50%"
            cy="45%"
            outerRadius={radius}
            label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
            labelLine={false}
          >
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            formatter={(v, name) => [v, name]}
            contentStyle={{ fontSize: 12, borderRadius: 8 }}
          />
          <Legend content={<WrappedLegend />} />
        </PieChart>
      </ResponsiveContainer>
    </Card>
  )
}
