import React from 'react';
import { Line, LineChart, ResponsiveContainer } from 'recharts';

interface KpiSparklineProps {
  data: number[];
  stroke?: string;
}

export const KpiSparkline: React.FC<KpiSparklineProps> = ({
  data,
  stroke = '#4F46E5',
}) => {
  const points = data.map((val, idx) => ({ idx, val }));
  return (
    <div className="h-8 w-20 shrink-0">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={points}>
          <Line
            type="monotone"
            dataKey="val"
            stroke={stroke}
            strokeWidth={1.75}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};
