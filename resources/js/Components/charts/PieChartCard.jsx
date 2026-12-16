import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import Card from '../ui/Card'

// On-brand palette: crimson scale + gold + green + neutral
const COLORS = ['#9B1C23', '#D9A441', '#2D7A4F', '#6B7280', '#C8323A', '#E8A0A4']

function WrappedLegend({ payload }) {
  return (
    <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1 mt-2 px-2">
      {payload.map((entry, i) => (
        <li key={i} className="flex items-center gap-1.5 text-xs text-gray-600">
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{ background: entry.color }}
            aria-hidden="true"
          />
          {entry.value}
        </li>
      ))}
    </ul>
  )
}

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-rose-100 rounded-xl shadow-sm px-3 py-2 text-xs">
      <p className="font-semibold text-brand-dark">{payload[0].name}</p>
      <p className="text-brand tabular-nums">{payload[0].value}</p>
    </div>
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
        <p className="text-sm text-gray-500 py-10 text-center">No data yet.</p>
      </Card>
    )
  }

  const radius = Math.min(70, height / 3)

  // Only render percent label when slice is big enough to hold it
  function renderLabel({ percent }) {
    if (percent < 0.12) return null
    return `${(percent * 100).toFixed(0)}%`
  }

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
            label={renderLabel}
            labelLine={false}
          >
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend content={<WrappedLegend />} />
        </PieChart>
      </ResponsiveContainer>
    </Card>
  )
}
