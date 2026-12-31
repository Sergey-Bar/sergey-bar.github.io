import type { Role } from "@/content/experience";

/** One role in full: scope, outcomes, responsibilities. Nothing to open. */
export function ExperienceRecord({ role }: { role: Role }) {
  return (
    <article className="card">
      <header className="card-head">
        <p className="data card-eyebrow">{role.period}</p>
        <h3 className="card-title">{role.company}</h3>
        <p className="mt-1 t-small font-medium">{role.role}</p>
      </header>
      <p className="t-small text-muted">{role.scope}</p>
      <h4 className="record-label">Outcomes</h4>
      <ul className="record-list">{role.impact.map((item) => <li key={item}>{item}</li>)}</ul>
      <h4 className="record-label">Responsibilities</h4>
      <ul className="record-list">{role.ownership.map((item) => <li key={item}>{item}</li>)}</ul>
    </article>
  );
}
