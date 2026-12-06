import React from 'react';
import { Line, LineChart, ResponsiveContainer } from 'recharts';

interface KpiSparklineProps {
  data: number[];
  stroke?: string;
}

export const KpiSparkline: React.FC<KpiSparklineProps> = ({
  data,
  stroke = '#FFFFFF',
}) => {
  const points = data.map((val, idx) => ({ idx, val }));
  return (
    <div className="h-10 w-24">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={points}>
          <Line
            type="monotone"
            dataKey="val"
            stroke={stroke}
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};
