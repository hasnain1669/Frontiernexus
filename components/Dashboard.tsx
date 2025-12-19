
import React, { useState, useMemo } from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  BarChart, Bar, Legend, Cell, PieChart, Pie, Sector,
  ScatterChart, Scatter, ZAxis,
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ComposedChart, Line, LineChart
} from 'recharts';
import { 
  MOCK_CHART_DATA, 
  AGENTS, 
  MOCK_SCATTER_DATA, 
  MOCK_RADAR_DATA, 
  MOCK_COMPOSED_DATA,
  MOCK_LINE_DATA,
  MOCK_ERROR_DISTRIBUTION
} from '../constants';

const COLORS = ['#6366f1', '#a855f7', '#ec4899', '#f59e0b', '#10b981', '#3b82f6'];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass p-3 rounded-xl border border-white/10 shadow-2xl">
        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">{label || 'Data Point'}</p>
        {payload.map((entry: any, index: number) => (
          <div key={index} className="flex items-center gap-3 mb-1">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color || entry.fill }}></div>
            <span className="text-xs font-semibold text-gray-200">{entry.name}:</span>
            <span className="text-xs font-mono text-indigo-300">
              {typeof entry.value === 'number' ? entry.value.toLocaleString() : entry.value}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

const renderActiveShape = (props: any) => {
  const RADIAN = Math.PI / 180;
  const { cx, cy, midAngle, innerRadius, outerRadius, startAngle, endAngle, fill, payload, percent, value } = props;
  const sin = Math.sin(-RADIAN * midAngle);
  const cos = Math.cos(-RADIAN * midAngle);
  const sx = cx + (outerRadius + 10) * cos;
  const sy = cy + (outerRadius + 10) * sin;
  const mx = cx + (outerRadius + 30) * cos;
  const my = cy + (outerRadius + 30) * sin;
  const ex = mx + (cos >= 0 ? 1 : -1) * 22;
  const ey = my;
  const textAnchor = cos >= 0 ? 'start' : 'end';

  return (
    <g>
      <text x={cx} y={cy} dy={8} textAnchor="middle" fill={fill} className="text-[8px] md:text-[10px] font-bold uppercase tracking-widest">
        {payload.name}
      </text>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius}
        outerRadius={outerRadius}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
      />
      <Sector
        cx={cx}
        cy={cy}
        startAngle={startAngle}
        endAngle={endAngle}
        innerRadius={outerRadius + 6}
        outerRadius={outerRadius + 10}
        fill={fill}
      />
    </g>
  );
};

