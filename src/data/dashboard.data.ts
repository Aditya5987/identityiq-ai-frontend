

export const riskData = [
  { name: "Critical", findings: 1 },
  { name: "High", findings: 7 },
  { name: "Medium", findings: 0 },
  { name: "Low", findings: 0 },
];

export const findings = [
  {
    title: "Project IAM Policy Risk",
    principal: "user: cloud administrator",
    resource: "GCP Project",
    severity: "Critical",
    provider: "GCP",
  },
  {
    title: "Excessive Project Editor Access",
    principal: "Service Account",
    resource: "GCP Project",
    severity: "High",
    provider: "GCP",
  },
  {
    title: "Legacy Bucket Owner Role",
    principal: "Project Editor",
    resource: "Cloud Storage",
    severity: "High",
    provider: "GCP",
  },
  {
    title: "Service Account Token Creator",
    principal: "Firebase Admin SDK",
    resource: "Service Account",
    severity: "High",
    provider: "GCP",
  },
];
