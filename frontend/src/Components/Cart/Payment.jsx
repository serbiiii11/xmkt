import React, { Fragment, useEffect, useState } from 'react'
import { useNavigate, useLocation } from "react-router-dom";
import MetaData from '../Layout/MetaData'
import CheckoutSteps from './CheckoutSteps'
import axios from 'axios';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { getToken } from '../Utils/helpers';
import '../../Styles/payment-premium.css'

const Payment = ({cartItems, shippingInfo, clearCart}) => {
    const [loading, setLoading] = useState(false)
    const [cardNumber, setCardNumber] = useState('')
    const [cardExpiry, setCardExpiry] = useState('')
    const [cardCVC, setCardCVC] = useState('')
    const [cardName, setCardName] = useState('')
    const [user, setUser] = useState(null)
    const [orderProcessed, setOrderProcessed] = useState(false)
    
    let navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        if (orderProcessed || location.state?.fromSuccess) {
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
                    // Pre-fill cardholder name with user's full name from database
                    const fullName = `${data.user.first_name || ''} ${data.user.last_name || ''}`.trim()
                    setCardName(fullName || data.user.name || '')
                }
            } catch (error) {
                console.error('Error fetching user:', error)
                toast.error('Please login to continue')
                navigate('/login')
            }
        }

        fetchUserProfile()

        // Check if cart is empty
        if (!cartItems || cartItems.length === 0) {
            toast.error('Your cart is empty')
            navigate('/cart')
            return
        }

        // Check if shipping info exists
        if (!shippingInfo || !shippingInfo.address) {
            toast.error('Please add shipping information')
            navigate('/shipping')
            return
        }
    }, [cartItems, shippingInfo, navigate, orderProcessed, location])

    const order = {
        orderItems: cartItems,
        shippingInfo
    }

    const orderInfo = JSON.parse(sessionStorage.getItem('orderInfo'));
    if (orderInfo) {
        order.itemsPrice = orderInfo.itemsPrice
        order.shippingPrice = orderInfo.shippingPrice
        order.taxPrice = orderInfo.taxPrice
        order.totalPrice = orderInfo.totalPrice
    }

    // Format card number with spaces (XXXX XXXX XXXX XXXX)
    const formatCardNumber = (value) => {
        const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '')
        const matches = v.match(/\d{4,16}/g)
        const match = (matches && matches[0]) || ''
        const parts = []

        for (let i = 0; i < match.length; i += 4) {
            parts.push(match.substring(i, i + 4))
        }

        if (parts.length) {
            return parts.join(' ')
        } else {
            return value
        }
    }

    // Format expiry date (MM/YY)
    const formatExpiry = (value) => {
        const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '')
        if (v.length >= 2) {
            return v.slice(0, 2) + '/' + v.slice(2, 4)
        }
        return v
    }

    const handleCardNumberChange = (e) => {
        const formatted = formatCardNumber(e.target.value)
        if (formatted.replace(/\s/g, '').length <= 16) {
            setCardNumber(formatted)
        }
    }

    const handleExpiryChange = (e) => {
        const formatted = formatExpiry(e.target.value)
        if (formatted.replace(/\//g, '').length <= 4) {
            setCardExpiry(formatted)
        }
    }

    const handleCVCChange = (e) => {
        const value = e.target.value.replace(/[^0-9]/gi, '')
        if (value.length <= 4) {
            setCardCVC(value)
        }
    }

    const validateCard = () => {
        const cardNum = cardNumber.replace(/\s/g, '')
        
        if (!cardName || cardName.trim().length < 3) {
            toast.error('Please enter a valid cardholder name')
            return false
        }

        if (cardNum.length !== 16) {
            toast.error('Card number must be 16 digits')
            return false
        }

        if (!cardExpiry || cardExpiry.length !== 5) {
            toast.error('Please enter a valid expiry date (MM/YY)')
            return false
        }

        const [month, year] = cardExpiry.split('/')
        const currentYear = new Date().getFullYear() % 100
        const currentMonth = new Date().getMonth() + 1

        if (parseInt(month) < 1 || parseInt(month) > 12) {
            toast.error('Invalid expiry month')
            return false
        }

        if (parseInt(year) < currentYear || (parseInt(year) === currentYear && parseInt(month) < currentMonth)) {
            toast.error('Card has expired')
            return false
        }

        if (cardCVC.length < 3) {
            toast.error('CVC must be 3 or 4 digits')
            return false
        }

        return true
    }

    const createOrder = async (order) => {
        try {
            setOrderProcessed(true)
            
            // Get and validate token
            const token = getToken()
            
            if (!token) {
                toast.error('Authentication token not found. Please login again.', {
                    position: "bottom-right"
                });
                navigate('/login')
                return
            }
            
            const config = {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            }
            
            const { data } = await axios.post(`${import.meta.env.VITE_API}/order/new`, order, config)
            
            setLoading(false)
            
            toast.success('Order placed successfully!', {
                position: "bottom-right"
            });
           
            // Clear cart 
            if (clearCart) {
                clearCart()
            }
            
            // Navigate to success page with state to prevent validation
            navigate('/success', { state: { fromPayment: true } })
    
        } catch (error) {
            setLoading(false)
            setOrderProcessed(false) // Reset if error occurs
            console.error('Order creation error:', error.response || error)
            
            if (error.response?.status === 401) {
                toast.error('Session expired. Please login again.', {
                    position: "bottom-right"
                });
                // Clear invalid token
                sessionStorage.removeItem('token')
                sessionStorage.removeItem('user')
                setTimeout(() => navigate('/login'), 1500)
            } else {
                toast.error(error.response?.data?.message || 'Failed to create order', {
                    position: "bottom-right"
                });
            }
        }
    }

    const submitHandler = async (e) => {
        e.preventDefault();
        
        if (!validateCard()) {
            return
        }

        setLoading(true)
        document.querySelector('#pay_btn').disabled = true;
        
        order.paymentInfo = {
            id: `pi_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            status: 'succeeded',
            cardLast4: cardNumber.slice(-4),
            cardBrand: 'visa'
        }
        
        await createOrder(order)
        
        // Re-enable button in case of error
        if (!orderProcessed) {
            document.querySelector('#pay_btn').disabled = false;
        }
    }

    return (
        <>
            <MetaData title={'Payment'} />
            <CheckoutSteps shipping confirmOrder payment />
            
            <div className="payment-container">
                <div className="payment-wrapper">
                    {/* Payment Form */}
                    <div className="payment-form-card">
                        <div className="payment-form-header">
                            <h2 className="payment-form-title">
                                <span className="payment-form-icon">💳</span>
                                Payment Details
                            </h2>
                        </div>

                        {user && (
                            <div className="payment-user-info">
                                <span className="payment-user-icon">👤</span>
                                <p className="payment-user-text">
                                    Paying as: <strong>{user.first_name} {user.last_name}</strong>
                                </p>
                            </div>
                        )}

                        <form onSubmit={submitHandler}>
                            {/* Cardholder Name */}
                            <div className="payment-form-group">
                                <label htmlFor="card_name_field" className="payment-form-label">
                                    <span className="payment-form-label-icon">👤</span>
                                    Cardholder Name
                                </label>
                                <input
                                    type="text"
                                    id="card_name_field"
                                    className="payment-form-input"
                                    value={cardName}
                                    onChange={(e) => setCardName(e.target.value)}
                                    placeholder="John Doe"
                                    required
                                />
                            </div>

                            {/* Card Number */}
                            <div className="payment-form-group">
                                <label htmlFor="card_num_field" className="payment-form-label">
                                    <span className="payment-form-label-icon">💳</span>
                                    Card Number
                                </label>
                                <input
                                    type="text"
                                    id="card_num_field"
                                    className="payment-form-input"
                                    value={cardNumber}
                                    onChange={handleCardNumberChange}
                                    placeholder="1234 5678 9012 3456"
                                    required
                                    style={{ letterSpacing: '1px' }}
                                />
                                <div className="payment-form-helper">
                                    Enter 16-digit card number
                                </div>
                            </div>

                            {/* Expiry & CVC Row */}
                            <div className="payment-form-row">
                                <div className="payment-form-col">
                                    <div className="payment-form-group">
                                        <label htmlFor="card_exp_field" className="payment-form-label">
                                            <span className="payment-form-label-icon">📅</span>
                                            Expiry Date
                                        </label>
                                        <input
                                            type="text"
                                            id="card_exp_field"
                                            className="payment-form-input"
                                            value={cardExpiry}
                                            onChange={handleExpiryChange}
                                            placeholder="MM/YY"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="payment-form-col">
                                    <div className="payment-form-group">
                                        <label htmlFor="card_cvc_field" className="payment-form-label">
                                            <span className="payment-form-label-icon">🔒</span>
                                            CVC
                                        </label>
                                        <input
                                            type="text"
                                            id="card_cvc_field"
                                            className="payment-form-input"
                                            value={cardCVC}
                                            onChange={handleCVCChange}
                                            placeholder="123"
                                            required
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Test Mode Alert */}
                            <div className="payment-alert payment-alert-warning">
                                <span className="payment-alert-icon">ℹ️</span>
                                <div>
                                    <strong>Test Mode:</strong> This is a demo payment. Use any valid card format.
                                </div>
                            </div>

                            {/* Submit Button */}
                            <button
                                id="pay_btn"
                                type="submit"
                                className="payment-submit-btn"
                                disabled={loading}
                            >
                                {loading ? (
                                    <>
                                        <span className="payment-btn-icon payment-btn-spinner">⏳</span>
                                        <span>Processing...</span>
                                    </>
                                ) : (
                                    <>
                                        <span className="payment-btn-icon">🔒</span>
                                        <span>Pay ₱{orderInfo && orderInfo.totalPrice.toFixed(2)}</span>
                                    </>
                                )}
                            </button>
                        </form>
                    </div>

                    {/* Order Summary Sidebar */}
                    <div className="payment-summary-card">
                        <h3 className="payment-summary-title">
                            <span className="payment-summary-icon">📋</span>
                            Order Summary
                        </h3>
                        
                        {/* Items List */}
                        <div className="payment-items-list">
                            {cartItems && cartItems.map((item, index) => (
                                <div key={index} className="payment-item">
                                    <img 
                                        src={item.image} 
                                        alt={item.name}
                                        className="payment-item-image"
                                    />
                                    <div className="payment-item-details">
                                        <p className="payment-item-name">{item.name}</p>
                                        <p className="payment-item-qty">Qty: {item.quantity}</p>
                                    </div>
                                    <div className="payment-item-price">
                                        ₱{(item.price * item.quantity).toFixed(2)}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Price Breakdown */}
                        {orderInfo && (
                            <>
                                <div className="payment-price-row">
                                    <span className="payment-price-label">Subtotal:</span>
                                    <span className="payment-price-value">₱{orderInfo.itemsPrice.toFixed(2)}</span>
                                </div>
                                <div className="payment-price-row">
                                    <span className="payment-price-label">Shipping:</span>
                                    <span className="payment-price-value">₱{orderInfo.shippingPrice.toFixed(2)}</span>
                                </div>
                                <div className="payment-price-row">
                                    <span className="payment-price-label">Tax:</span>
                                    <span className="payment-price-value">₱{orderInfo.taxPrice.toFixed(2)}</span>
                                </div>
                                <div className="payment-price-divider"></div>
                                <div className="payment-price-row payment-price-total">
                                    <span className="payment-price-label">Total:</span>
                                    <span className="payment-price-value payment-total-price">
                                        ₱{orderInfo.totalPrice.toFixed(2)}
                                    </span>
                                </div>
                            </>
                        )}

                        {/* Shipping Info */}
                        {shippingInfo && (
                            <div className="payment-shipping-section">
                                <h6 className="payment-shipping-title">📍 Shipping To:</h6>
                                <div className="payment-shipping-info">
                                    <p className="payment-shipping-line">{shippingInfo.address}</p>
                                    <p className="payment-shipping-line">{shippingInfo.city}, {shippingInfo.postalCode}</p>
                                    <p className="payment-shipping-line">{shippingInfo.country}</p>
                                    <p className="payment-shipping-line">
                                        <span className="payment-shipping-icon">📱</span>{shippingInfo.phoneNo}
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* Security Message */}
                        <div className="payment-security-msg">
                            <span className="payment-security-icon">🛡️</span>
                            <span>Your payment information is secure</span>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

export default Payment