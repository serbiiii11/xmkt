import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import MetaData from '../Layout/MetaData'
import axios from 'axios'
import { toast } from 'react-hot-toast'
import { getUser } from '../Utils/helpers';
import ImageGallery from './ImageGallery';
import Rating from '@mui/material/Rating';

const ProductDetails = ({ addItemToCart, cartItems, loggedUser: user }) => {
    const loggedUser = user || getUser();
    const [product, setProduct] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [quantity, setQuantity] = useState(1)
    const [selectedImage, setSelectedImage] = useState(0)
    const [activeTab, setActiveTab] = useState('description')
    const [galleryImages, setGalleryImages] = useState(null)
    const [galleryStartIndex, setGalleryStartIndex] = useState(0)
    const [reviews, setReviews] = useState([])
    const [loadingReviews, setLoadingReviews] = useState(false)
    const [ratingCounts, setRatingCounts] = useState({ 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 })

    const openImageGallery = (images, startIndex) => {
        setGalleryImages(images);
        setGalleryStartIndex(startIndex);
    };

    const closeImageGallery = () => {
        setGalleryImages(null);
    };

    let { id } = useParams()
    let navigate = useNavigate()

    const increaseQty = () => {
        if (quantity >= product.stock) return;
        setQuantity(quantity + 1)
    }

    const decreaseQty = () => {
        if (quantity <= 1) return;
        setQuantity(quantity - 1)
    }

    const fetchReviews = async (productId) => {
        setLoadingReviews(true)
        try {
            const { data } = await axios.get(`${import.meta.env.VITE_API}/review?product=${productId}`)
            if (data.success && data.data) {
                setReviews(data.data)
                
                const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
                data.data.forEach(review => {
                    if (review.rating) {
                        counts[Math.floor(review.rating)]++
                    }
                })
                setRatingCounts(counts)
            }
        } catch (err) {
            console.error('Error fetching reviews:', err)
            toast.error('Failed to load reviews')
        } finally {
            setLoadingReviews(false)
        }
    }

    const getProductDetails = async (id) => {
        setLoading(true)
        try {
            const { data } = await axios.get(`${import.meta.env.VITE_API}/getproduct/${id}`)
            setProduct(data.data)
            setError('')
            await fetchReviews(id);
        } catch (err) {
            console.error('Error fetching product:', err)
            setError('Product not found or server error')
            toast.error('Failed to load product details')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        getProductDetails(id)
    }, [id])

    const addToCart = async () => {
        if (!loggedUser) {
            toast.error('Please login to add items to cart');
            navigate('/login');
            return;
        }
        
        if (!product) {
            toast.error('Product information not available');
            return;
        }
        
        try {
            if (addItemToCart) {
                await addItemToCart(id, quantity);
            } else {
                const cartItem = {
                    product: id, 
                    name: product.name,
                    price: product.price,
                    image: product.images && product.images[0] ? product.images[0].url : '/images/default_product.png',
                    stock: product.stock,
                    quantity: quantity
                };
                
                const existingCart = JSON.parse(localStorage.getItem('cartItems') || '[]');
                const existingItemIndex = existingCart.findIndex(item => item.product === id);
                
                if (existingItemIndex > -1) {
                    existingCart[existingItemIndex].quantity = quantity;
                } else {
                    existingCart.push(cartItem);
                }
                
                localStorage.setItem('cartItems', JSON.stringify(existingCart));
            }
            
            toast.success('Item added to cart');
            navigate('/cart');
        } catch (error) {
            console.error('Error adding to cart:', error);
            toast.error('Failed to add item to cart');
        }
    }

    if (loggedUser && cartItems) {
        localStorage.setItem('cartItems', JSON.stringify(cartItems))
    }

    if (loading) {
        return (
            <div style={styles.loadingContainer}>
                <div style={styles.spinner}></div>
            </div>
        )
    }

    if (error || !product) {
        return (
            <div style={styles.container}>
                <div style={styles.errorAlert}>
                    {error || 'Product not found'}
                </div>
            </div>
        )
    }

    const productImages = product.images && product.images.length > 0
        ? product.images
        : [{ url: '/images/default_product.png', public_id: 'default' }]

    return (
        <>
            <MetaData title={product.name} />
            <style>{`
                @keyframes spin {
                    to { transform: rotate(360deg); }
                }
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
            
            <div style={styles.pageContainer}>
                {/* Breadcrumb */}
                <div style={styles.breadcrumb}>
                    <span style={styles.breadcrumbItem}>Home</span>
                    <span style={styles.breadcrumbSeparator}>/</span>
                    <span style={styles.breadcrumbItem}>{product.category?.name || 'Products'}</span>
                    <span style={styles.breadcrumbSeparator}>/</span>
                    <span style={styles.breadcrumbActive}>{product.name}</span>
                </div>

                {/* Main Product Section */}
                <div style={styles.productContainer}>
                    {/* Left: Image Gallery */}
                    <div style={styles.imageSection}>
                        <div style={styles.mainImageContainer}>
                            <img
                                src={productImages[selectedImage]?.url || '/images/default_product.png'}
                                alt={product.name}
                                style={styles.mainImage}
                                onClick={() => openImageGallery(productImages, selectedImage)}
                            />
                            {product.stock === 0 && (
                                <div style={styles.outOfStockBadge}>OUT OF STOCK</div>
                            )}
                        </div>
                        
                        {/* Thumbnail Strip */}
                        <div style={styles.thumbnailStrip}>
                            {productImages.map((image, index) => (
                                <div
                                    key={image?.public_id || `thumb-${index}`}
                                    style={{
                                        ...styles.thumbnail,
                                        ...(selectedImage === index ? styles.thumbnailActive : {})
                                    }}
                                    onClick={() => setSelectedImage(index)}
                                >
                                    <img
                                        src={image?.url || '/images/default_product.png'}
                                        alt={`${product.name} ${index + 1}`}
                                        style={styles.thumbnailImage}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Right: Product Info */}
                    <div style={styles.infoSection}>
                        <div style={styles.categoryBadge}>
                            {product.category?.name || 'Uncategorized'}
                        </div>
                        
                        <h1 style={styles.productTitle}>{product.name}</h1>
                        
                        {/* Rating */}
                        <div style={styles.ratingContainer}>
                            <Rating
                                value={product.ratings || 0}
                                precision={0.5}
                                readOnly
                                size="medium"
                                sx={{
                                    '& .MuiRating-iconFilled': { color: '#0077B6' },
                                    '& .MuiRating-iconEmpty': { color: '#90E0EF' },
                                }}
                            />
                            <span style={styles.ratingText}>
                                {product.ratings ? product.ratings.toFixed(1) : '0.0'}
                            </span>
                            <span style={styles.reviewCount}>
                                ({product.numOfReviews || 0} reviews)
                            </span>
                        </div>

                        {/* Price */}
                        <div style={styles.priceContainer}>
                            <span style={styles.price}>₱{product.price.toLocaleString()}</span>
                            {product.originalPrice && (
                                <span style={styles.originalPrice}>₱{product.originalPrice.toLocaleString()}</span>
                            )}
                        </div>

                        {/* Stock Status */}
                        <div style={styles.stockContainer}>
                            <span style={styles.stockLabel}>Availability:</span>
                            <span style={{
                                ...styles.stockValue,
                                color: product.stock > 0 ? '#00B4D8' : '#dc0000'
                            }}>
                                {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                            </span>
                        </div>

                        <div style={styles.divider}></div>

                        {/* Quantity & Add to Cart */}
                        <div style={styles.actionsContainer}>
                            <div style={styles.quantitySection}>
                                <span style={styles.quantityLabel}>Quantity:</span>
                                <div style={styles.quantityBox}>
                                    <button
                                        style={{
                                            ...styles.qtyBtn,
                                            ...(quantity <= 1 ? styles.qtyBtnDisabled : {})
                                        }}
                                        onClick={decreaseQty}
                                        disabled={quantity <= 1}
                                    >
                                        −
                                    </button>
                                    <span style={styles.qtyDisplay}>{quantity}</span>
                                    <button
                                        style={{
                                            ...styles.qtyBtn,
                                            ...(quantity >= product.stock ? styles.qtyBtnDisabled : {})
                                        }}
                                        onClick={increaseQty}
                                        disabled={quantity >= product.stock}
                                    >
                                        +
                                    </button>
                                </div>
                            </div>

                            <button
                                style={{
                                    ...styles.addToCartBtn,
                                    ...(!loggedUser || product.stock === 0 ? styles.addToCartBtnDisabled : {})
                                }}
                                disabled={!loggedUser || product.stock === 0}
                                onClick={addToCart}
                            >
                                {product.stock === 0
                                    ? 'OUT OF STOCK'
                                    : !loggedUser
                                        ? 'LOGIN TO ADD TO CART'
                                        : 'Add to Cart'
                                }
                            </button>
                        </div>

                        {/* Quick Info Cards */}
                        <div style={styles.quickInfoGrid}>
                            <div style={styles.quickInfoCard}>
                                <span style={styles.quickInfoIcon}>🚚</span>
                                <div>
                                    <div style={styles.quickInfoTitle}>Free Shipping</div>
                                    <div style={styles.quickInfoText}>On orders over ₱1000</div>
                                </div>
                            </div>
                            <div style={styles.quickInfoCard}>
                                <span style={styles.quickInfoIcon}>🔒</span>
                                <div>
                                    <div style={styles.quickInfoTitle}>Secure Payment</div>
                                    <div style={styles.quickInfoText}>100% protected</div>
                                </div>
                            </div>
                            <div style={styles.quickInfoCard}>
                                <span style={styles.quickInfoIcon}>↩️</span>
                                <div>
                                    <div style={styles.quickInfoTitle}>Easy Returns</div>
                                    <div style={styles.quickInfoText}>30-day return policy</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tabs Section */}
                <div style={styles.tabsContainer}>
                    <div style={styles.tabsHeader}>
                        <button
                            style={{
                                ...styles.tab,
                                ...(activeTab === 'description' ? styles.tabActive : {})
                            }}
                            onClick={() => setActiveTab('description')}
                        >
                            Description
                        </button>
                        <button
                            style={{
                                ...styles.tab,
                                ...(activeTab === 'details' ? styles.tabActive : {})
                            }}
                            onClick={() => setActiveTab('details')}
                        >
                            Details
                        </button>
                        <button
                            style={{
                                ...styles.tab,
                                ...(activeTab === 'reviews' ? styles.tabActive : {})
                            }}
                            onClick={() => setActiveTab('reviews')}
                        >
                            Reviews ({reviews.length})
                        </button>
                    </div>

                    <div style={styles.tabContent}>
                        {activeTab === 'description' && (
                            <div style={styles.descriptionContent}>
                                <p style={styles.descriptionText}>{product.description}</p>
                            </div>
                        )}

                        {activeTab === 'details' && (
                            <div style={styles.detailsContent}>
                                <div style={styles.detailsGrid}>
                                    <div style={styles.detailItem}>
                                        <span style={styles.detailLabel}>Category:</span>
                                        <span style={styles.detailValue}>{product.category?.name || 'N/A'}</span>
                                    </div>
                                    <div style={styles.detailItem}>
                                        <span style={styles.detailLabel}>Stock:</span>
                                        <span style={styles.detailValue}>{product.stock} available</span>
                                    </div>
                                    <div style={styles.detailItem}>
                                        <span style={styles.detailLabel}>Product ID:</span>
                                        <span style={styles.detailValue}>{product._id}</span>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'reviews' && (
                            <div style={styles.reviewsContent}>
                                {/* Rating Summary */}
                                <div style={styles.ratingSummaryCard}>
                                    <div style={styles.averageRatingSection}>
                                        <div style={styles.averageScore}>{product.ratings ? product.ratings.toFixed(1) : '0.0'}</div>
                                        <Rating
                                            value={product.ratings || 0}
                                            precision={0.5}
                                            readOnly
                                            size="large"
                                            sx={{
                                                '& .MuiRating-iconFilled': { color: '#0077B6' },
                                                '& .MuiRating-iconEmpty': { color: '#90E0EF' },
                                            }}
                                        />
                                        <div style={styles.totalReviews}>{reviews.length} reviews</div>
                                    </div>
                                    
                                    <div style={styles.ratingBars}>
                                        {Object.entries(ratingCounts).reverse().map(([rating, count]) => (
                                            <div key={rating} style={styles.ratingBarRow}>
                                                <span style={styles.ratingBarLabel}>{rating}★</span>
                                                <div style={styles.ratingBarTrack}>
                                                    <div
                                                        style={{
                                                            ...styles.ratingBarFill,
                                                            width: `${reviews.length > 0 ? (count / reviews.length) * 100 : 0}%`
                                                        }}
                                                    ></div>
                                                </div>
                                                <span style={styles.ratingBarCount}>{count}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Reviews List */}
                                {loadingReviews ? (
                                    <div style={styles.loadingContainer}>
                                        <div style={styles.spinner}></div>
                                    </div>
                                ) : reviews.length === 0 ? (
                                    <div style={styles.noReviews}>
                                        <span style={{ fontSize: '48px', marginBottom: '1rem' }}>📝</span>
                                        <p>No reviews yet. Be the first to review this product!</p>
                                    </div>
                                ) : (
                                    <div style={styles.reviewsList}>
                                        {reviews.map((review, index) => (
                                            <div key={review?._id || `review-${index}`} style={styles.reviewCard}>
                                                <div style={styles.reviewHeader}>
                                                    <img
                                                        src={review?.user?.avatar?.[0]?.url || '/images/default_avatar.jpg'}
                                                        alt={review?.user?.first_name || 'User'}
                                                        style={styles.reviewAvatar}
                                                    />
                                                    <div style={styles.reviewAuthorInfo}>
                                                        <div style={styles.reviewerName}>
                                                            {review?.user?.first_name || 'User'}
                                                        </div>
                                                        <div style={styles.reviewDate}>
                                                            {new Date(review?.createdAt).toLocaleDateString()}
                                                        </div>
                                                    </div>
                                                    <Rating
                                                        value={review?.rating || 0}
                                                        precision={0.5}
                                                        readOnly
                                                        size="small"
                                                        sx={{
                                                            '& .MuiRating-iconFilled': { color: '#0077B6' },
                                                            '& .MuiRating-iconEmpty': { color: '#90E0EF' },
                                                        }}
                                                    />
                                                </div>
                                                <p style={styles.reviewComment}>
                                                    {review?.comment || 'No comment provided'}
                                                </p>
                                                {review?.images && review.images.length > 0 && (
                                                    <div style={styles.reviewImagesGrid}>
                                                        {review.images.map((image, imgIndex) => (
                                                            <img
                                                                key={`review-img-${imgIndex}`}
                                                                src={image.url}
                                                                alt={`Review ${imgIndex + 1}`}
                                                                style={styles.reviewImage}
                                                                onClick={() => openImageGallery(review.images, imgIndex)}
                                                            />
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
            
            {galleryImages && (
                <ImageGallery
                    images={galleryImages}
                    startIndex={galleryStartIndex}
                    onClose={closeImageGallery}
                />
            )}
        </>
    )
}

const styles = {
    pageContainer: {
        background: 'linear-gradient(135deg, #CAF0F8 0%, #ADE8F4 100%)',
        minHeight: '100vh',
        padding: '2rem',
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif"
    },
    breadcrumb: {
        maxWidth: '1400px',
        margin: '0 auto 2rem',
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        fontSize: '0.9rem'
    },
    breadcrumbItem: {
        color: '#0096C7',
        cursor: 'pointer',
        transition: 'color 0.3s'
    },
    breadcrumbSeparator: {
        color: '#90E0EF'
    },
    breadcrumbActive: {
        color: '#03045E',
        fontWeight: '600'
    },
    productContainer: {
        maxWidth: '1400px',
        margin: '0 auto 3rem',
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '3rem',
        background: 'white',
        borderRadius: '20px',
        padding: '2.5rem',
        boxShadow: '0 10px 40px rgba(0, 119, 182, 0.1)',
        animation: 'fadeIn 0.5s ease-out'
    },
    imageSection: {
        display: 'flex',
        flexDirection: 'column',
        gap: '1.5rem'
    },
    mainImageContainer: {
        position: 'relative',
        borderRadius: '16px',
        overflow: 'hidden',
        background: 'linear-gradient(135deg, #ADE8F4, #CAF0F8)',
        padding: '2rem',
        boxShadow: '0 4px 20px rgba(0, 119, 182, 0.15)'
    },
    mainImage: {
        width: '100%',
        height: 'auto',
        maxHeight: '600px',
        objectFit: 'contain',
        cursor: 'zoom-in',
        transition: 'transform 0.3s ease',
        borderRadius: '12px'
    },
    outOfStockBadge: {
        position: 'absolute',
        top: '1.5rem',
        right: '1.5rem',
        background: 'linear-gradient(135deg, #dc0000, #ff0000)',
        color: 'white',
        padding: '0.5rem 1.5rem',
        borderRadius: '25px',
        fontWeight: '700',
        fontSize: '0.85rem',
        boxShadow: '0 4px 12px rgba(220, 0, 0, 0.3)'
    },
    thumbnailStrip: {
        display: 'flex',
        gap: '1rem',
        overflowX: 'auto',
        padding: '0.5rem 0'
    },
    thumbnail: {
        minWidth: '100px',
        height: '100px',
        borderRadius: '12px',
        overflow: 'hidden',
        cursor: 'pointer',
        border: '3px solid #90E0EF',
        transition: 'all 0.3s ease',
        background: 'white'
    },
    thumbnailActive: {
        border: '3px solid #0077B6',
        transform: 'scale(1.05)',
        boxShadow: '0 4px 12px rgba(0, 119, 182, 0.3)'
    },
    thumbnailImage: {
        width: '100%',
        height: '100%',
        objectFit: 'cover'
    },
    infoSection: {
        display: 'flex',
        flexDirection: 'column',
        gap: '1.5rem'
    },
    categoryBadge: {
        display: 'inline-block',
        background: 'linear-gradient(135deg, #90E0EF, #48CAE4)',
        color: '#03045E',
        padding: '0.5rem 1.25rem',
        borderRadius: '20px',
        fontSize: '0.85rem',
        fontWeight: '700',
        width: 'fit-content',
        textTransform: 'uppercase',
        letterSpacing: '1px'
    },
    productTitle: {
        fontSize: '2.5rem',
        fontWeight: '800',
        color: '#03045E',
        margin: '0',
        lineHeight: '1.2'
    },
    ratingContainer: {
        display: 'flex',
        alignItems: 'center',
        gap: '1rem'
    },
    ratingText: {
        fontSize: '1.1rem',
        fontWeight: '700',
        color: '#023E8A'
    },
    reviewCount: {
        fontSize: '0.95rem',
        color: '#0096C7'
    },
    priceContainer: {
        display: 'flex',
        alignItems: 'center',
        gap: '1rem'
    },
    price: {
        fontSize: '2.5rem',
        fontWeight: '800',
        color: '#0077B6'
    },
    originalPrice: {
        fontSize: '1.5rem',
        color: '#90E0EF',
        textDecoration: 'line-through'
    },
    stockContainer: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        padding: '1rem',
        background: 'linear-gradient(135deg, #CAF0F8, #ADE8F4)',
        borderRadius: '12px',
        border: '2px solid #90E0EF'
    },
    stockLabel: {
        fontWeight: '700',
        color: '#023E8A',
        fontSize: '1rem'
    },
    stockValue: {
        fontWeight: '600',
        fontSize: '1rem'
    },
    divider: {
        height: '2px',
        background: 'linear-gradient(90deg, #90E0EF, #48CAE4, #90E0EF)',
        border: 'none',
        margin: '0.5rem 0'
    },
    actionsContainer: {
        display: 'flex',
        gap: '1.5rem',
        alignItems: 'flex-end'
    },
    quantitySection: {
        display: 'flex',
        flexDirection: 'column',
        gap: '0.5rem'
    },
    quantityLabel: {
        fontWeight: '700',
        color: '#023E8A',
        fontSize: '0.95rem'
    },
    quantityBox: {
        display: 'flex',
        alignItems: 'center',
        background: 'white',
        border: '2px solid #90E0EF',
        borderRadius: '12px',
        overflow: 'hidden'
    },
    qtyBtn: {
        width: '45px',
        height: '45px',
        border: 'none',
        background: 'linear-gradient(135deg, #0077B6, #0096C7)',
        color: 'white',
        fontSize: '1.5rem',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        fontWeight: '700'
    },
    qtyBtnDisabled: {
        background: '#90E0EF',
        cursor: 'not-allowed',
        opacity: 0.5
    },
    qtyDisplay: {
        minWidth: '60px',
        textAlign: 'center',
        fontSize: '1.2rem',
        fontWeight: '700',
        color: '#03045E'
    },
    addToCartBtn: {
        flex: 1,
        padding: '1rem 2rem',
        background: 'linear-gradient(135deg, #0077B6, #00B4D8)',
        color: 'white',
        border: 'none',
        borderRadius: '12px',
        fontSize: '1.1rem',
        fontWeight: '700',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        textTransform: 'uppercase',
        letterSpacing: '1px',
        boxShadow: '0 4px 15px rgba(0, 119, 182, 0.3)'
    },
    addToCartBtnDisabled: {
        background: '#90E0EF',
        cursor: 'not-allowed',
        opacity: 0.6
    },
    quickInfoGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '1rem',
        marginTop: '1rem'
    },
    quickInfoCard: {
        display: 'flex',
        gap: '0.75rem',
        padding: '1rem',
        background: 'linear-gradient(135deg, #CAF0F8, #ADE8F4)',
        borderRadius: '12px',
        border: '2px solid #90E0EF'
    },
    quickInfoIcon: {
        fontSize: '1.5rem'
    },
    quickInfoTitle: {
        fontSize: '0.9rem',
        fontWeight: '700',
        color: '#023E8A',
        marginBottom: '0.25rem'
    },
    quickInfoText: {
        fontSize: '0.8rem',
        color: '#0096C7'
    },
    tabsContainer: {
        maxWidth: '1400px',
        margin: '0 auto',
        background: 'white',
        borderRadius: '20px',
        boxShadow: '0 10px 40px rgba(0, 119, 182, 0.1)',
        overflow: 'hidden',
        animation: 'fadeIn 0.5s ease-out 0.2s backwards'
    },
    tabsHeader: {
        display: 'flex',
        borderBottom: '3px solid #90E0EF',
        background: 'linear-gradient(135deg, #CAF0F8, #ADE8F4)'
    },
    tab: {
        flex: 1,
        padding: '1.25rem',
        border: 'none',
        background: 'transparent',
        fontSize: '1.1rem',
        fontWeight: '600',
        color: '#0096C7',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        position: 'relative'
    },
    tabActive: {
        background: 'white',
        color: '#0077B6',
        fontWeight: '800',
        borderBottom: '4px solid #0077B6'
    },
    tabContent: {
        padding: '2.5rem'
    },
    descriptionContent: {
        lineHeight: '1.8'
    },
    descriptionText: {
        fontSize: '1.1rem',
        color: '#023E8A',
        margin: 0
    },
    detailsContent: {
        padding: '1rem 0'
    },
    detailsGrid: {
        display: 'grid',
        gap: '1.5rem'
    },
    detailItem: {
        display: 'flex',
        padding: '1.25rem',
        background: 'linear-gradient(135deg, #CAF0F8, #ADE8F4)',
        borderRadius: '12px',
        border: '2px solid #90E0EF'
    },
    detailLabel: {
        fontWeight: '700',
        color: '#023E8A',
        fontSize: '1rem',
        minWidth: '150px'
    },
    detailValue: {
        color: '#0077B6',
        fontSize: '1rem',
        fontWeight: '600'
    },
    reviewsContent: {
        display: 'flex',
        flexDirection: 'column',
        gap: '2rem'
    },
    ratingSummaryCard: {
        display: 'grid',
        gridTemplateColumns: 'auto 1fr',
        gap: '3rem',
        padding: '2rem',
        background: 'linear-gradient(135deg, #CAF0F8, #ADE8F4)',
        borderRadius: '16px',
        border: '2px solid #90E0EF'
    },
    averageRatingSection: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '0.75rem',
        padding: '1.5rem',
        background: 'white',
        borderRadius: '12px',
        minWidth: '200px'
    },
    averageScore: {
        fontSize: '4rem',
        fontWeight: '800',
        color: '#0077B6',
        lineHeight: '1'
    },
    totalReviews: {
        fontSize: '0.95rem',
        color: '#0096C7',
        fontWeight: '600'
    },
    ratingBars: {
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        justifyContent: 'center'
    },
    ratingBarRow: {
        display: 'flex',
        alignItems: 'center',
        gap: '1rem'
    },
    ratingBarLabel: {
        fontSize: '0.95rem',
        fontWeight: '700',
        color: '#023E8A',
        minWidth: '35px'
    },
    ratingBarTrack: {
        flex: 1,
        height: '12px',
        background: 'white',
        borderRadius: '6px',
        overflow: 'hidden',
        border: '2px solid #90E0EF'
    },
    ratingBarFill: {
        height: '100%',
        background: 'linear-gradient(90deg, #0077B6, #00B4D8)',
        transition: 'width 0.5s ease',
        borderRadius: '4px'
    },
    ratingBarCount: {
        fontSize: '0.9rem',
        fontWeight: '600',
        color: '#0096C7',
        minWidth: '40px',
        textAlign: 'right'
    },
    noReviews: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '4rem 2rem',
        background: 'linear-gradient(135deg, #CAF0F8, #ADE8F4)',
        borderRadius: '16px',
        border: '2px dashed #90E0EF',
        color: '#0096C7',
        fontSize: '1.1rem',
        textAlign: 'center'
    },
    reviewsList: {
        display: 'flex',
        flexDirection: 'column',
        gap: '1.5rem'
    },
    reviewCard: {
        padding: '1.75rem',
        background: 'linear-gradient(135deg, #CAF0F8, #ADE8F4)',
        borderRadius: '16px',
        border: '2px solid #90E0EF',
        transition: 'all 0.3s ease'
    },
    reviewHeader: {
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
        marginBottom: '1rem'
    },
    reviewAvatar: {
        width: '60px',
        height: '60px',
        borderRadius: '50%',
        objectFit: 'cover',
        border: '3px solid #0077B6',
        boxShadow: '0 2px 8px rgba(0, 119, 182, 0.2)'
    },
    reviewAuthorInfo: {
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        gap: '0.25rem'
    },
    reviewerName: {
        fontSize: '1.1rem',
        fontWeight: '700',
        color: '#03045E'
    },
    reviewDate: {
        fontSize: '0.85rem',
        color: '#0096C7'
    },
    reviewComment: {
        fontSize: '1rem',
        lineHeight: '1.7',
        color: '#023E8A',
        margin: '0 0 1rem 0',
        padding: '1rem',
        background: 'white',
        borderRadius: '10px',
        border: '1px solid #90E0EF'
    },
    reviewImagesGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
        gap: '1rem',
        marginTop: '1rem'
    },
    reviewImage: {
        width: '100%',
        height: '120px',
        objectFit: 'cover',
        borderRadius: '10px',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        border: '2px solid #90E0EF'
    },
    loadingContainer: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '200px'
    },
    spinner: {
        width: '50px',
        height: '50px',
        border: '4px solid #90E0EF',
        borderTop: '4px solid #0077B6',
        borderRadius: '50%',
        animation: 'spin 1s linear infinite'
    },
    container: {
        maxWidth: '1400px',
        margin: '0 auto',
        padding: '2rem'
    },
    errorAlert: {
        padding: '2rem',
        background: 'linear-gradient(135deg, #ffcccc, #ff9999)',
        color: '#0077B6',
        borderRadius: '12px',
        textAlign: 'center',
        fontSize: '1.2rem',
        fontWeight: '600',
        border: '2px solid #0077B6'
    }
}

export default ProductDetails