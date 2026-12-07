import React from 'react'
import { Link } from 'react-router-dom'
import Rating from '@mui/material/Rating';
import Typography from '@mui/material/Typography';

const Product = ({ product, lastProductRef }) => {
    return (
        <div 
            ref={lastProductRef} 
            className="group relative bg-white rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-blue-100"
        >
            {/* Image Container */}
            <Link to={`/product/${product._id}`} className="block relative overflow-hidden">
                <div className="relative aspect-square bg-blue-50">
                    <img 
                        src={product.images && product.images[0] ? product.images[0].url : 'https://placehold.co/300x300'} 
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {product.stock === 0 && (
                        <div className="absolute top-3 left-3 bg-blue-500 text-blue px-3 py-1 rounded-full text-xs font-semibold">
                            OUT OF STOCK
                        </div>
                    )}
                    {product.stock > 0 && product.stock < 10 && (
                        <div className="absolute top-3 left-3 bg-orange-500 text-blue px-3 py-1 rounded-full text-xs font-semibold">
                            Only {product.stock} left
                        </div>
                    )}
                </div>
            </Link>

            {/* Content Container */}
            <div className="p-4 space-y-3">
                {/* Category */}
                <div className="text-xs font-medium text-blue-600 uppercase tracking-wide">
                    {product.category?.name || 'Uncategorized'}
                </div>

                {/* Product Title */}
                <Link to={`/product/${product._id}`}>
                    <h3 className="font-bold text-black line-clamp-2 hover:text-blue-950 transition-colors min-h-[3rem]">
                        {product.name}
                    </h3>
                </Link>

                {/* Rating */}
                <div className="flex items-center gap-2">
                    <Rating
                        value={product.ratings || 0}
                        precision={0.5}
                        readOnly
                        size="small"
                        sx={{
                            '& .MuiRating-iconFilled': {
                                color: '#0077B6',
                            },
                            '& .MuiRating-iconEmpty': {
                                color: '#1f40adff',
                            },
                        }}
                    />
                    <span className="text-sm font-semibold text-blue-700">
                        {product.ratings ? product.ratings.toFixed(1) : '0.0'}
                    </span>
                    <span className="text-xs text-blue-500">
                        ({product.numOfReviews || 0})
                    </span>
                </div>

                {/* Price and Button */}
                <div className="flex items-center justify-between pt-2 border-t border-blue-100">
                    <div className="text-2xl font-bold text-blue-900">
                        ₱{product.price.toLocaleString()}
                    </div>
                </div>

                <Link to={`/product/${product._id}`} className="block">
                    <button className="w-full bg-blue-600 hover:bg-blue-700 text-blue font-medium py-2.5 px-4 rounded-lg transition-colors duration-200">
                        View Details
                    </button>
                </Link>
            </div>
        </div>
    )
}

export default Product