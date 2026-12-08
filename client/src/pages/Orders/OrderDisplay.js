export const statusLabels = {
    placed: 'Placed',
    shipped: 'Shipped',
    delivered: 'Delivered',
    cancelled: 'Cancelled'
};

export function formatOrderDate(value) {
    return new Date(value).toLocaleDateString('en-CA');
}

export function orderAddress(shipping) {
    return `${shipping.address}, ${shipping.city}, ${shipping.province} ${shipping.postalCode}`;
}