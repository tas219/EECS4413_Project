const CART_KEY = 'gloriosa.cart';
const ORDER_KEY = 'gloriosa.latestOrder';
const ORDER_HISTORY_KEY = 'gloriosa.orderHistory';

export function readCart() {
    return JSON.parse(localStorage.getItem(CART_KEY) ?? '[]');
}

export function getCartCount() {
    return readCart().reduce((total, item) => total + item.quantity, 0);
}

export function saveCart(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    window.dispatchEvent(new Event('gloriosa:cart-changed'));
    return items;
}

export function addToCart(product, quantity) {
    const items = readCart();
    const id = String(product._id);
    const existing = items.find(item => item.id === id);
    const nextQuantity = (existing?.quantity ?? 0) + quantity;

    if (nextQuantity > product.quantity) {
        throw new Error(`Only ${product.quantity} in stock.`);
    }

    const item = {
        id,
        name: product.name,
        brand: product.brandId?.name ?? '',
        imageUrl: product.imageUrl ?? '',
        unitPriceCents: Math.round(product.price * 100),
        stock: product.quantity,
        quantity: nextQuantity
    };

    return saveCart(existing
        ? items.map(current => current.id === id ? item : current)
        : [...items, item]);
}

export function getTotals(items) {
    const subtotalCents = items.reduce(
        (sum, item) => sum + item.unitPriceCents * item.quantity, 0
    );
    const taxCents = Math.round(subtotalCents * 0.13);

    return {
        subtotalCents,
        shippingCents: 0,
        taxCents,
        totalCents: subtotalCents + taxCents
    };
}

const currency = new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD'
});

export function money(cents) {
    return currency.format(cents / 100);
}

export function readOrders() {
    return JSON.parse(sessionStorage.getItem(ORDER_HISTORY_KEY) ?? '[]');
}

export function findOrder(orderNumber) {
    return readOrders().find(order => String(order.orderNumber) === orderNumber);
}

export function saveConfirmation(order) {
    const savedOrder = {
        ...order,
        status: 'placed',
        placedAt: new Date().toISOString(),
        paymentMethod: 'Credit/Debit Card'
    };

    const orders = readOrders();

    sessionStorage.setItem(
        ORDER_HISTORY_KEY,
        JSON.stringify([savedOrder, ...orders])
    );
    sessionStorage.setItem(ORDER_KEY, JSON.stringify(savedOrder));
}

export function readConfirmation() {
    return JSON.parse(sessionStorage.getItem(ORDER_KEY) ?? 'null');
}