import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import MetaData from '../Layout/MetaData'
import Loader from '../Layout/Loader'
import axios from 'axios'
import { toast } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import '../../Styles/order-details-premium.css'
import { getToken } from '../Utils/helpers'
import {
    Box,
    Container,
    Card,
    CardContent,
    Typography,
    Grid,
    Button,
    Chip,
    Divider,
    Avatar,
    Paper
} from '@mui/material'
import {
    ArrowBack,
    ShoppingCart,
    CreditCard,
    LocalShipping,
    Receipt,
    CheckCircle,
    Cancel,
    Phone,
    LocationOn
} from '@mui/icons-material'

const OrderDetails = () => {
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [order, setOrder] = useState({})

    const { shippingInfo, orderItems, paymentInfo, user, totalPrice, orderStatus } = order
    let { id } = useParams()

    const getOrderDetails = async (id) => {
        try {
            const config = {
                headers: {
                    'Authorization': `Bearer ${getToken()}`
                }
            }

            const { data } = await axios.get(`${import.meta.env.VITE_API}/order/${id}`, config)
            setOrder(data.order)
            setLoading(false)
        } catch (error) {
            setError(error.response?.data?.message || 'Failed to fetch order details')
            setLoading(false)
        }
    }

    useEffect(() => {
        getOrderDetails(id)

        if (error) {
            toast.error(error, {
                position: 'bottom-right'
            })
        }
    }, [error, id])

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })
    }

    const getStatusColor = (status) => {
        switch(status) {
            case 'Delivered':
                return 'success'
            case 'Processing':
                return 'warning'
            case 'Shipped':
                return 'info'
            default:
                return 'default'
        }
    }

    const isPaid = paymentInfo && paymentInfo.status === 'succeeded'

    return (
        <>
            <MetaData title={'Order Details'} />

            {loading ? (
                <Loader />
            ) : (
                <Container maxWidth="xl" sx={{ mt: { xs: 12, md: 15 }, mb: 6, px: { xs: 2, sm: 3, md: 4 } }} className="order-details-container">
                    {/* Header Section */}
                    <Box mb={5}>
                        <Button
                            component={Link}
                            to="/orders/me"
                            startIcon={<ArrowBack />}
                            className="order-details-back-btn"
                            variant="contained"
                        >
                            Back to Orders
                        </Button>
                        
                        <Box className="order-details-header">
                            <Box>
                                <Typography variant="h4" className="order-details-title">
                                    Order Details
                                </Typography>
                                <Typography variant="body2" className="order-details-info">
                                    Order ID: #{order._id}
                                </Typography>
                                {order.createdAt && (
                                    <Typography variant="caption" className="order-details-info" sx={{ display: 'block' }}>
                                        Placed on: {formatDate(order.createdAt)}
                                    </Typography>
                                )}
                            </Box>
                            
                            <Chip
                                label={orderStatus}
                                color={getStatusColor(orderStatus)}
                                className="order-details-status-chip"
                            />
                        </Box>
                    </Box>

                    <Grid container spacing={4}>
                        {/* Left Column - Order Items */}
                        <Grid item xs={12} lg={8}>
                            <Card className="order-details-card">
                                <CardContent sx={{ p: 4 }}>
                                    <Box className="order-details-card-header">
                                        <ShoppingCart className="order-details-card-icon" />
                                        <Typography variant="h5" className="order-details-card-title">
                                            Order Items ({orderItems && orderItems.length})
                                        </Typography>
                                    </Box>

                                    {orderItems && orderItems.map(item => (
                                        <Box
                                            key={item.product}
                                            className="order-details-item"
                                        >
                                            <img
                                                src={item.image}
                                                alt={item.name}
                                                className="order-details-item-image"
                                            />
                                            
                                            <Box flex={1} minWidth={0}>
                                                <Link
                                                    to={`/product/${item.product}`}
                                                    className="order-details-item-name"
                                                >
                                                    {item.name}
                                                </Link>
                                                <Typography variant="body1" className="order-details-item-qty">
                                                    Quantity: {item.quantity} × ₱{item.price.toFixed(2)}
                                                </Typography>
                                            </Box>
                                            
                                            <Typography className="order-details-item-total">
                                                ₱{(item.quantity * item.price).toFixed(2)}
                                            </Typography>
                                        </Box>
                                    ))}

                                    <Divider sx={{ my: 4, borderColor: '#90E0EF' }} />

                                    <Box className="order-details-total-section">
                                        <Typography className="order-details-total-label">
                                            Total Amount:
                                        </Typography>
                                        <Typography className="order-details-total-amount">
                                            ₱{totalPrice && totalPrice.toFixed(2)}
                                        </Typography>
                                    </Box>
                                </CardContent>
                            </Card>
                        </Grid>

                        {/* Right Column - Details */}
                        <Grid item xs={12} lg={4}>
                            {/* Payment Status Card */}
                            <Card className="order-details-card" sx={{ mb: 4 }}>
                                <CardContent sx={{ p: 4 }}>
                                    <Box className="order-details-card-header">
                                        <CreditCard className="order-details-card-icon" />
                                        <Typography variant="h6" className="order-details-card-title">
                                            Payment Status
                                        </Typography>
                                    </Box>
                                    
                                    <Box className={`order-details-payment-status ${isPaid ? 'order-details-payment-paid' : 'order-details-payment-unpaid'}`}>
                                        <Box display="flex" alignItems="center" justifyContent="center">
                                            {isPaid ? (
                                                <>
                                                    <CheckCircle className="order-details-payment-icon" sx={{ color: '#10b981' }} />
                                                    <Typography className="order-details-payment-text" sx={{ color: '#10b981' }}>
                                                        PAID
                                                    </Typography>
                                                </>
                                            ) : (
                                                <>
                                                    <Cancel className="order-details-payment-icon" sx={{ color: '#0077B6' }} />
                                                    <Typography className="order-details-payment-text" sx={{ color: '#0077B6' }}>
                                                        NOT PAID
                                                    </Typography>
                                                </>
                                            )}
                                        </Box>
                                    </Box>
                                    {paymentInfo && paymentInfo.id && (
                                        <Box className="order-details-info-box" sx={{ mt: 2 }}>
                                            <Typography className="order-details-info-label">
                                                Payment ID
                                            </Typography>
                                            <Typography variant="body2" className="order-details-info-value" sx={{ wordBreak: 'break-all' }}>
                                                {paymentInfo.id}
                                            </Typography>
                                        </Box>
                                    )}
                                </CardContent>
                            </Card>

                            {/* Shipping Info Card */}
                            <Card className="order-details-card" sx={{ mb: 4 }}>
                                <CardContent sx={{ p: 4 }}>
                                    <Box className="order-details-card-header">
                                        <LocalShipping className="order-details-card-icon" />
                                        <Typography variant="h6" className="order-details-card-title">
                                            Shipping Details
                                        </Typography>
                                    </Box>
                                    
                                    {user && (
                                        <Box className="order-details-info-box">
                                            <Typography className="order-details-info-label">
                                                NAME
                                            </Typography>
                                            <Typography className="order-details-info-value">
                                                {user.name}
                                            </Typography>
                                        </Box>
                                    )}
                                    
                                    {shippingInfo && shippingInfo.phoneNo && (
                                        <Box className="order-details-info-box">
                                            <Typography className="order-details-info-label">
                                                PHONE
                                            </Typography>
                                            <Box display="flex" alignItems="center">
                                                <Phone className="order-details-info-icon" />
                                                <Typography className="order-details-info-value">
                                                    {shippingInfo.phoneNo}
                                                </Typography>
                                            </Box>
                                        </Box>
                                    )}
                                    
                                    {shippingInfo && (
                                        <Box className="order-details-info-box" sx={{ mb: order.deliveredAt ? 2 : 0 }}>
                                            <Typography className="order-details-info-label">
                                                ADDRESS
                                            </Typography>
                                            <Box display="flex" alignItems="flex-start">
                                                <LocationOn className="order-details-info-icon" sx={{ mt: 0.2 }} />
                                                <Typography className="order-details-info-value" sx={{ lineHeight: 1.8 }}>
                                                    {shippingInfo.address}<br />
                                                    {shippingInfo.city}, {shippingInfo.postalCode}<br />
                                                    {shippingInfo.country}
                                                </Typography>
                                            </Box>
                                        </Box>
                                    )}

                                    {order.deliveredAt && (
                                        <>
                                            <Divider sx={{ my: 2, borderColor: '#90E0EF' }} />
                                            <Box className="order-details-delivered-box">
                                                <CheckCircle className="order-details-delivered-icon" />
                                                <Typography className="order-details-delivered-text">
                                                    Delivered on {formatDate(order.deliveredAt)}
                                                </Typography>
                                            </Box>
                                        </>
                                    )}
                                </CardContent>
                            </Card>

                            {/* Order Summary Card */}
                            <Card className="order-details-card">
                                <CardContent sx={{ p: 4 }}>
                                    <Box className="order-details-card-header" sx={{ mb: 3 }}>
                                        <Receipt className="order-details-card-icon" />
                                        <Typography variant="h6" className="order-details-card-title">
                                            Order Summary
                                        </Typography>
                                    </Box>
                                    
                                    <Box className="order-details-summary-box">
                                        {order.itemsPrice && (
                                            <Box className="order-details-summary-row">
                                                <Typography className="order-details-summary-label">Subtotal:</Typography>
                                                <Typography className="order-details-summary-value">
                                                    ₱{order.itemsPrice.toFixed(2)}
                                                </Typography>
                                            </Box>
                                        )}
                                        
                                        {order.shippingPrice !== undefined && (
                                            <Box className="order-details-summary-row">
                                                <Typography className="order-details-summary-label">Shipping:</Typography>
                                                <Typography className="order-details-summary-value">
                                                    ₱{order.shippingPrice.toFixed(2)}
                                                </Typography>
                                            </Box>
                                        )}
                                        
                                        {order.taxPrice && (
                                            <Box className="order-details-summary-row">
                                                <Typography className="order-details-summary-label">Tax:</Typography>
                                                <Typography className="order-details-summary-value">
                                                    ₱{order.taxPrice.toFixed(2)}
                                                </Typography>
                                            </Box>
                                        )}
                                        
                                        <Divider sx={{ my: 2.5, borderColor: '#90E0EF' }} />
                                        
                                        <Box className="order-details-summary-total-row">
                                            <Typography className="order-details-summary-total-label">
                                                Total:
                                            </Typography>
                                            <Typography className="order-details-summary-total-value">
                                                ₱{totalPrice && totalPrice.toFixed(2)}
                                            </Typography>
                                        </Box>
                                    </Box>
                                </CardContent>
                            </Card>
                        </Grid>
                    </Grid>
                </Container>
            )}
        </>
    )
}

export default OrderDetails