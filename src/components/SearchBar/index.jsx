function SearchBar({ filters, onFiltersChange, onReset }) {
  function updateFilter(event) {
    const { name, value } = event.target;
    onFiltersChange((currentFilters) => ({
      ...currentFilters,
      [name]: value
    }));
  }

  return (
    <form
      className="job-search"
      role="search"
      onSubmit={(event) => event.preventDefault()}
    >
      <label className="search-field search-query-field">
        <span>Search jobs</span>
        <span className="input-with-icon">
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            name="query"
            value={filters.query}
            onChange={updateFilter}
            placeholder="Role, company, or skill"
          />
        </span>
      </label>

      <label className="search-field">
        <span>Job type</span>
        <select name="type" value={filters.type} onChange={updateFilter}>
          <option value="">All job types</option>
          <option value="Full Time">Full time</option>
          <option value="Part Time">Part time</option>
          <option value="Contract">Contract</option>
          <option value="Internship">Internship</option>
        </select>
      </label>

      <label className="search-field">
        <span>Location</span>
        <select name="location" value={filters.location} onChange={updateFilter}>
          <option value="">All locations</option>
          <option value="Remote">Remote</option>
          <option value="In-Office">In-office</option>
          <option value="Hybrid">Hybrid</option>
        </select>
      </label>

      <label className="search-field">
        <span>Experience</span>
        <select
          name="experience"
          value={filters.experience}
          onChange={updateFilter}
        >
          <option value="">Any experience</option>
          <option value="Fresher">Fresher</option>
          <option value="Junior Level">Junior level</option>
          <option value="Mid Level">Mid level</option>
          <option value="Senior Level">Senior level</option>
        </select>
      </label>

      <button
        className="button button-quiet search-reset"
        type="button"
        onClick={onReset}
      >
        Clear filters
      </button>
    </form>
  );
}

export default SearchBar;
