import { ResponsiveContainer, LineChart, Line, Tooltip, XAxis, YAxis, CartesianGrid, Area, AreaChart } from 'recharts';

export function StatsChart({ data = [], dataKey = 'games', area = true, color = '#22d3ee' }) {
  const Comp = area ? AreaChart : LineChart;
  return (
    <div className="h-56 w-full">
      <ResponsiveContainer>
        <Comp data={data} margin={{ top: 10, right: 8, left: -10, bottom: 0 }}>
          <defs>
            <linearGradient id={`g-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%"  stopColor={color} stopOpacity={0.45} />
              <stop offset="100%" stopColor={color} stopOpacity={0.0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
          <XAxis dataKey="_id" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
          <Tooltip
            cursor={{ stroke: 'rgba(255,255,255,0.1)' }}
            contentStyle={{
              background: 'rgba(15,20,38,0.95)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 12,
            }}
            labelStyle={{ color: '#cbd5e1' }}
          />
          {area
            ? <Area type="monotone" dataKey={dataKey} stroke={color} fill={`url(#g-${dataKey})`} strokeWidth={2} />
            : <Line type="monotone" dataKey={dataKey} stroke={color} strokeWidth={2} dot={false} />}
        </Comp>
      </ResponsiveContainer>
    </div>
  );
}
