import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import Card from '../ui/Card'

// Red-scale palette + gold accent + neutral. Series vary clearly in lightness.
const COLORS = ['#9B1C23', '#C8323A', '#D9A441', '#6B7280', '#5C0F14', '#E8A0A4']

export default function PieChartCard({ title, data, nameKey = 'name', dataKey = 'count' }) {
  return (
    <Card className="p-4">
      <p className="text-sm font-semibold text-brand-dark mb-3">{title}</p>
      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie
            data={data}
            dataKey={dataKey}
            nameKey={nameKey}
            cx="50%"
            cy="50%"
            outerRadius={70}
            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
            labelLine={false}
          >
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </Card>
  )
}
