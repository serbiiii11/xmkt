import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'
import MetaData from '../Layout/MetaData'
import '../../Styles/order-success-premium.css'

const OrderSuccess = ({ clearCart }) => {
    useEffect(() => {
        if (clearCart) {
            clearCart()
        }
    }, [clearCart]);

    return (
        <>
            <MetaData title={'Order Success'} />

            <div className="order-success-container">
                <div className="order-success-wrapper">
                    <div className="order-success-card">
                        {/* Success Badge */}
                        <div className="order-success-badge">✅</div>

                        {/* Content */}
                        <div className="order-success-content">
                            <h2 className="order-success-title">
                                Order Placed Successfully!
                            </h2>
                            <p className="order-success-message">
                                Thank you for your purchase! Your order has been <span className="order-success-highlight">confirmed</span> and is being processed.
                            </p>
                        </div>

                        {/* Details Box */}
                        <div className="order-success-details">
                            <div className="order-success-detail-item">
                                <span className="order-success-detail-icon">📦</span>
                                <span className="order-success-detail-text">
                                    <span className="order-success-detail-label">Status:</span>
                                    Order Confirmed
                                </span>
                            </div>
                            <div className="order-success-detail-item">
                                <span className="order-success-detail-icon">🚚</span>
                                <span className="order-success-detail-text">
                                    <span className="order-success-detail-label">Delivery:</span>
                                    3-5 business days
                                </span>
                            </div>
                            <div className="order-success-detail-item">
                                <span className="order-success-detail-icon">📧</span>
                                <span className="order-success-detail-text">
                                    <span className="order-success-detail-label">Confirmation:</span>
                                    Email sent to your inbox
                                </span>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="order-success-actions">
                            <Link to="/orders/me" className="order-success-btn order-success-btn-primary">
                                <span className="order-success-btn-icon">📋</span>
                                <span>View Your Orders</span>
                            </Link>
                            <Link to="/store" className="order-success-btn order-success-btn-secondary">
                                <span className="order-success-btn-icon">🛍️</span>
                                <span>Continue Shopping</span>
                            </Link>
                        </div>

                        {/* Footer Message */}
                        <div className="order-success-footer">
                            <span className="order-success-footer-icon">💬</span>
                            <span>Need help? Contact our support team</span>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

export default OrderSuccess