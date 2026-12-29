function JobCard({
  title,
  company,
  type,
  experience,
  location,
  skills = [],
  job_link: jobLink,
  postedOn,
  ageInDays,
  isSample
}) {
  const isStale = !isSample && typeof ageInDays === "number" && ageInDays > 30;
  const postingDate = postedOn instanceof Date && !Number.isNaN(postedOn.getTime())
    ? postedOn.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric"
      })
    : "Date not provided";
  const safeJobLink = typeof jobLink === "string" && /^https?:\/\//i.test(jobLink)
    ? jobLink
    : null;

  return (
    <article className="job-card">
      <div className="job-card-topline">
        <span className="company-avatar" aria-hidden="true">
          {(company || "J").trim().charAt(0).toUpperCase()}
        </span>
        <div className="job-card-title">
          <h3>{title || "Role details unavailable"}</h3>
          <p>{company || "Company not listed"}</p>
        </div>
        {isSample && <span className="listing-badge badge-sample">Sample</span>}
        {isStale && <span className="listing-badge badge-stale">May be outdated</span>}
      </div>

      <div className="job-meta">
        {type && <span>{type}</span>}
        {experience && <span>{experience}</span>}
        {location && <span>{location}</span>}
      </div>

      <div className="job-skills" aria-label="Job skills">
        {skills.length > 0
          ? skills.map((skill) => (
              <span className="skill-tag" key={skill}>{skill}</span>
            ))
          : <span className="muted-copy">Skills not listed</span>}
      </div>

      <div className="job-card-footer">
        <span className="posting-date">
          {isSample ? "Demo listing · not a verified vacancy" : `Posted ${postingDate}`}
        </span>
        {safeJobLink ? (
          <a
            className="button button-outline"
            href={safeJobLink}
            target="_blank"
            rel="noreferrer"
            aria-label={`View ${title || "job"} at ${company || "employer"}`}
          >
            View role <span aria-hidden="true">↗</span>
          </a>
        ) : (
          <span className="muted-copy">Application link unavailable</span>
        )}
      </div>
    </article>
  );
}

export default JobCard;
