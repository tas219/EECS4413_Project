import FilterGroup from "./FilterGroup";

const FilterMenu = ({ categories, brands, selected, onToggle, onClear }) => {
    const hasFilters = selected.categories.length > 0 || selected.brands.length > 0;

    return (
        <aside className="filter-menu" aria-label="Filters">
            <div className="filter-menu__header">
                <h2 className="filter-menu__title">Filters</h2>

                {hasFilters && (
                    <button type="button" className="filter-menu__clear" onClick={onClear}>
                        Clear all
                    </button>
                )}
            </div>

            <FilterGroup
                title="Category"
                options={categories}
                selectedIds={selected.categories}
                onToggle={(id) => onToggle("categories", id)}
            />

            <FilterGroup
                title="Brand"
                options={brands}
                selectedIds={selected.brands}
                onToggle={(id) => onToggle("brands", id)}
            />

            {/* when I make reviews we should add a Rating FilterGroup /> */}
        </aside>
    );
};

export default FilterMenu;