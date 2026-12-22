

import { ArrowUpRight } from "lucide-react";
import { findings } from "../../data/dashboard.data";

export default function RecentFindings() {
  return (
    <section className="panel findings-panel">
      <div className="panel-heading">
        <div>
          <h3>Recent Security Findings</h3>
          <p>Demo GCP risk detections</p>
        </div>

        <button className="text-button">
          View all <ArrowUpRight size={15} />
        </button>
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Finding</th>
              <th>Principal</th>
              <th>Resource</th>
              <th>Provider</th>
              <th>Severity</th>
            </tr>
          </thead>

          <tbody>
            {findings.map((finding) => (
              <tr key={finding.title}>
                <td className="finding-title">{finding.title}</td>
                <td>{finding.principal}</td>
                <td>{finding.resource}</td>
                <td>{finding.provider}</td>
                <td>
                  <span
                    className={`severity ${finding.severity.toLowerCase()}`}
                  >
                    {finding.severity}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
