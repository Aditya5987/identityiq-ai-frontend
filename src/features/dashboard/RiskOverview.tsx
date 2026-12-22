

import { ArrowUpRight } from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

import { riskData } from "../../data/dashboard.data";

export default function RiskOverview() {
  return (
    <section className="panel risk-panel">
      <div className="panel-heading">
        <div>
          <h3>Security Risk Overview</h3>
          <p>Demo findings grouped by severity</p>
        </div>

        <button className="text-button">
          View findings <ArrowUpRight size={15} />
        </button>
      </div>

      <div className="chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={riskData}>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
            />

            <XAxis dataKey="name" />
            <YAxis allowDecimals={false} />
            <Tooltip />

            <Bar
              dataKey="findings"
              fill="#6475e8"
              radius={[6, 6, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
