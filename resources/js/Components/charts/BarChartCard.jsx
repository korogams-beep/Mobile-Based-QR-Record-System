import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LabelList } from 'recharts'
import Card from '../ui/Card'

const CHART_COLOR = '#9B1C23'

// Tooltip that shows the name + value together
function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const { name, value } = payload[0].payload
  // nameKey value is in payload[0].name when recharts passes it
  const label = payload[0].payload.name ?? payload[0].payload.status ?? ''
  return (
    <div className="bg-white border border-rose-100 rounded-xl shadow-sm px-3 py-2 text-xs">
      <p className="font-semibold text-brand-dark">{label}</p>
      <p className="text-brand tabular-nums">{payload[0].value}</p>
    </div>
  )
}

export default function BarChartCard({
  title,
  data = [],
  dataKey = 'count',
  nameKey = 'name',
  color = CHART_COLOR,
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

  // Truncate long axis labels so they don't overlap
  const tickFmt = (v) => String(v).length > 9 ? `${String(v).slice(0, 8)}…` : v

  return (
    <Card className="p-4 flex flex-col gap-2">
      <p className="text-sm font-semibold text-brand-dark">{title}</p>
      <ResponsiveContainer width="100%" height={height}>
        <BarChart
          data={data}
          margin={{ top: 20, right: 8, left: -18, bottom: 4 }}
          barCategoryGap="35%"
        >
          <XAxis
            dataKey={nameKey}
            tick={{ fontSize: 10, fill: '#6B7280' }}
            tickFormatter={tickFmt}
            interval={0}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 10, fill: '#6B7280' }}
            allowDecimals={false}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: '#FBE4E4' }} />
          <Bar dataKey={dataKey} fill={color} radius={[4, 4, 0, 0]}>
            <LabelList
              dataKey={dataKey}
              position="top"
              style={{ fontSize: 10, fill: '#6B7280', fontVariantNumeric: 'tabular-nums' }}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </Card>
  )
}
