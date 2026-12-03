// src/components/QuantitySelector.js
import { Minus, Plus } from "lucide-react";

const QuantitySelector = ({ value, onChange, min = 1, max = 99 }) => {
    return (
        <div className="quantity">
            <button
                type="button"
                className="quantity__btn"
                aria-label="Decrease quantity"
                onClick={() => onChange(value - 1)}
                disabled={value <= min}
            >
                <Minus size={14} />
            </button>

            <input
                className="quantity__value"
                type="number"
                value={value}
                aria-label="Quantity"
                readOnly
            />

            <button
                type="button"
                className="quantity__btn"
                aria-label="Increase quantity"
                onClick={() => onChange(value + 1)}
                disabled={value >= max}
            >
                <Plus size={14} />
            </button>
        </div>
    );
};

export default QuantitySelector;