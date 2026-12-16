import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, Cell, LabelList,
} from 'recharts'
import Card from '../ui/Card'

export default function BarChartCard({
  title,
  data = [],
  dataKey = 'count',
  nameKey = 'name',
  color = '#9B1C23',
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

  // Truncate long axis labels so they don't overlap
  const tickFormatter = (v) => (String(v).length > 10 ? `${String(v).slice(0, 9)}…` : v)

  return (
    <Card className="p-4 flex flex-col gap-2">
      <p className="text-sm font-semibold text-brand-dark">{title}</p>
      <ResponsiveContainer width="100%" height={height}>
        <BarChart
          data={data}
          margin={{ top: 16, right: 8, left: -18, bottom: 4 }}
          barCategoryGap="30%"
        >
          <XAxis
            dataKey={nameKey}
            tick={{ fontSize: 10 }}
            tickFormatter={tickFormatter}
            interval={0}
          />
          <YAxis tick={{ fontSize: 10 }} allowDecimals={false} />
          <Tooltip
            formatter={(v, _n, entry) => [v, entry.payload?.[nameKey] ?? '']}
            contentStyle={{ fontSize: 12, borderRadius: 8 }}
          />
          <Bar dataKey={dataKey} fill={color} radius={[4, 4, 0, 0]}>
            <LabelList dataKey={dataKey} position="top" style={{ fontSize: 10, fill: '#6B7280' }} />
            {data.map((_, i) => (
              <Cell
                key={i}
                fill={i % 2 === 0 ? color : '#C8323A'}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </Card>
  )
}
