const FilterGroup = ({ title, options, selectedIds, onToggle, defaultOpen = true }) => {
    // Nothing to choose between, so don't show the group
    if (options.length < 2) return null;

    return (
        <details className="filter-group" open={defaultOpen}>
            <summary className="filter-group__title">{title}</summary>

            <ul className="filter-group__list">
                {options.map((option) => (
                    <li key={option.id}>
                        <label className="filter-option">
                            <input
                                className="filter-option__checkbox"
                                type="checkbox"
                                checked={selectedIds.includes(option.id)}
                                onChange={() => onToggle(option.id)}
                            />
                            <span className="filter-option__label">{option.name}</span>
                            <span className="filter-option__count">({option.count})</span>
                        </label>
                    </li>
                ))}
            </ul>
        </details>
    );
};

export default FilterGroup;
