
import React, { useState, useEffect, useCallback, useRef } from 'react'
import { useParams } from 'react-router-dom'
import axios from 'axios'
import Product from './Product/Product'
import MetaData from './Layout/MetaData'
import Loader from './Layout/Loader'
import Box from '@mui/material/Box'
import Slider from '@mui/material/Slider'
import Skeleton from '@mui/material/Skeleton'

const Store = () => {
    const [products, setProducts] = useState([])
    const [loading, setLoading] = useState(true)
    const [loadingMore, setLoadingMore] = useState(false)
    const [currentPage, setCurrentPage] = useState(1)
    const [hasMore, setHasMore] = useState(true)
    const [price, setPrice] = useState([1, 10000])
    const [minPriceInput, setMinPriceInput] = useState('1')
    const [maxPriceInput, setMaxPriceInput] = useState('10000')
    const [categories, setCategories] = useState([])
    const [selectedCategory, setSelectedCategory] = useState("")
    const [rating, setRating] = useState(0)
    const [showFilters, setShowFilters] = useState(true)
    const [priceDebounce, setPriceDebounce] = useState([1, 10000])

    let { keyword } = useParams()
    const observer = useRef()

    const lastProductRef = useCallback(node => {
        if (loadingMore) return
        if (observer.current) observer.current.disconnect()

        observer.current = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting && hasMore) {
                setCurrentPage(prevPage => prevPage + 1)
            }
        })

        if (node) observer.current.observe(node)
    }, [loadingMore, hasMore])

    const handlePriceChange = (e, newValue) => {
        setPrice(newValue)
        setMinPriceInput(newValue[0].toString())
        setMaxPriceInput(newValue[1].toString())
    }

    const handlePriceCommit = (e, newValue) => {
        setPriceDebounce(newValue)
    }

    const handleMinPriceInput = (e) => {
        const value = e.target.value
        setMinPriceInput(value)
        
        const numValue = parseFloat(value)
        if (!isNaN(numValue) && numValue >= 1 && numValue <= price[1]) {
            setPrice([numValue, price[1]])
            setPriceDebounce([numValue, price[1]])
        }
    }

    const handleMaxPriceInput = (e) => {
        const value = e.target.value
        setMaxPriceInput(value)
        
        const numValue = parseFloat(value)
        if (!isNaN(numValue) && numValue >= price[0] && numValue <= 10000) {
            setPrice([price[0], numValue])
            setPriceDebounce([price[0], numValue])
        }
    }

    const handleCategoryChange = (categoryId) => {
        setSelectedCategory(categoryId)
    }

    const handleRatingChange = (value) => {
        setRating(value === rating ? 0 : value)
    }

    const handleResetFilters = () => {
        setPrice([1, 10000])
        setPriceDebounce([1, 10000])
        setMinPriceInput('1')
        setMaxPriceInput('10000')
        setSelectedCategory("")
        setRating(0)
    }

    const fetchCategories = async () => {
        try {
            const res = await axios.get(`${import.meta.env.VITE_API}/category`)
            setCategories(res.data.data)
        } catch (error) {
            console.error("Failed to load categories", error)
        }
    }

    const getProducts = async (keyword = "", page = 1, price, category, rating, isNewSearch = false) => {
        try {
            if (page === 1) {
                setLoading(true)
            } else {
                setLoadingMore(true)
            }

            let link = `${import.meta.env.VITE_API}/search?keyword=${keyword}&page=${page}&limit=9&minPrice=${price[0]}&maxPrice=${price[1]}`

            if (category) link += `&category=${category}`
            if (rating) link += `&rating=${rating}`

            const res = await axios.get(link)
            
            const newProducts = res.data.data || []
            const total = res.data.pagination?.total || 0
            const limit = res.data.pagination?.limit || 9

            if (page === 1 || isNewSearch) {
                setProducts(newProducts)
            } else {
                setProducts(prevProducts => [...prevProducts, ...newProducts])
            }

            const totalPages = Math.ceil(total / limit)
            setHasMore(page < totalPages)

            setLoading(false)
            setLoadingMore(false)
        } catch (error) {
            console.error("Error fetching products:", error)
            setLoading(false)
            setLoadingMore(false)
        }
    }

    useEffect(() => {
        fetchCategories()
    }, [])

    useEffect(() => {
        setLoading(true)
        const timer = setTimeout(() => {
            setProducts([])
            setCurrentPage(1)
            setHasMore(true)
            getProducts(keyword, 1, priceDebounce, selectedCategory, rating, true)
        }, 300)
        
        return () => clearTimeout(timer)
    }, [keyword, priceDebounce, selectedCategory, rating])

    useEffect(() => {
        if (currentPage > 1) {
            getProducts(keyword, currentPage, priceDebounce, selectedCategory, rating, false)
        }
    }, [currentPage])

    return (
        <>
            <MetaData title="XMKT Reads | XMKT Book Store" />
            
            <style>{`
                .store-layout {
                    display: flex;
                    min-height: 100vh;
                    background: linear-gradient(135deg, #CAF0F8 0%, #ADE8F4 100%);
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                }

                .store-main {
                    flex: 1;
                    padding: 2rem;
                    max-width: calc(100% - 340px);
                }

                .store-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 2rem;
                    margin-top: 2rem;
                    background: white;
                    padding: 1.5rem 2rem;
                    border-radius: 16px;
                    box-shadow: 0 4px 20px rgba(3, 4, 94, 0.1);
                }

                .store-title {
                    font-size: 2rem;
                    font-weight: 700;
                    color: #03045E;
                    margin: 0;
                }

                .mobile-filter-toggle {
                    display: none;
                    background: linear-gradient(135deg, #0077B6, #0096C7);
                    color: white;
                    border: none;
                    padding: 0.75rem 1.5rem;
                    border-radius: 8px;
                    cursor: pointer;
                    font-weight: 600;
                    transition: all 0.3s ease;
                }

                .mobile-filter-toggle:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 4px 12px rgba(0, 119, 182, 0.4);
                }

                .active-filters {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 0.75rem;
                    margin-bottom: 1.5rem;
                    padding: 1rem;
                    background: white;
                    border-radius: 12px;
                    box-shadow: 0 2px 10px rgba(3, 4, 94, 0.08);
                }

                .active-filters-label {
                    font-weight: 700;
                    color: #023E8A;
                    margin-right: 0.5rem;
                }

                .filter-tag {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.5rem;
                    background: linear-gradient(135deg, #90E0EF, #48CAE4);
                    color: #03045E;
                    padding: 0.5rem 1rem;
                    border-radius: 20px;
                    font-size: 0.9rem;
                    font-weight: 600;
                }

                .filter-tag button {
                    background: rgba(3, 4, 94, 0.2);
                    border: none;
                    color: #03045E;
                    width: 20px;
                    height: 20px;
                    border-radius: 50%;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 0.8rem;
                    transition: all 0.2s ease;
                }

                .filter-tag button:hover {
                    background: #03045E;
                    color: white;
                }

                .products-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
                    gap: 1.5rem;
                    margin-bottom: 2rem;
                    auto-rows: 1fr;
                }

                .products-grid > div {
                    display: flex;
                    flex-direction: column;
                    height: 100%;
                }

                .products-grid img {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                    display: block;
                }

                .no-products {
                    grid-column: 1 / -1;
                    text-align: center;
                    padding: 4rem 2rem;
                    background: white;
                    border-radius: 16px;
                    box-shadow: 0 4px 20px rgba(3, 4, 94, 0.1);
                }

                .no-products p {
                    font-size: 1.2rem;
                    color: #023E8A;
                    margin-bottom: 1.5rem;
                }

                .reset-btn-inline {
                    background: linear-gradient(135deg, #0077B6, #0096C7);
                    color: white;
                    border: none;
                    padding: 0.75rem 2rem;
                    border-radius: 8px;
                    cursor: pointer;
                    font-weight: 600;
                    font-size: 1rem;
                    transition: all 0.3s ease;
                }

                .reset-btn-inline:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 6px 20px rgba(0, 119, 182, 0.4);
                }

                .end-message {
                    text-align: center;
                    padding: 2rem;
                    color: #023E8A;
                    font-weight: 600;
                    background: white;
                    border-radius: 12px;
                    box-shadow: 0 2px 10px rgba(3, 4, 94, 0.08);
                }

                /* SIDEBAR FILTERS - RIGHT SIDE */
                .filters-sidebar {
                    width: 340px;
                    background: white;
                    padding: 2rem;
                    box-shadow: -4px 0 20px rgba(3, 4, 94, 0.1);
                    overflow-y: auto;
                    position: sticky;
                    top: 0;
                    height: 100vh;
                    order: 2;
                    transition: all 0.3s ease;
                }

                .filters-sidebar.closed {
                    width: 0;
                    padding: 0;
                    overflow: hidden;
                }

                .filters-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 2rem;
                    padding-bottom: 1rem;
                    border-bottom: 3px solid #90E0EF;
                }

                .filters-main-title {
                    font-size: 1.8rem;
                    font-weight: 800;
                    color: #03045E;
                    margin: 0;
                }

                .filter-close-btn {
                    background: linear-gradient(135deg, #0077B6, #0096C7);
                    color: white;
                    border: none;
                    width: 36px;
                    height: 36px;
                    border-radius: 8px;
                    cursor: pointer;
                    font-size: 1.2rem;
                    transition: all 0.3s ease;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .filter-close-btn:hover {
                    background: linear-gradient(135deg, #023E8A, #0077B6);
                    transform: rotate(90deg);
                }

                .filters-content {
                    display: flex;
                    flex-direction: column;
                    gap: 2rem;
                }

                .filter-section {
                    background: linear-gradient(135deg, #CAF0F8, #ADE8F4);
                    padding: 1.5rem;
                    border-radius: 12px;
                    border: 2px solid #90E0EF;
                }

                .filter-section-title {
                    font-size: 1.1rem;
                    font-weight: 700;
                    color: #03045E;
                    margin: 0 0 1rem 0;
                }

                .price-inputs {
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    margin-bottom: 1rem;
                }

                .price-input-group {
                    flex: 1;
                    display: flex;
                    flex-direction: column;
                    gap: 0.25rem;
                }

                .price-input-group label {
                    font-size: 0.85rem;
                    font-weight: 600;
                    color: #023E8A;
                }

                .price-input {
                    padding: 0.6rem;
                    border: 2px solid #48CAE4;
                    border-radius: 8px;
                    font-size: 1rem;
                    background: white;
                    color: #03045E;
                    font-weight: 600;
                    transition: all 0.3s ease;
                }

                .price-input:focus {
                    outline: none;
                    border-color: #0077B6;
                    box-shadow: 0 0 0 3px rgba(0, 119, 182, 0.2);
                }

                .price-separator {
                    color: #023E8A;
                    font-weight: 700;
                    margin-top: 1.5rem;
                }

                .category-list, .rating-list {
                    display: flex;
                    flex-direction: column;
                    gap: 0.5rem;
                }

                .category-item, .rating-item {
                    padding: 0.9rem 1.2rem;
                    background: white;
                    border: 2px solid #90E0EF;
                    border-radius: 8px;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    color: #023E8A;
                    font-weight: 600;
                }

                .category-item:hover, .rating-item:hover {
                    background: linear-gradient(135deg, #90E0EF, #48CAE4);
                    border-color: #0077B6;
                    transform: translateX(-4px);
                }

                .category-item.active, .rating-item.active {
                    background: linear-gradient(135deg, #0077B6, #0096C7);
                    color: white;
                    border-color: #023E8A;
                    box-shadow: 0 4px 12px rgba(0, 119, 182, 0.3);
                }

                .stars {
                    display: flex;
                    gap: 0.25rem;
                }

                .star {
                    font-size: 1.2rem;
                }

                .star.filled {
                    color: #0077B6;
                }

                .star.empty {
                    color: #CAF0F8;
                }

                .reset-filters-btn {
                    width: 100%;
                    padding: 1rem;
                    background: linear-gradient(135deg, #023E8A, #03045E);
                    color: white;
                    border: none;
                    border-radius: 10px;
                    cursor: pointer;
                    font-weight: 700;
                    font-size: 1rem;
                    transition: all 0.3s ease;
                    margin-top: 1rem;
                }

                .reset-filters-btn:hover {
                    background: linear-gradient(135deg, #03045E, #023E8A);
                    transform: translateY(-2px);
                    box-shadow: 0 6px 20px rgba(3, 4, 94, 0.4);
                }

                @media (max-width: 1024px) {
                    .store-main {
                        max-width: 100%;
                    }

                    .filters-sidebar {
                        position: fixed;
                        right: 0;
                        top: 0;
                        z-index: 1000;
                        transform: translateX(100%);
                    }

                    .filters-sidebar.open {
                        transform: translateX(0);
                    }

                    .mobile-filter-toggle {
                        display: block;
                    }
                }

                @media (max-width: 768px) {
                    .store-main {
                        padding: 1rem;
                    }

                    .store-header {
                        flex-direction: column;
                        gap: 1rem;
                        padding: 1rem;
                    }

                    .store-title {
                        font-size: 1.5rem;
                    }

                    .products-grid {
                        grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
                        gap: 1rem;
                    }

                    .filters-sidebar {
                        width: 100%;
                        max-width: 340px;
                    }
                }
            `}</style>

            {loading && currentPage === 1 ? <Loader /> : (
                <div className="store-layout">
                    {/* MAIN CONTENT - LEFT SIDE */}
                    <main className="store-main">
                        <div className="store-header">
                            <h1 className="store-title">
                                {keyword ? `Search Results for "${keyword}"` : 'Latest Products'}
                            </h1>
                            <button 
                                className="mobile-filter-toggle"
                                onClick={() => setShowFilters(!showFilters)}
                            >
                                {showFilters ? 'Hide Filters' : 'Show Filters'}
                            </button>
                        </div>

                        {/* Active Filters Display */}
                        {(selectedCategory || rating > 0 || priceDebounce[0] !== 1 || priceDebounce[1] !== 10000) && (
                            <div className="active-filters">
                                <span className="active-filters-label">Active Filters:</span>
                                {priceDebounce[0] !== 1 || priceDebounce[1] !== 10000 ? (
                                    <span className="filter-tag">
                                        Price: ₱{priceDebounce[0]} - ₱{priceDebounce[1]}
                                        <button onClick={() => {
                                            setPrice([1, 10000])
                                            setPriceDebounce([1, 10000])
                                            setMinPriceInput('1')
                                            setMaxPriceInput('10000')
                                        }}>✕</button>
                                    </span>
                                ) : null}
                                {selectedCategory && (
                                    <span className="filter-tag">
                                        {categories.find(c => c._id === selectedCategory)?.name}
                                        <button onClick={() => handleCategoryChange("")}>✕</button>
                                    </span>
                                )}
                                {rating > 0 && (
                                    <span className="filter-tag">
                                        {rating} Star{rating !== 1 ? 's' : ''} Only
                                        <button onClick={() => handleRatingChange(0)}>✕</button>
                                    </span>
                                )}
                            </div>
                        )}

                        {/* Products Grid */}
                        <div className="products-grid">
                            {products && products.length > 0 ? (
                                products.map((product, index) => (
                                    <Product 
                                        key={product._id}
                                        product={product}
                                        lastProductRef={products.length === index + 1 ? lastProductRef : null}
                                    />
                                ))
                            ) : (
                                <div className="no-products">
                                    <p>No products found matching your filters</p>
                                    <button onClick={handleResetFilters} className="reset-btn-inline">
                                        Clear All Filters
                                    </button>
                                </div>
                            )}

                            {/* Loading Skeletons */}
                            {loadingMore && (
                                <>
                                    <Skeleton variant="rounded" width="100%" height={420} sx={{ bgcolor: 'rgba(0, 180, 216, 0.1)' }} />
                                    <Skeleton variant="rounded" width="100%" height={420} sx={{ bgcolor: 'rgba(0, 180, 216, 0.1)' }} />
                                    <Skeleton variant="rounded" width="100%" height={420} sx={{ bgcolor: 'rgba(0, 180, 216, 0.1)' }} />
                                </>
                            )}
                        </div>

                        {/* End of Products */}
                        {!hasMore && products.length > 0 && (
                            <div className="end-message">
                                No more products to load
                            </div>
                        )}
                    </main>

                    {/* SIDEBAR FILTERS - RIGHT SIDE */}
                    <aside className={`filters-sidebar ${showFilters ? 'open' : 'closed'}`}>
                        <div className="filters-header">
                            <h2 className="filters-main-title">Filters</h2>
                            <button 
                                className="filter-close-btn"
                                onClick={() => setShowFilters(!showFilters)}
                            >
                                {showFilters ? '✕' : '☰'}
                            </button>
                        </div>

                        <div className="filters-content">
                            {/* Price Filter */}
                            <div className="filter-section">
                                <h3 className="filter-section-title">Price Range</h3>
                                <div className="price-inputs">
                                    <div className="price-input-group">
                                        <label>Min</label>
                                        <input
                                            type="number"
                                            className="price-input"
                                            value={minPriceInput}
                                            onChange={handleMinPriceInput}
                                            min="1"
                                            max={price[1]}
                                        />
                                    </div>
                                    <span className="price-separator">-</span>
                                    <div className="price-input-group">
                                        <label>Max</label>
                                        <input
                                            type="number"
                                            className="price-input"
                                            value={maxPriceInput}
                                            onChange={handleMaxPriceInput}
                                            min={price[0]}
                                            max="10000"
                                        />
                                    </div>
                                </div>
                                <Box sx={{ width: '100%', px: 1, mt: 2 }}>
                                    <Slider
                                        value={price}
                                        onChange={handlePriceChange}
                                        onChangeCommitted={handlePriceCommit}
                                        valueLabelDisplay="auto"
                                        min={1}
                                        max={10000}
                                        sx={{
                                            color: '#0077B6',
                                            '& .MuiSlider-thumb': {
                                                backgroundColor: '#0077B6',
                                                border: '2px solid #03045E',
                                            },
                                            '& .MuiSlider-track': {
                                                backgroundColor: '#0096C7',
                                            },
                                            '& .MuiSlider-rail': {
                                                backgroundColor: '#90E0EF',
                                            }
                                        }}
                                    />
                                </Box>
                            </div>

                            {/* Category Filter */}
                            <div className="filter-section">
                                <h3 className="filter-section-title">Category</h3>
                                <div className="category-list">
                                    <div 
                                        className={`category-item ${selectedCategory === "" ? 'active' : ''}`}
                                        onClick={() => handleCategoryChange("")}
                                    >
                                        All Categories
                                    </div>
                                    {categories.map(cat => (
                                        <div 
                                            key={cat._id}
                                            className={`category-item ${selectedCategory === cat._id ? 'active' : ''}`}
                                            onClick={() => handleCategoryChange(cat._id)}
                                        >
                                            {cat.name}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Rating Filter */}
                            <div className="filter-section">
                                <h3 className="filter-section-title">Filter by Rating</h3>
                                <div className="rating-list">
                                    {[5, 4, 3, 2, 1].map(r => (
                                        <div 
                                            key={r}
                                            className={`rating-item ${rating === r ? 'active' : ''}`}
                                            onClick={() => handleRatingChange(r)}
                                        >
                                            <span className="stars">
                                                {Array.from({ length: 5 }).map((_, i) => (
                                                    <span 
                                                        key={i} 
                                                        className={`star ${i < r ? 'filled' : 'empty'}`}
                                                    >
                                                        ★
                                                    </span>
                                                ))}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Reset Button */}
                            <button 
                                className="reset-filters-btn"
                                onClick={handleResetFilters}
                            >
                                Reset All Filters
                            </button>
                        </div>
                    </aside>
                </div>
            )}
        </>
    )
}

export default Store
