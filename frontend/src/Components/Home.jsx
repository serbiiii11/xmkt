import React, { useState, useEffect, useCallback, useRef } from 'react'
import { useParams } from 'react-router-dom'
import axios from 'axios'
import MetaData from './Layout/MetaData'
import Loader from './Layout/Loader'
import Product from './Product/Product'
import Skeleton from '@mui/material/Skeleton';
import { FaFacebookSquare, FaInstagram, FaTwitterSquare, FaBook, FaStar, FaTrophy } from "react-icons/fa";
import '../Styles/home.css'

const Home = () => {
    const [products, setProducts] = useState([])
    const [loading, setLoading] = useState(true)
    const [loadingMore, setLoadingMore] = useState(false)
    const [currentPage, setCurrentPage] = useState(1)
    const [hasMore, setHasMore] = useState(true)
    const [isSearchMode, setIsSearchMode] = useState(false)

    let { keyword } = useParams();

    const observer = useRef()
    const lastProductRef = useCallback(node => {
        if (loadingMore) return
        if (observer.current) observer.current.disconnect()
        
        observer.current = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting && hasMore && !isSearchMode) {
                setCurrentPage(prevPage => prevPage + 1)
            }
        })
        
        if (node) observer.current.observe(node)
    }, [loadingMore, hasMore, isSearchMode])

    const getProducts = async (keyword = '', page = 1, isNewSearch = false) => {
        try {
            if (page === 1) {
                setLoading(true)
            } else {
                setLoadingMore(true)
            }

            let link = `${import.meta.env.VITE_API}/product?keyword=${keyword}&page=${page}&limit=9`

            let res = await axios.get(link)
            console.log('API Response:', res.data)
            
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
            console.error('Error fetching products:', error)
            setLoading(false)
            setLoadingMore(false)
        }
    }

    const searchProducts = async (keyword) => {
        try {
            setLoading(true)
            setIsSearchMode(true)
            
            const { data } = await axios.get(`${import.meta.env.VITE_API}/search/${keyword}`)
            console.log('Search Results:', data)
            
            setProducts(data)
            setHasMore(false) 
            setLoading(false)
        } catch (error) {
            console.error('Error searching products:', error)
            setProducts([])
            setLoading(false)
        }
    }

    // Initial load or search
    useEffect(() => {
        setLoading(true)
        setTimeout(() => {
            setProducts([])
            setCurrentPage(1)
            setHasMore(true)
            
            if (keyword) {
                // Search mode
                searchProducts(keyword)
            } else {
                // Normal mode - load all products with pagination
                setIsSearchMode(false)
                getProducts('', 1, true)
            }
        }, 500);
    }, [keyword]);

    // Load more products when page changes 
    useEffect(() => {
        if (currentPage > 1 && !isSearchMode) {
            getProducts('', currentPage, false)
        }
    }, [currentPage, isSearchMode]);
    
    return (
        <>
            <MetaData title={keyword ? `Search: ${keyword} | XMKT Reads` : 'XMKT Reads | XMKT Book Store'} />
            {loading && currentPage === 1 ? <Loader /> : (
                <>
                    <section className="hero-section modern-ocean-hero">
                        <div className="hero-background-pattern"></div>
                        <div className="liquid-background">
                            <div className="liquid-blob blob-1"></div>
                            <div className="liquid-blob blob-2"></div>
                            <div className="liquid-blob blob-3"></div>
                        </div>
                        
                        <div className="hero-container">
                            <div className="hero-content-grid">
                                <div className="hero-main-content">
                                    <div className="social-connect">
                                        <FaFacebookSquare className="social-icon" />
                                        <FaInstagram className="social-icon" />
                                        <FaTwitterSquare className="social-icon" />
                                    </div>
                                    
                                    <div className="title-wrapper">
                                        <span className="super-text">Welcome to</span>
                                        <h1 className="massive-title">
                                            {keyword ? (
                                                <>SEARCH<br />RESULTS</>
                                            ) : (
                                                <>XMKT<br />READS</>
                                            )}
                                        </h1>
                                        <div className="title-accent-line"></div>
                                    </div>
                                    
                                    <p className="tagline">
                                        {keyword 
                                            ? `Exploring results for "${keyword}"` 
                                            : 'Dive into a world of curated books, exclusive manga, and literary treasures'}
                                    </p>
                                    
                                    {!keyword && (
                                        <>
                                            <div className="features-showcase">
                                                <div className="feature-card">
                                                    <div className="feature-icon-wrapper">
                                                        <FaStar className="feature-icon" />
                                                    </div>
                                                    <div className="feature-text">
                                                        <h4>Authentic</h4>
                                                        <p>Verified Items</p>
                                                    </div>
                                                </div>
                                                
                                                <div className="feature-card">
                                                    <div className="feature-icon-wrapper">
                                                        <FaTrophy className="feature-icon" />
                                                    </div>
                                                    <div className="feature-text">
                                                        <h4>Exclusive</h4>
                                                        <p>Limited Editions</p>
                                                    </div>
                                                </div>
                                                
                                                <div className="feature-card">
                                                    <div className="feature-icon-wrapper">
                                                        <FaBook className="feature-icon" />
                                                    </div>
                                                    <div className="feature-text">
                                                        <h4>Curated</h4>
                                                        <p>Quality Selection</p>
                                                    </div>
                                                </div>
                                            </div>
                                            
                                            <button className="explore-button">
                                                <span>Explore Collection</span>
                                                <div className="button-glow"></div>
                                            </button>
                                        </>
                                    )}
                                </div>
                                
                                <div className="hero-visual">
                                    <div className="floating-card card-1">
                                        <img src="/images/book.jpg" alt="Featured Book" className="card-image" />
                                        <div className="card-shine"></div>
                                    </div>
                                    <div className="floating-card card-2">
                                        <div className="card-shine"></div>
                                    </div>
                                    <div className="floating-card card-3">
                                        <div className="card-shine"></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <div className="wave-divider">
                            <svg viewBox="0 0 1200 120" preserveAspectRatio="none">
                                <path d="M0,0V46.29c47.79,22.2,103.59,32.17,158,28,70.36-5.37,136.33-33.31,206.8-37.5C438.64,32.43,512.34,53.67,583,72.05c69.27,18,138.3,24.88,209.4,13.08,36.15-6,69.85-17.84,104.45-29.34C989.49,25,1113-14.29,1200,52.47V0Z" 
                                      fill="#023E8A" opacity="0.3"></path>
                                <path d="M0,0V15.81C13,36.92,27.64,56.86,47.69,72.05,99.41,111.27,165,111,224.58,91.58c31.15-10.15,60.09-26.07,89.67-39.8,40.92-19,84.73-46,130.83-49.67,36.26-2.85,70.9,9.42,98.6,31.56,31.77,25.39,62.32,62,103.63,73,40.44,10.79,81.35-6.69,119.13-24.28s75.16-39,116.92-43.05c59.73-5.85,113.28,22.88,168.9,38.84,30.2,8.66,59,6.17,87.09-7.5,22.43-10.89,48-26.93,60.65-49.24V0Z" 
                                      fill="#023E8A" opacity="0.5"></path>
                                <path d="M0,0V5.63C149.93,59,314.09,71.32,475.83,42.57c43-7.64,84.23-20.12,127.61-26.46,59-8.63,112.48,12.24,165.56,35.4C827.93,77.22,886,95.24,951.2,90c86.53-7,172.46-45.71,248.8-84.81V0Z" 
                                      fill="#023E8A"></path>
                            </svg>
                        </div>
                    </section>
                    
                    <section className='products-section'>
                        <div className="products-container">
                            <div className="section-heading">
                                <div className="heading-content">
                                    <span className="section-label">
                                        {keyword ? 'Search Results' : 'Our Collection'}
                                    </span>
                                    <h2 className="section-title">
                                        {keyword ? `Found ${products.length} Products` : 'Discover Your Next Adventure'}
                                    </h2>
                                    <p className="section-description">
                                        {keyword 
                                            ? `Showing results matching "${keyword}"` 
                                            : 'Handpicked selections from bestsellers to hidden gems'}
                                    </p>
                                </div>
                            </div>
                            
                            <div className="products-grid">
    {products && products.length > 0 ? (
        products.map((product, index) => (
            <Product 
                key={product._id}
                product={product}
                lastProductRef={!isSearchMode && products.length === index + 3 ? lastProductRef : null}
            />
        ))
    ) : (
        <div className="no-results">
            <div className="no-results-icon">
                <FaBook />
            </div>
            <h3>No Products Found</h3>
            <p>
                {keyword 
                    ? `We couldn't find anything matching "${keyword}". Try a different search term.` 
                    : 'No products available at the moment.'}
            </p>
        </div>
    )}

    {loadingMore && !isSearchMode && (
        <>
            <Skeleton variant="rounded" width="100%" height={420} 
                sx={{ bgcolor: 'rgba(0, 119, 182, 0.1)', borderRadius: '16px' }} />
            <Skeleton variant="rounded" width="100%" height={420} 
                sx={{ bgcolor: 'rgba(0, 119, 182, 0.1)', borderRadius: '16px' }} />
            <Skeleton variant="rounded" width="100%" height={420} 
                sx={{ bgcolor: 'rgba(0, 119, 182, 0.1)', borderRadius: '16px' }} />
        </>
    )}
</div>
</div>
</section>

<style>{`
    @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800;900&family=Space+Grotesk:wght@400;500;600;700&display=swap');

    /* Modern Minimalist Hero */
    .modern-ocean-hero {
        min-height: 100vh;
        background: linear-gradient(180deg, #CAF0F8 0%, #ADE8F4 50%, #90E0EF 100%);
        position: relative;
        overflow: hidden;
        display: flex;
        align-items: center;
        padding: 120px 0 80px;
        font-family: 'Space Grotesk', sans-serif;
    }

    .hero-background-pattern {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background-image: 
            radial-gradient(circle at 15% 20%, rgba(3, 4, 94, 0.03) 0%, transparent 40%),
            radial-gradient(circle at 85% 80%, rgba(0, 119, 182, 0.04) 0%, transparent 40%);
        pointer-events: none;
    }

    /* Geometric Shapes Animation */
    .liquid-background {
        position: absolute;
        width: 100%;
        height: 100%;
        top: 0;
        left: 0;
        overflow: hidden;
        pointer-events: none;
        opacity: 0.6;
    }

    .liquid-blob {
        position: absolute;
        border-radius: 50%;
        background: radial-gradient(circle, rgba(0, 119, 182, 0.12), transparent 70%);
        animation: floatShape 25s ease-in-out infinite;
    }

    .blob-1 {
        width: 600px;
        height: 600px;
        top: -15%;
        right: -10%;
        animation-delay: 0s;
    }

    .blob-2 {
        width: 450px;
        height: 450px;
        bottom: -15%;
        left: -8%;
        animation-delay: -8s;
    }

    .blob-3 {
        width: 350px;
        height: 350px;
        top: 50%;
        left: 50%;
        animation-delay: -16s;
    }

    @keyframes floatShape {
        0%, 100% {
            transform: translate(0, 0) scale(1);
            opacity: 0.6;
        }
        33% {
            transform: translate(30px, -30px) scale(1.1);
            opacity: 0.4;
        }
        66% {
            transform: translate(-20px, 20px) scale(0.95);
            opacity: 0.5;
        }
    }

    .hero-container {
        max-width: 1600px;
        margin: 0 auto;
        padding: 0 4rem;
        width: 100%;
        position: relative;
        z-index: 10;
    }

    .hero-content-grid {
        display: grid;
        grid-template-columns: 55% 45%;
        gap: 6rem;
        align-items: center;
    }

    .hero-main-content {
        animation: slideInLeft 0.8s cubic-bezier(0.16, 1, 0.3, 1);
    }

    @keyframes slideInLeft {
        from {
            opacity: 0;
            transform: translateX(-60px);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }

    .social-connect {
        display: flex;
        gap: 1.5rem;
        margin-bottom: 3rem;
    }

    .social-icon {
        width: 48px;
        height: 48px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.4rem;
        color: #0077B6;
        background: white;
        border-radius: 12px;
        cursor: pointer;
        transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
        box-shadow: 0 4px 15px rgba(0, 119, 182, 0.1);
    }

    .social-icon:hover {
        background: linear-gradient(135deg, #0077B6, #00B4D8);
        color: white;
        transform: translateY(-5px);
        box-shadow: 0 8px 25px rgba(0, 119, 182, 0.25);
    }

    .title-wrapper {
        margin-bottom: 2.5rem;
    }

    .super-text {
        display: inline-block;
        color: #0077B6;
        font-size: 0.85rem;
        text-transform: uppercase;
        letter-spacing: 3px;
        font-weight: 700;
        margin-bottom: 1.5rem;
        padding: 0.6rem 1.5rem;
        background: white;
        border-radius: 50px;
        box-shadow: 0 2px 10px rgba(0, 119, 182, 0.1);
        animation: fadeInDown 0.8s ease-out 0.2s both;
    }

    @keyframes fadeInDown {
        from {
            opacity: 0;
            transform: translateY(-20px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }

    .massive-title {
        font-family: 'Poppins', sans-serif;
        font-size: 7rem;
        font-weight: 900;
        line-height: 1;
        color: #03045E;
        margin: 0 0 1.5rem 0;
        letter-spacing: -4px;
        animation: fadeInUp 0.8s ease-out 0.3s both;
    }

    @keyframes fadeInUp {
        from {
            opacity: 0;
            transform: translateY(30px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }

    .title-accent-line {
        width: 180px;
        height: 8px;
        background: linear-gradient(90deg, #0077B6 0%, #00B4D8 50%, transparent 100%);
        margin-bottom: 2rem;
        border-radius: 10px;
        animation: expandWidth 1s ease-out 0.6s both;
    }

    @keyframes expandWidth {
        from {
            width: 0;
            opacity: 0;
        }
        to {
            width: 180px;
            opacity: 1;
        }
    }

    .tagline {
        font-family: 'Space Grotesk', sans-serif;
        font-size: 1.35rem;
        color: #023E8A;
        line-height: 1.7;
        max-width: 580px;
        margin-bottom: 3.5rem;
        font-weight: 400;
        animation: fadeIn 0.8s ease-out 0.7s both;
    }

    @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
    }

    .features-showcase {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 1.25rem;
        margin-bottom: 3.5rem;
    }

    .feature-card {
        background: white;
        border-radius: 20px;
        padding: 2rem;
        transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
        animation: fadeInUp 0.8s ease-out calc(0.9s + var(--delay)) both;
        box-shadow: 0 4px 20px rgba(0, 119, 182, 0.08);
        border: 2px solid transparent;
    }

    .feature-card:nth-child(1) { --delay: 0s; }
    .feature-card:nth-child(2) { --delay: 0.1s; }
    .feature-card:nth-child(3) { --delay: 0.2s; }
    .feature-card:nth-child(4) { --delay: 0.3s; }

    .feature-card:hover {
        border-color: #48CAE4;
        transform: translateY(-8px);
        box-shadow: 0 12px 35px rgba(0, 119, 182, 0.2);
    }

    .feature-icon-wrapper {
        width: 56px;
        height: 56px;
        background: linear-gradient(135deg, #0077B6, #00B4D8);
        border-radius: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 1.25rem;
        box-shadow: 0 4px 15px rgba(0, 119, 182, 0.25);
    }

    .feature-icon {
        font-size: 1.6rem;
        color: white;
    }

    .feature-text h4 {
        font-family: 'Poppins', sans-serif;
        color: #03045E;
        font-size: 1.15rem;
        font-weight: 700;
        margin: 0 0 0.5rem 0;
    }

    .feature-text p {
        font-family: 'Space Grotesk', sans-serif;
        color: #0096C7;
        font-size: 0.95rem;
        margin: 0;
        line-height: 1.5;
    }

    .explore-button {
        font-family: 'Poppins', sans-serif;
        position: relative;
        background: linear-gradient(135deg, #0077B6 0%, #00B4D8 100%);
        color: white;
        border: none;
        padding: 1.4rem 3.5rem;
        font-size: 1.05rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 1.5px;
        border-radius: 60px;
        cursor: pointer;
        overflow: hidden;
        box-shadow: 0 8px 30px rgba(0, 119, 182, 0.35);
        transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
        animation: fadeInUp 0.8s ease-out 1.3s both;
    }

    .explore-button:hover {
        transform: translateY(-3px) scale(1.02);
        box-shadow: 0 12px 40px rgba(0, 180, 216, 0.5);
    }

    .button-glow {
        position: absolute;
        top: 0;
        left: -100%;
        width: 100%;
        height: 100%;
        background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
        transition: left 0.5s ease;
    }

    .explore-button:hover .button-glow {
        left: 100%;
    }

    /* Hero Visual - Stacked Cards */
    .hero-visual {
        position: relative;
        height: 650px;
        animation: slideInRight 0.8s cubic-bezier(0.16, 1, 0.3, 1);
    }

    @keyframes slideInRight {
        from {
            opacity: 0;
            transform: translateX(60px);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }

    .floating-card {
        position: absolute;
        background: white;
        border-radius: 24px;
        overflow: hidden;
        box-shadow: 0 25px 70px rgba(3, 4, 94, 0.15);
        border: 3px solid #CAF0F8;
    }

    .card-image {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
    }

    .card-1 {
        width: 320px;
        height: 450px;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%) rotate(-6deg);
        animation: hoverFloat 4s ease-in-out infinite;
        z-index: 3;
    }

    .card-2 {
        width: 300px;
        height: 420px;
        top: 48%;
        left: 45%;
        transform: translate(-50%, -50%) rotate(-12deg);
        animation: hoverFloat 4s ease-in-out infinite -1.3s;
        opacity: 0.85;
        z-index: 2;
    }

    .card-3 {
        width: 280px;
        height: 390px;
        top: 52%;
        left: 55%;
        transform: translate(-50%, -50%) rotate(8deg);
        animation: hoverFloat 4s ease-in-out infinite -2.6s;
        opacity: 0.7;
        z-index: 1;
    }

    @keyframes hoverFloat {
        0%, 100% {
            transform: translate(-50%, -50%) translateY(0) rotate(var(--rotation));
        }
        50% {
            transform: translate(-50%, -50%) translateY(-15px) rotate(calc(var(--rotation) + 3deg));
        }
    }

    .card-1 { --rotation: -6deg; }
    .card-2 { --rotation: -12deg; }
    .card-3 { --rotation: 8deg; }

    .card-shine {
        position: absolute;
        top: -50%;
        left: -50%;
        width: 200%;
        height: 200%;
        background: linear-gradient(45deg, transparent 30%, rgba(0, 180, 216, 0.08) 50%, transparent 70%);
        animation: shineMove 4s ease-in-out infinite;
    }

    @keyframes shineMove {
        0%, 100% { transform: translateX(-100%) translateY(-100%) rotate(0deg); }
        50% { transform: translateX(100%) translateY(100%) rotate(180deg); }
    }

    /* Wave Divider */
    .wave-divider {
        position: absolute;
        bottom: -2px;
        left: 0;
        width: 100%;
        overflow: hidden;
        line-height: 0;
    }

    .wave-divider svg {
        position: relative;
        display: block;
        width: calc(100% + 1.3px);
        height: 80px;
    }

    /* Products Section */
    .products-section {
        background: linear-gradient(180deg, #03045E 0%, #023E8A 100%);
        padding: 8rem 0;
        min-height: 100vh;
        font-family: 'Space Grotesk', sans-serif;
    }

    .products-container {
        max-width: 1600px;
        margin: 0 auto;
        padding: 0 4rem;
    }

    .section-heading {
        text-align: center;
        margin-bottom: 6rem;
    }

    .section-label {
        font-family: 'Poppins', sans-serif;
        display: inline-block;
        color: #90E0EF;
        font-size: 0.8rem;
        text-transform: uppercase;
        letter-spacing: 4px;
        font-weight: 700;
        margin-bottom: 1.5rem;
        padding: 0.7rem 2rem;
        background: rgba(0, 180, 216, 0.15);
        border-radius: 50px;
        border: 2px solid rgba(72, 202, 228, 0.3);
    }

    .section-title {
        font-family: 'Poppins', sans-serif;
        font-size: 4.5rem;
        font-weight: 900;
        color: #CAF0F8;
        margin: 1.5rem 0;
        letter-spacing: -2px;
        line-height: 1.1;
    }

    .section-description {
        font-family: 'Space Grotesk', sans-serif;
        font-size: 1.3rem;
        color: #ADE8F4;
        max-width: 700px;
        margin: 0 auto;
        line-height: 1.7;
        font-weight: 400;
    }

    .products-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
        gap: 2.5rem;
    }

    .no-results {
        grid-column: 1 / -1;
        text-align: center;
        padding: 6rem 2rem;
        background: rgba(0, 119, 182, 0.1);
        border-radius: 30px;
        border: 2px dashed rgba(144, 224, 239, 0.3);
    }

    .no-results-icon {
        font-size: 6rem;
        color: #48CAE4;
        margin-bottom: 2.5rem;
        opacity: 0.6;
    }

    .no-results h3 {
        font-family: 'Poppins', sans-serif;
        color: #CAF0F8;
        font-size: 2.5rem;
        font-weight: 800;
        margin-bottom: 1.5rem;
    }

    .no-results p {
        font-family: 'Space Grotesk', sans-serif;
        color: #90E0EF;
        font-size: 1.2rem;
        max-width: 550px;
        margin: 0 auto;
        line-height: 1.6;
    }

    /* Responsive Design */
    @media (max-width: 1400px) {
        .hero-content-grid {
            gap: 4rem;
        }
        
        .massive-title {
            font-size: 5.5rem;
        }
    }

    @media (max-width: 1024px) {
        .hero-content-grid {
            grid-template-columns: 1fr;
            gap: 4rem;
        }

        .hero-visual {
            height: 500px;
        }

        .massive-title {
            font-size: 5rem;
        }

        .features-showcase {
            grid-template-columns: 1fr 1fr;
        }

        .section-title {
            font-size: 3.5rem;
        }
    }

    @media (max-width: 768px) {
        .hero-container,
        .products-container {
            padding: 0 2rem;
        }

        .massive-title {
            font-size: 3.5rem;
            letter-spacing: -2px;
        }

        .tagline {
            font-size: 1.15rem;
        }

        .features-showcase {
            grid-template-columns: 1fr;
        }

        .section-title {
            font-size: 2.8rem;
        }

        .section-description {
            font-size: 1.1rem;
        }

        .products-grid {
            grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
            gap: 2rem;
        }

        .explore-button {
            padding: 1.2rem 2.5rem;
            font-size: 0.95rem;
        }
    }

    @media (max-width: 480px) {
        .massive-title {
            font-size: 2.5rem;
        }

        .hero-visual {
            height: 350px;
        }

        .floating-card {
            display: none;
        }

        .card-1 {
            display: block;
            width: 90%;
            max-width: 280px;
            height: auto;
            aspect-ratio: 2/3;
        }

        .section-title {
            font-size: 2.2rem;
        }

        .section-description {
            font-size: 1rem;
        }

        .products-grid {
            grid-template-columns: 1fr;
            gap: 1.5rem;
        }

        .explore-button {
            padding: 1.1rem 2rem;
            font-size: 0.9rem;
            letter-spacing: 1px;
        }

        .social-icon {
            width: 42px;
            height: 42px;
            font-size: 1.2rem;
        }
    }
`}</style>
</>
)}
</>
)
}

export default Home