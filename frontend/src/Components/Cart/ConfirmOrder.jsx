import React, { Fragment, useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import MetaData from '../Layout/MetaData'
import CheckoutSteps from './CheckoutSteps'
import { getToken } from '../Utils/helpers'
import { toast } from 'react-toastify'
import axios from 'axios'
import '../../Styles/confirm-order-premium.css'

const ConfirmOrder = ({cartItems, shippingInfo}) => {
    const [user, setUser] = useState(null)
    const [orderConfirmed, setOrderConfirmed] = useState(false)
    let navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        if (orderConfirmed || location.state?.fromSuccess || location.state?.fromPayment) {
            return;
        }

        const fetchUserProfile = async () => {
            try {
                const token = getToken()
                
                if (!token) {
                    toast.error('Please login to continue')
                    navigate('/login')
                    return
                }

                const config = {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                }

                const { data } = await axios.get(`${import.meta.env.VITE_API}/me`, config)
                
                if (data.success && data.user) {
                    setUser(data.user)
                } else {
                    toast.error('Please login to continue')
                    navigate('/login')
                }
            } catch (error) {
                console.error('Error fetching user:', error)
                toast.error('Please login to continue')
                navigate('/login')
            }
        }

        fetchUserProfile()

        // Validate cart and shipping info
        if (!cartItems || cartItems.length === 0) {
            toast.error('Your cart is empty')
            navigate('/cart')
            return
        }

        if (!shippingInfo || !shippingInfo.address) {
            toast.error('Please add shipping information')
            navigate('/shipping')
            return
        }
    }, [cartItems, shippingInfo, navigate, orderConfirmed, location])

    // Calculate Order Prices
    const itemsPrice = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0)
    const shippingPrice = itemsPrice > 5000 ? 0 : 150 // Free shipping over ₱5000
    const taxPrice = Number((0.12 * itemsPrice).toFixed(2)) // 12% VAT
    const totalPrice = (itemsPrice + shippingPrice + taxPrice).toFixed(2)

    const processToPayment = () => {
        const data = {
            itemsPrice: Number(itemsPrice.toFixed(2)),
            shippingPrice,
            taxPrice,
            totalPrice: Number(totalPrice)
        }

        sessionStorage.setItem('orderInfo', JSON.stringify(data))
        setOrderConfirmed(true) 
        navigate('/payment', { state: { fromConfirm: true } })
    }

    const getUserFullName = () => {
        if (!user) return 'Guest'
        
        if (user.first_name && user.last_name) {
            return `${user.first_name} ${user.last_name}`.trim()
        }
        
        if (user.first_name) {
            return user.first_name
        }
        
        if (user.name) {
            return user.name
        }
        
        return user.email || 'Guest'
    }

    return (
        <Fragment>
            <MetaData title={'Confirm Order'} />
            <CheckoutSteps shipping confirmOrder />
            
            <div className="confirm-order-container">
                <div className="confirm-order-wrapper">
                    {/* Left Column - Order Details */}
                    <div>
                        {/* Shipping Information */}
                        <div className="confirm-card">
                            <div className="confirm-card-header">
                                <span className="confirm-card-icon">🚚</span>
                                <h2 className="confirm-card-title">Shipping Information</h2>
                            </div>

                            {user && (
                                <>
                                    <div className="shipping-info-group">
                                        <label className="shipping-info-label">Name</label>
                                        <p className="shipping-info-value">
                                            {getUserFullName()}
                                        </p>
                                    </div>

                                    <div className="shipping-info-group">
                                        <label className="shipping-info-label">Email</label>
                                        <p className="shipping-info-value">
                                            {user.email}
                                        </p>
                                    </div>
                                </>
                            )}

                            <div className="shipping-info-group">
                                <label className="shipping-info-label">📱 Phone</label>
                                <p className="shipping-info-value">
                                    {shippingInfo.phoneNo}
                                </p>
                            </div>

                            <div className="shipping-info-group">
                                <label className="shipping-info-label">📍 Address</label>
                                <p className="shipping-info-value">
                                    {`${shippingInfo.address}, ${shippingInfo.city}, ${shippingInfo.postalCode}, ${shippingInfo.country}`}
                                </p>
                            </div>
                        </div>

                        {/* Order Items */}
                        <div className="confirm-card" style={{ marginTop: '1.5rem' }}>
                            <div className="confirm-card-header">
                                <span className="confirm-card-icon">🛒</span>
                                <h2 className="confirm-card-title">Order Items</h2>
                                <span className="confirm-card-badge">{cartItems.length}</span>
                            </div>

                            <div className="confirm-items-list">
                                {cartItems.map((item) => (
                                    <div key={item.product} className="confirm-item-card">
                                        <div className="confirm-item-image">
                                            <img src={item.image} alt={item.name} />
                                        </div>
                                        
                                        <div className="confirm-item-details">
                                            <Link to={`/product/${item.product}`} className="confirm-item-name">
                                                {item.name}
                                            </Link>
                                            
                                            <p className="confirm-item-qty">
                                                {item.quantity} × ₱{item.price.toFixed(2)}
                                            </p>
                                        </div>

                                        <div className="confirm-item-total">
                                            ₱{(item.quantity * item.price).toFixed(2)}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Right Column - Order Summary */}
                    <div className="confirm-summary-card">
                        {/* Order Summary Card */}
                        <div className="confirm-card">
                            <div className="confirm-card-header">
                                <span className="confirm-card-icon">💰</span>
                                <h2 className="confirm-card-title">Order Summary</h2>
                            </div>

                            {/* Price Breakdown */}
                            <div className="summary-row">
                                <span className="summary-row-label">Subtotal:</span>
                                <span className="summary-row-value">₱{itemsPrice.toFixed(2)}</span>
                            </div>

                            <div className="summary-row">
                                <span className="summary-row-label">Shipping:</span>
                                <span className="summary-row-value" style={{
                                    color: shippingPrice === 0 ? '#10b981' : 'var(--confirm-dark)'
                                }}>
                                    {shippingPrice === 0 ? 'FREE' : `₱${shippingPrice.toFixed(2)}`}
                                </span>
                            </div>

                            {/* Free Shipping Alert */}
                            {shippingPrice === 0 && (
                                <div className="confirm-alert confirm-alert-success">
                                    <span className="confirm-alert-icon">✅</span>
                                    You've qualified for free shipping!
                                </div>
                            )}

                            {/* Almost Free Shipping Alert */}
                            {shippingPrice > 0 && itemsPrice < 5000 && (
                                <div className="confirm-alert confirm-alert-info">
                                    <span className="confirm-alert-icon">ℹ️</span>
                                    Add ₱{(5000 - itemsPrice).toFixed(2)} more for free shipping
                                </div>
                            )}

                            <div className="summary-row">
                                <span className="summary-row-label">Tax (12% VAT):</span>
                                <span className="summary-row-value">₱{taxPrice}</span>
                            </div>

                            <div className="summary-divider"></div>

                            {/* Total */}
                            <div className="summary-row summary-row-total">
                                <span className="summary-row-label">Total:</span>
                                <span className="summary-row-value summary-total-price">₱{totalPrice}</span>
                            </div>

                            {/* Buttons */}
                            <button className="confirm-btn confirm-btn-primary" onClick={processToPayment}>
                                <span>🔒</span>
                                Proceed to Payment
                            </button>

                            <Link to="/cart" className="confirm-btn confirm-btn-secondary" style={{ textDecoration: 'none' }}>
                                <span>⬅️</span>
                                Back to Cart
                            </Link>

                            {/* Security Badge */}
                            <div className="confirm-security-badge">
                                <span>🛡️</span>
                                <span>Your information is secure</span>
                            </div>
                        </div>

                        {/* Additional Info Card */}
                        <div className="confirm-card" style={{ marginTop: '1.5rem' }}>
                            <div className="confirm-info-box">
                                <div className="confirm-info-item">
                                    <span className="confirm-info-icon">🚚</span>
                                    <span>Estimated delivery: 3-5 business days</span>
                                </div>

                                <div className="confirm-info-item">
                                    <span className="confirm-info-icon">↩️</span>
                                    <span>30-day return policy</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Fragment>
    )
}

export default ConfirmOrder