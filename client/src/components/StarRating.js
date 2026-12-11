import { Star } from "lucide-react";

const StarRating = ({ value = 0, size = 18, onChange }) => {
    const interactive = typeof onChange === "function";

    return (
        <div
            className="stars"
            role={interactive ? "radiogroup" : "img"}
            aria-label={
                interactive ? "Rating" : `${value} out of 5 stars`
            }
        >
            {[1, 2, 3, 4, 5].map((n) => {
                const filled = n <= Math.round(value);

                const icon = (
                    <Star
                        size={size}
                        className="stars__star"
                        fill={filled ? "currentColor" : "none"}
                    />
                );

                return interactive ? (
                    <button
                        type="button"
                        key={n}
                        className="stars__btn"
                        role="radio"
                        aria-checked={n === value}
                        aria-label={`${n} star${n > 1 ? "s" : ""}`}
                        onClick={() => onChange(n)}
                    >
                        {icon}
                    </button>
                ) : (
                    <span key={n}>{icon}</span>
                );
            })}
        </div>
    );
};

export default StarRating;