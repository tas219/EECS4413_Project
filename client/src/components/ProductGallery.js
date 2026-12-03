const ProductGallery = ({ imageUrl, alt }) => {
    return (
        <div className="gallery">
            <div className="gallery__main">
                {imageUrl && (
                    <img className="gallery__image" src={imageUrl} alt={alt} />
                )}
            </div>
        </div>
    );
};

export default ProductGallery;