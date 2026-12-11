
// Builds the list of checkbox options (with counts) from the products fetched
//contoller should populate fields
export const buildOptions = (products, field) => {
    const options = new Map();

    products.forEach((product) => {
        const item = product[field];
        if (!item) return;

        const existing = options.get(item._id) || { id: item._id, name: item.name, count: 0 };
        existing.count += 1;
        options.set(item._id, existing);
    });

    return [...options.values()].sort((a, b) => a.name.localeCompare(b.name));
};

// Adds the id to the selection if it isn't there, removes it if it is.
export const toggleSelection = (selected, group, id) => {
    const current = selected[group];
    const next = current.includes(id)
        ? current.filter((existingId) => existingId !== id)
        : [...current, id];

    return { ...selected, [group]: next };
};

// Keeps products that match ANY selected brand AND ANY selected category.
// An empty group means "no filter" for that group.
export const applyFilters = (products, selected) =>
    products.filter((product) => {
        const brandOk =
            selected.brands.length === 0 || selected.brands.includes(product.brandId?._id);
        const categoryOk =
            selected.categories.length === 0 || selected.categories.includes(product.categoryId?._id);

        return brandOk && categoryOk;
    });