const Dashboard: React.FC = () => {
  const [activePieIndex, setActivePieIndex] = useState(0);

  const onPieEnter = (_: any, index: number) => {
    setActivePieIndex(index);
  };

  const agentDistributionData = useMemo(() => {
    return AGENTS.map((agent, index) => ({
      name: agent.name.split(' ')[0],
      value: Math.floor(Math.random() * 500) + 200,
      fill: COLORS[index % COLORS.length]
    }));
  }, []);

  return (
    <div className="p-4 md:p-8 space-y-6 md:space-y-8 bg-gray-950 min-h-full overflow-x-hidden">
      {/* Analytics Hero Section */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 glass p-1 rounded-[2rem] md:rounded-[2.5rem] overflow-hidden border-white/5 relative h-48 md:h-80">
          <img 
            src="https://images.unsplash.com/photo-1551288049-bb848a55a110?auto=format&fit=crop&q=80&w=1200" 
            alt="Advanced Analytics" 
            className="w-full h-full object-cover opacity-20"
          />
          <div className="absolute inset-0 flex flex-col justify-center px-6 md:px-12">
            <h2 className="text-2xl md:text-5xl font-bold text-white mb-2 md:mb-4 tracking-tight">Analytics Engine</h2>
            <p className="text-gray-400 max-w-lg text-[10px] md:text-base leading-relaxed">Integrated statistical modeling and visualization core optimized for Frontier Nexus pipelines.</p>
          </div>
        </div>
        <div className="glass p-6 md:p-8 rounded-[2rem] md:rounded-[2.5rem] border-white/5 flex flex-col justify-center">
          <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-2">Model Confidence</p>
          <h3 className="text-4xl md:text-5xl font-bold text-white mb-4">98.4%</h3>
          <div className="w-full h-2 bg-gray-900 rounded-full overflow-hidden">
            <div className="h-full bg-indigo-600 w-[98.4%]"></div>
          </div>
        </div>
      </div>

      {/* Row 1: Convergence and Unit Workload */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass p-5 md:p-6 rounded-3xl border border-white/5 flex flex-col min-h-[350px] md:min-h-[450px]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <h4 className="text-[10px] md:text-xs font-semibold text-gray-400 flex items-center gap-2 uppercase tracking-[0.2em]">
              <span className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse"></span>
              Convergence Metrics
            </h4>
          </div>
          <div className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={MOCK_LINE_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
                <XAxis dataKey="time" stroke="#4b5563" fontSize={10} tickLine={false} axisLine={false} dy={10} />
                <YAxis stroke="#4b5563" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '9px', textTransform: 'uppercase', paddingTop: '10px' }} />
                <Line name="Train Loss" type="monotone" dataKey="loss" stroke="#6366f1" strokeWidth={3} dot={{ r: 3 }} activeDot={{ r: 5 }} />
                <Line name="Val Loss" type="monotone" dataKey="val_loss" stroke="#ec4899" strokeWidth={2} strokeDasharray="5 5" />
                <Line name="Accuracy" type="monotone" dataKey="accuracy" stroke="#10b981" strokeWidth={3} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass p-5 md:p-6 rounded-3xl border border-white/5 flex flex-col min-h-[350px] md:min-h-[450px]">
          <h4 className="text-[10px] md:text-xs font-semibold mb-2 text-gray-400 flex items-center gap-2 uppercase tracking-[0.2em]">
            <span className="w-2 h-2 bg-pink-500 rounded-full animate-pulse"></span>
            Unit Workload
          </h4>
          <div className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  activeIndex={activePieIndex}
                  activeShape={renderActiveShape}
                  data={agentDistributionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  dataKey="value"
                  onMouseEnter={onPieEnter}
                >
                  {agentDistributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} stroke="none" />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 2: Performance Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-12">
         <div className="glass p-5 md:p-6 rounded-3xl border border-white/5 min-h-[350px]">
            <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-6">Cluster Analysis</h4>
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid stroke="#1f2937" />
                <XAxis type="number" dataKey="x" name="stature" unit="pt" stroke="#4b5563" fontSize={10} />
                <YAxis type="number" dataKey="y" name="weight" unit="kg" stroke="#4b5563" fontSize={10} />
                <ZAxis type="number" dataKey="z" range={[60, 400]} name="score" unit="px" />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} content={<CustomTooltip />} />
                <Scatter name="Clusters" data={MOCK_SCATTER_DATA} fill="#6366f1">
                  {MOCK_SCATTER_DATA.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.name === 'Cluster A' ? '#6366f1' : entry.name === 'Cluster B' ? '#a855f7' : '#ec4899'} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
         </div>

         <div className="glass p-5 md:p-6 rounded-3xl border border-white/5 min-h-[350px]">
            <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-6">Neural Latency Spider</h4>
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={MOCK_RADAR_DATA}>
                <PolarGrid stroke="#1f2937" />
                <PolarAngleAxis dataKey="subject" stroke="#4b5563" fontSize={9} />
                <PolarRadiusAxis angle={30} domain={[0, 150]} stroke="#4b5563" fontSize={8} />
                <Radar name="Agent A" dataKey="A" stroke="#6366f1" fill="#6366f1" fillOpacity={0.6} />
                <Radar name="Agent B" dataKey="B" stroke="#ec4899" fill="#ec4899" fillOpacity={0.6} />
                <Tooltip content={<CustomTooltip />} />
              </RadarChart>
            </ResponsiveContainer>
         </div>
      </div>
    </div>
  );
};

export default Dashboard;
