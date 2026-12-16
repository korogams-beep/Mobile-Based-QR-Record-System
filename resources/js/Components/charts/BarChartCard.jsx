import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LabelList } from 'recharts'
import Card from '../ui/Card'

const CHART_COLOR = '#8C1C28' // brand-700
// Warm-neutral axis/label color matching ink-2 token
const AXIS_COLOR  = '#5F5656'

// Tooltip that shows the name + value together
function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const label = payload[0].payload.name ?? payload[0].payload.status ?? ''
  return (
    <div className="bg-white border border-border rounded-xl shadow-sm px-3 py-2 text-xs">
      <p className="font-semibold text-ink">{label}</p>
      <p className="text-brand-700 tabular-nums">{payload[0].value}</p>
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
        <p className="text-sm font-semibold text-ink">{title}</p>
        <p className="text-sm text-ink-2 py-10 text-center">No data yet.</p>
      </Card>
    )
  }

  // Truncate long axis labels so they don't overlap
  const tickFmt = (v) => String(v).length > 9 ? `${String(v).slice(0, 8)}…` : v

  return (
    <Card className="p-4 flex flex-col gap-2">
      <p className="text-sm font-semibold text-ink">{title}</p>
      <ResponsiveContainer width="100%" height={height}>
        <BarChart
          data={data}
          margin={{ top: 20, right: 8, left: -18, bottom: 4 }}
          barCategoryGap="35%"
        >
          <XAxis
            dataKey={nameKey}
            tick={{ fontSize: 10, fill: AXIS_COLOR }}
            tickFormatter={tickFmt}
            interval={0}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 10, fill: AXIS_COLOR }}
            allowDecimals={false}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: '#FBF1F0' }} />
          <Bar dataKey={dataKey} fill={color} radius={[4, 4, 0, 0]}>
            <LabelList
              dataKey={dataKey}
              position="top"
              style={{ fontSize: 10, fill: AXIS_COLOR, fontVariantNumeric: 'tabular-nums' }}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </Card>
  )
}
