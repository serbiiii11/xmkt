import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import MetaData from '../Layout/MetaData'
import Loader from '../Layout/Loader'
import axios from 'axios'
import { toast } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import '../../Styles/orders-list-premium.css'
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
    Avatar,
    Paper,
    Divider,
    Tabs,
    Tab,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Rating,
    TextField,
    IconButton,
    ImageList,
    ImageListItem,
    ImageListItemBar
} from '@mui/material'
import {
    ShoppingBag,
    Visibility,
    ShoppingCart,
    LocationOn,
    CalendarToday,
    Inventory,
    LocalShipping,
    CheckCircle,
    Cancel,
    RateReview,
    Close,
    CloudUpload,
    Delete,
    RemoveRedEye
} from '@mui/icons-material'

const ListOrders = () => {
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [myOrdersList, setMyOrdersList] = useState([])
    const [myReviews, setMyReviews] = useState([])
    const [activeTab, setActiveTab] = useState(0)
    const [cancelDialogOpen, setCancelDialogOpen] = useState(false)
    const [orderToCancel, setOrderToCancel] = useState(null)
    const [reviewDialogOpen, setReviewDialogOpen] = useState(false)
    const [viewReviewDialogOpen, setViewReviewDialogOpen] = useState(false)
    const [selectedReview, setSelectedReview] = useState(null)
    const [reviewData, setReviewData] = useState({
        orderId: '',
        productId: '',
        productName: '',
        rating: 0,
        comment: '',
        images: []
    })
    const [imagePreview, setImagePreview] = useState([])

    const myOrders = async () => {
        try {
            const config = {
                headers: {
                    'Authorization': `Bearer ${getToken()}`
                }
            }
            const { data } = await axios.get(`${import.meta.env.VITE_API}/orders/me`, config)
            setMyOrdersList(data.orders)
            setLoading(false)
        } catch (error) {
            setError(error.response?.data?.message || 'Failed to fetch orders')
            setLoading(false)
        }
    }

        const fetchMyReviews = async () => {
        try {
            const config = {
                headers: {
                    'Authorization': `Bearer ${getToken()}`
                }
            }
            const { data } = await axios.get(`${import.meta.env.VITE_API}/reviews/me`, config)
            if (data.success) {
                setMyReviews(data.data)
            }
        } catch (error) {
            console.error('Error fetching reviews:', error)
        }
    }

    useEffect(() => {
        myOrders()
        fetchMyReviews()
        if (error) {
            toast.error(error, {
                position: 'bottom-right'
            })
        }
    }, [error])

    const hasReviewed = (productId, orderId) => {
        return myReviews.some(review => {
            // Handle null or missing references
            if (!review.product || !review.order) {
                return false;
            }
            
            const reviewProductId = review.product._id || review.product;
            const reviewOrderId = review.order._id || review.order;
            
            return reviewProductId === productId && reviewOrderId === orderId;
        });
    }

    const getProductReview = (productId, orderId) => {
        return myReviews.find(review => {
            // Handle null or missing references
            if (!review.product || !review.order) {
                return false;
            }
            
            const reviewProductId = review.product._id || review.product;
            const reviewOrderId = review.order._id || review.order;
            
            return reviewProductId === productId && reviewOrderId === orderId;
        });
    }

    const handleCancelOrder = async () => {
        try {
            const config = {
                headers: {
                    'Authorization': `Bearer ${getToken()}`
                }
            }
            await axios.put(
                `${import.meta.env.VITE_API}/order/cancel/${orderToCancel}`,
                {},
                config
            )
            toast.success('Order cancelled successfully', {
                position: 'bottom-right'
            })
            setCancelDialogOpen(false)
            setOrderToCancel(null)
            myOrders()
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to cancel order', {
                position: 'bottom-right'
            })
        }
    }

    const openReviewDialog = (orderId, productId, productName) => {
        setReviewData({
            orderId,
            productId,
            productName,
            rating: 0,
            comment: '',
            images: []
        })
        setImagePreview([])
        setReviewDialogOpen(true)
    }

    const openViewReviewDialog = (productId, orderId) => {
        const review = getProductReview(productId, orderId)
        if (review) {
            setSelectedReview(review)
            setViewReviewDialogOpen(true)
        }
    }

    const handleImageChange = (e) => {
        const files = Array.from(e.target.files)

        if (files.length + reviewData.images.length > 5) {
            toast.error('Maximum 5 images allowed', {
                position: 'bottom-right'
            })
            return
        }

        const maxSize = 5 * 1024 * 1024
        const validFiles = []

        for (const file of files) {
            if (file.size > maxSize) {
                toast.error(`${file.name} is too large. Maximum size is 5MB`, {
                    position: 'bottom-right'
                })
                continue
            }
            validFiles.push(file)
        }

        if (validFiles.length === 0) return

        setReviewData(prev => ({
            ...prev,
            images: [...prev.images, ...validFiles]
        }))

        validFiles.forEach(file => {
            const reader = new FileReader()
            reader.onload = () => {
                if (reader.readyState === 2) {
                    setImagePreview(prev => [...prev, reader.result])
                }
            }
            reader.readAsDataURL(file)
        })
    }

    const removeImage = (index) => {
        setImagePreview(prev => prev.filter((_, i) => i !== index))
        setReviewData(prev => ({
            ...prev,
            images: prev.images.filter((_, i) => i !== index)
        }))
    }

    const submitReview = async () => {
        if (reviewData.rating === 0) {
            toast.error('Please select a rating', {
                position: 'bottom-right'
            })
            return
        }

        if (!reviewData.comment.trim()) {
            toast.error('Please write a comment', {
                position: 'bottom-right'
            })
            return
        }

        try {
            const config = {
                headers: {
                    'Authorization': `Bearer ${getToken()}`,
                    'Content-Type': 'multipart/form-data'
                }
            }

            const formData = new FormData()
            formData.append('orderId', reviewData.orderId)
            formData.append('product', reviewData.productId)
            formData.append('rating', reviewData.rating)
            formData.append('comment', reviewData.comment)

            reviewData.images.forEach((file, index) => {
                formData.append('images', file)
            })

            await axios.post(
                `${import.meta.env.VITE_API}/review`,
                formData,
                config
            )

            toast.success('Review submitted successfully', {
                position: 'bottom-right'
            })
            setReviewDialogOpen(false)
            fetchMyReviews()
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to submit review', {
                position: 'bottom-right'
            })
        }
    }

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        })
    }

    const getStatusColor = (status) => {
        switch (status) {
            case 'Delivered':
                return 'success'
            case 'Processing':
                return 'warning'
            case 'Shipped':
                return 'info'
            case 'Cancelled':
                return 'error'
            default:
                return 'default'
        }
    }

    const handleTabChange = (event, newValue) => {
        setActiveTab(newValue)
    }

    const getFilteredOrders = () => {
        switch (activeTab) {
            case 0:
                return myOrdersList
            case 1:
                return myOrdersList.filter(order => order.orderStatus === 'Processing')
            case 2:
                return myOrdersList.filter(order => order.orderStatus === 'Shipped')
            case 3:
                return myOrdersList.filter(order => order.orderStatus === 'Delivered')
            case 4:
                return myOrdersList.filter(order => order.orderStatus === 'Cancelled')
            default:
                return myOrdersList
        }
    }

    const renderOrderCard = (order) => {
        const getBorderColor = (status) => {
            switch (status) {
                case 'Processing': return '#ffc107'
                case 'Shipped': return '#17a2b8'
                case 'Delivered': return '#10b981'
                case 'Cancelled': return '#023E8A'
                default: return '#90E0EF'
            }
        }

        const borderColor = getBorderColor(order.orderStatus)
        const statusClass = `orders-card-status-${order.orderStatus.toLowerCase()}`

        return (
            <Card
                key={order._id}
                className={`orders-card orders-card-left-accent ${statusClass}`}
                sx={{
                    borderLeft: `5px solid ${borderColor} !important`,
                    '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: `0 12px 30px ${borderColor}33`
                    }
                }}
            >
                <CardContent className="orders-card-content">
                    <Grid container spacing={3} alignItems="center" mb={3}>
                        <Grid xs={12} sm={6} md={3}>
                            <Typography variant="caption" sx={{ color: '#999', display: 'block', mb: 0.5, textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 600 }}>
                                Order ID
                            </Typography>
                            <Typography sx={{ color: '#fff', fontSize: '16px', fontWeight: 600, mb: 0.5 }}>
                                #{order._id.substring(order._id.length - 8).toUpperCase()}
                            </Typography>
                            <Box display="flex" alignItems="center" gap={0.5}>
                                <CalendarToday sx={{ fontSize: 14, color: '#666' }} />
                                <Typography variant="caption" sx={{ color: '#999' }}>
                                    {formatDate(order.createdAt)}
                                </Typography>
                            </Box>
                        </Grid>

                        <Grid xs={6} sm={3} md={2}>
                            <Typography variant="caption" sx={{ color: '#999', display: 'block', mb: 0.5, textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 600 }}>
                                Items
                            </Typography>
                            <Typography sx={{ color: '#fff', fontSize: '18px', fontWeight: 600 }}>
                                {order.orderItems.length} {order.orderItems.length === 1 ? 'item' : 'items'}
                            </Typography>
                        </Grid>

                        <Grid xs={6} sm={3} md={2}>
                            <Typography variant="caption" sx={{ color: '#999', display: 'block', mb: 0.5, textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 600 }}>
                                Total
                            </Typography>
                            <Typography sx={{ color: '#0077B6', fontSize: '20px', fontWeight: 700 }}>
                                ₱{order.totalPrice.toFixed(2)}
                            </Typography>
                        </Grid>

                        <Grid xs={12} sm={6} md={3}>
                            <Typography variant="caption" sx={{ color: '#999', display: 'block', mb: 1, textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 600 }}>
                                Status
                            </Typography>
                            <Chip
                                label={order.orderStatus}
                                color={getStatusColor(order.orderStatus)}
                                sx={{ fontWeight: 600, fontSize: '13px' }}
                            />
                            {order.deliveredAt && (
                                <Typography variant="caption" sx={{ color: '#28a745', display: 'block', mt: 0.5 }}>
                                    Delivered: {formatDate(order.deliveredAt)}
                                </Typography>
                            )}
                            {order.cancelledAt && (
                                <Typography variant="caption" sx={{ color: '#0077B6', display: 'block', mt: 0.5 }}>
                                    Cancelled: {formatDate(order.cancelledAt)}
                                </Typography>
                            )}
                        </Grid>

                        <Grid xs={12} md={2}>
                            <Box display="flex" flexDirection="column" gap={1}>
                                <Button
                                    component={Link}
                                    to={`/order/${order._id}`}
                                    variant="contained"
                                    startIcon={<Visibility />}
                                    fullWidth
                                    className="orders-card-view-btn"
                                    sx={{
                                        fontWeight: 600,
                                    }}
                                >
                                    View
                                </Button>
                                {order.orderStatus === 'Processing' && (
                                    <Button
                                        variant="contained"
                                        startIcon={<Cancel />}
                                        fullWidth
                                        className="orders-card-cancel-btn"
                                        onClick={() => {
                                            setOrderToCancel(order._id)
                                            setCancelDialogOpen(true)
                                        }}
                                        sx={{
                                            fontWeight: 600,
                                        }}
                                    >
                                        Cancel
                                    </Button>
                                )}
                            </Box>
                        </Grid>
                    </Grid>

                    <Divider sx={{ borderColor: '#333', mb: 3 }} />

                    <Box mb={2}>
                        <Typography variant="caption" sx={{ color: '#999', display: 'block', mb: 2, textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 600 }}>
                            Order Items
                        </Typography>
                        {order.orderItems.map((item, idx) => (
                            <Box
                                key={idx}
                                className="orders-item"
                            >
                                <img
                                    src={item.image}
                                    alt={item.name}
                                    className="orders-item-image"
                                />
                                <Box flex={1} minWidth={0}>
                                    <Typography
                                        className="orders-item-name"
                                    >
                                        {item.name}
                                    </Typography>
                                    <Typography variant="body2" className="orders-item-qty">
                                        Qty: {item.quantity} × ₱{item.price.toFixed(2)}
                                    </Typography>
                                </Box>
                                <Box display="flex" flexDirection="column" alignItems="flex-end" gap={1}>
                                    <Typography className="orders-item-total">
                                        ₱{(item.quantity * item.price).toFixed(2)}
                                    </Typography>
                                    {order.orderStatus === 'Delivered' && (
                                        (() => {
                                            const reviewed = hasReviewed(item.product, order._id);
                                            return reviewed ? (
                                                <Button
                                                    size="small"
                                                    variant="outlined"
                                                    startIcon={<RemoveRedEye />}
                                                    onClick={() => openViewReviewDialog(item.product, order._id)}
                                                    className="orders-item-view-review-btn"
                                                >
                                                    View Review
                                                </Button>
                                            ) : (
                                                <Button
                                                    size="small"
                                                    variant="contained"
                                                    startIcon={<RateReview />}
                                                    onClick={() => openReviewDialog(order._id, item.product, item.name)}
                                                    className="orders-item-review-btn"
                                                >
                                                    Write Review
                                                </Button>
                                            );
                                        })()
                                    )}
                                </Box>
                            </Box>
                        ))}
                    </Box>

                    <Box display="flex" alignItems="center" gap={1}>
                        <LocationOn sx={{ fontSize: 16, color: '#0077B6' }} />
                        <Typography variant="body2" sx={{ color: '#999' }}>
                            {order.shippingInfo.city}, {order.shippingInfo.country}
                        </Typography>
                    </Box>
                </CardContent>
            </Card>
        )
    }

    const processingCount = myOrdersList.filter(order => order.orderStatus === 'Processing').length
    const shippedCount = myOrdersList.filter(order => order.orderStatus === 'Shipped').length
    const deliveredCount = myOrdersList.filter(order => order.orderStatus === 'Delivered').length
    const cancelledCount = myOrdersList.filter(order => order.orderStatus === 'Cancelled').length
    const filteredOrders = getFilteredOrders()

    return (
        <>
            <MetaData title={'My Orders'} />

            <Container maxWidth="xl" sx={{ mt: { xs: 12, md: 15 }, mb: 6, px: { xs: 2, sm: 3, md: 4 } }} className="orders-list-container">
                <Box mb={5} className="orders-list-header">
                    <Box display="flex" alignItems="center" className="orders-list-header-title">
                        <ShoppingBag sx={{ fontSize: 40, color: '#0077B6', mr: 2 }} />
                        <Typography variant="h4" className="orders-list-title">
                            My Orders
                        </Typography>
                    </Box>
                    <Button
                        component={Link}
                        to="/reviews/me"
                        variant="outlined"
                        startIcon={<RateReview />}
                        sx={{
                            color: '#fff',
                            borderColor: '#0077B6',
                            background: 'linear-gradient(135deg, #0077B6 0%, #00B4D8 100%)',
                            fontWeight: 600,
                            '&:hover': {
                                bgcolor: '#023E8A',
                                borderColor: '#023E8A'
                            }
                        }}
                    >
                        My Reviews
                    </Button>
                </Box>

                {loading ? (
                    <Loader />
                ) : (
                    <>
                        <Box sx={{ mb: 4 }} className="orders-tabs-container">
                            <Tabs
                                value={activeTab}
                                onChange={handleTabChange}
                                sx={{
                                    '& .MuiTabs-indicator': {
                                        background: 'linear-gradient(135deg, #0077B6 0%, #00B4D8 100%)',
                                        height: 3
                                    }
                                }}
                                variant="scrollable"
                                scrollButtons="auto"
                            >
                                <Tab
                                    icon={<ShoppingBag />}
                                    iconPosition="start"
                                    label={
                                        <Box display="flex" alignItems="center" gap={1}>
                                            All Orders
                                            <Chip
                                                label={myOrdersList.length}
                                                size="small"
                                                className="orders-chip"
                                                sx={{
                                                    bgcolor: activeTab === 0 ? '#0077B6' : '#e5e7eb',
                                                    color: activeTab === 0 ? '#fff' : '#64748b'
                                                }}
                                            />
                                        </Box>
                                    }
                                    className="orders-tab"
                                />
                                <Tab
                                    icon={<Inventory />}
                                    iconPosition="start"
                                    label={
                                        <Box display="flex" alignItems="center" gap={1}>
                                            Processing
                                            <Chip
                                                label={processingCount}
                                                size="small"
                                                className="orders-chip"
                                                sx={{
                                                    bgcolor: activeTab === 1 ? '#ffc107' : '#e5e7eb',
                                                    color: activeTab === 1 ? '#000' : '#64748b'
                                                }}
                                            />
                                        </Box>
                                    }
                                    className="orders-tab"
                                />
                                <Tab
                                    icon={<LocalShipping />}
                                    iconPosition="start"
                                    label={
                                        <Box display="flex" alignItems="center" gap={1}>
                                            Shipped
                                            <Chip
                                                label={shippedCount}
                                                size="small"
                                                className="orders-chip"
                                                sx={{
                                                    bgcolor: activeTab === 2 ? '#17a2b8' : '#e5e7eb',
                                                    color: activeTab === 2 ? '#fff' : '#64748b'
                                                }}
                                            />
                                        </Box>
                                    }
                                    className="orders-tab"
                                />
                                <Tab
                                    icon={<CheckCircle />}
                                    iconPosition="start"
                                    label={
                                        <Box display="flex" alignItems="center" gap={1}>
                                            Delivered
                                            <Chip
                                                label={deliveredCount}
                                                size="small"
                                                className="orders-chip"
                                                sx={{
                                                    bgcolor: activeTab === 3 ? '#10b981' : '#e5e7eb',
                                                    color: activeTab === 3 ? '#fff' : '#64748b'
                                                }}
                                            />
                                        </Box>
                                    }
                                    className="orders-tab"
                                />
                                <Tab
                                    icon={<Cancel />}
                                    iconPosition="start"
                                    label={
                                        <Box display="flex" alignItems="center" gap={1}>
                                            Cancelled
                                            <Chip
                                                label={cancelledCount}
                                                size="small"
                                                className="orders-chip"
                                                sx={{
                                                    bgcolor: activeTab === 4 ? '#023E8A' : '#e5e7eb',
                                                    color: activeTab === 4 ? '#fff' : '#64748b'
                                                }}
                                            />
                                        </Box>
                                    }
                                    className="orders-tab"
                                />
                            </Tabs>
                        </Box>

                        {myOrdersList.length === 0 ? (
                            <Card className="orders-empty-state">
                                <CardContent sx={{ p: 0 }}>
                                    <ShoppingCart className="orders-empty-icon" />
                                    <Typography variant="h5" className="orders-empty-title">
                                        No orders yet
                                    </Typography>
                                    <Typography className="orders-empty-text">
                                        Start shopping to see your orders here!
                                    </Typography>
                                    <Button
                                        component={Link}
                                        to="/store"
                                        className="orders-empty-btn"
                                        variant="contained"
                                    >
                                        Browse Products
                                    </Button>
                                </CardContent>
                            </Card>
                        ) : filteredOrders.length === 0 ? (
                            <Card className="orders-empty-state">
                                <CardContent sx={{ p: 0 }}>
                                    <ShoppingCart className="orders-empty-icon" />
                                    <Typography variant="h5" className="orders-empty-title">
                                        No orders in this category
                                    </Typography>
                                    <Typography className="orders-empty-text">
                                        You don't have any orders with this status yet.
                                    </Typography>
                                </CardContent>
                            </Card>
                        ) : (
                            <Box>
                                {filteredOrders.map((order) => renderOrderCard(order))}
                            </Box>
                        )}
                    </>
                )}
            </Container>

            {/* Cancel Order Dialog */}
            <Dialog
                open={cancelDialogOpen}
                onClose={() => setCancelDialogOpen(false)}
                PaperProps={{
                    sx: {
                        bgcolor: '#f0f7ff',
                        border: '2px solid #90E0EF',
                        borderRadius: 2,
                        minWidth: '400px'
                    }
                }}
            >
                <DialogTitle sx={{ color: '#023E8A', fontWeight: 700, fontSize: '20px' }}>
                    ⚠️ Cancel Order
                </DialogTitle>
                <DialogContent>
                    <Typography sx={{ color: '#0077B6', lineHeight: 1.8, mt: 2 }}>
                        Are you sure you want to cancel this order? This action cannot be undone.
                    </Typography>
                </DialogContent>
                <DialogActions sx={{ p: 3, gap: 1 }}>
                    <Button
                        onClick={() => setCancelDialogOpen(false)}
                        sx={{ 
                            color: '#0077B6',
                            borderColor: '#0077B6',
                            '&:hover': { 
                                bgcolor: 'rgba(0, 119, 182, 0.08)',
                                borderColor: '#023E8A'
                            }
                        }}
                        variant="outlined"
                    >
                        No, Keep Order
                    </Button>
                    <Button
                        onClick={handleCancelOrder}
                        variant="contained"
                        sx={{
                            background: 'linear-gradient(135deg, #e74c3c 0%, #c0392b 100%)',
                            color: '#fff',
                            fontWeight: 600,
                            '&:hover': { 
                                background: 'linear-gradient(135deg, #c0392b 0%, #a93226 100%)',
                                boxShadow: '0 8px 20px rgba(231, 76, 60, 0.3)'
                            }
                        }}
                    >
                        Yes, Cancel Order
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Review Dialog */}
            <Dialog
                open={reviewDialogOpen}
                onClose={() => setReviewDialogOpen(false)}
                maxWidth="sm"
                fullWidth
                PaperProps={{
                    sx: {
                        bgcolor: '#f0f7ff',
                        border: '2px solid #90E0EF',
                        borderRadius: 2
                    }
                }}
            >
                <DialogTitle sx={{ color: '#023E8A', fontWeight: 700, fontSize: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    ✍️ Write a Review
                    <IconButton onClick={() => setReviewDialogOpen(false)} sx={{ color: '#0077B6' }}>
                        <Close />
                    </IconButton>
                </DialogTitle>
                <DialogContent>
                    <Box mb={3}>
                        <Typography sx={{ color: '#0077B6', mb: 1, fontWeight: 600 }}>
                            Product: {reviewData.productName}
                        </Typography>
                    </Box>

                    <Box mb={3}>
                        <Typography sx={{ color: '#023E8A', mb: 1.5, fontWeight: 600 }}>⭐ Rating *</Typography>
                        <Rating
                            value={reviewData.rating}
                            onChange={(event, newValue) => {
                                setReviewData({ ...reviewData, rating: newValue })
                            }}
                            size="large"
                            sx={{
                                '& .MuiRating-iconFilled': {
                                    color: '#ffc107'
                                }
                            }}
                        />
                    </Box>

                    <Box mb={3}>
                        <Typography sx={{ color: '#023E8A', mb: 1.5, fontWeight: 600 }}>💬 Review *</Typography>
                        <TextField
                            fullWidth
                            multiline
                            rows={4}
                            placeholder="Share your thoughts about this product..."
                            value={reviewData.comment}
                            onChange={(e) => setReviewData({ ...reviewData, comment: e.target.value })}
                            sx={{
                                '& .MuiOutlinedInput-root': {
                                    color: '#0077B6',
                                    backgroundColor: '#fff',
                                    '& fieldset': {
                                        borderColor: '#90E0EF'
                                    },
                                    '&:hover fieldset': {
                                        borderColor: '#0077B6'
                                    },
                                    '&.Mui-focused fieldset': {
                                        borderColor: '#0077B6',
                                        borderWidth: 2
                                    }
                                },
                                '& .MuiOutlinedInput-input::placeholder': {
                                    color: '#90E0EF',
                                    opacity: 0.7
                                }
                            }}
                        />
                    </Box>

                    <Box mb={3}>
                        <Typography sx={{ color: '#023E8A', mb: 1.5, fontWeight: 600 }}>📸 Photos (Optional - Max 5)</Typography>
                        <Button
                            variant="outlined"
                            component="label"
                            startIcon={<CloudUpload />}
                            disabled={reviewData.images.length >= 5}
                            sx={{
                                color: '#0077B6',
                                borderColor: '#90E0EF',
                                backgroundColor: 'rgba(0, 119, 182, 0.02)',
                                '&:hover': {
                                    backgroundColor: 'rgba(0, 119, 182, 0.08)',
                                    borderColor: '#0077B6'
                                },
                                '&.Mui-disabled': {
                                    color: '#90E0EF',
                                    borderColor: '#90E0EF'
                                },
                                fontWeight: 600
                            }}
                        >
                            Upload Images ({reviewData.images.length}/5)
                            <input
                                type="file"
                                hidden
                                accept="image/jpeg,image/jpg,image/png"
                                multiple
                                onChange={handleImageChange}
                                disabled={reviewData.images.length >= 5}
                            />
                        </Button>

                        {imagePreview.length > 0 && (
                            <ImageList cols={3} gap={8} sx={{ mt: 2 }}>
                                {imagePreview.map((img, index) => (
                                    <ImageListItem key={index} sx={{ borderRadius: 1, overflow: 'hidden', border: '2px solid #90E0EF' }}>
                                        <img
                                            src={img}
                                            alt={`Preview ${index + 1}`}
                                            loading="lazy"
                                            style={{ height: 100, objectFit: 'cover' }}
                                        />
                                        <ImageListItemBar
                                            sx={{
                                                background: 'linear-gradient(to bottom, rgba(2, 62, 138, 0.8) 0%, rgba(0, 119, 182, 0.4) 70%, rgba(0, 0, 0, 0) 100%)',
                                            }}
                                            position="top"
                                            actionIcon={
                                                <IconButton
                                                    sx={{ color: '#fff' }}
                                                    onClick={() => removeImage(index)}
                                                >
                                                    <Delete />
                                                </IconButton>
                                            }
                                            actionPosition="right"
                                        />
                                    </ImageListItem>
                                ))}
                            </ImageList>
                        )}
                    </Box>
                </DialogContent>
                <DialogActions sx={{ p: 3, gap: 1 }}>
                    <Button
                        onClick={() => setReviewDialogOpen(false)}
                        sx={{ 
                            color: '#0077B6',
                            '&:hover': { 
                                bgcolor: 'rgba(0, 119, 182, 0.08)'
                            }
                        }}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={submitReview}
                        variant="contained"
                        sx={{
                            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                            color: '#fff',
                            fontWeight: 600,
                            '&:hover': { 
                                background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
                                boxShadow: '0 8px 20px rgba(16, 185, 129, 0.3)'
                            }
                        }}
                    >
                        Submit Review
                    </Button>
                </DialogActions>
            </Dialog>

            {/* View Review Dialog */}
            <Dialog
                open={viewReviewDialogOpen}
                onClose={() => setViewReviewDialogOpen(false)}
                maxWidth="sm"
                fullWidth
                PaperProps={{
                    sx: {
                        bgcolor: '#f0f7ff',
                        border: '2px solid #90E0EF',
                        borderRadius: 2
                    }
                }}
            >
                <DialogTitle sx={{ color: '#023E8A', fontWeight: 700, fontSize: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    👁️ Your Review
                    <IconButton onClick={() => setViewReviewDialogOpen(false)} sx={{ color: '#0077B6' }}>
                        <Close />
                    </IconButton>
                </DialogTitle>
                <DialogContent>
                    {selectedReview && (
                        <>
                            <Box mb={3}>
                                <Typography sx={{ color: '#0077B6', mb: 1, fontSize: '14px', fontWeight: 600 }}>
                                    Product: {selectedReview.product?.name || 'Product'}
                                </Typography>
                                <Typography sx={{ color: '#90E0EF', fontSize: '12px' }}>
                                    Reviewed on {formatDate(selectedReview.createdAt)}
                                </Typography>
                            </Box>

                            <Box mb={3}>
                                <Typography sx={{ color: '#023E8A', mb: 1.5, fontWeight: 600 }}>⭐ Your Rating</Typography>
                                <Rating
                                    value={selectedReview.rating}
                                    readOnly
                                    size="large"
                                    sx={{
                                        '& .MuiRating-iconFilled': {
                                            color: '#ffc107'
                                        }
                                    }}
                                />
                            </Box>

                            <Box mb={3}>
                                <Typography sx={{ color: '#023E8A', mb: 1.5, fontWeight: 600 }}>💬 Your Review</Typography>
                                <Box
                                    sx={{
                                        p: 2,
                                        bgcolor: '#fff',
                                        border: '2px solid #90E0EF',
                                        borderRadius: 1,
                                        backgroundColor: 'rgba(0, 180, 216, 0.05)'
                                    }}
                                >
                                    <Typography sx={{ color: '#0077B6', whiteSpace: 'pre-wrap', lineHeight: 1.8 }}>
                                        {selectedReview.comment}
                                    </Typography>
                                </Box>
                            </Box>

                            {selectedReview.images && selectedReview.images.length > 0 && (
                                <Box mb={3}>
                                    <Typography sx={{ color: '#023E8A', mb: 2, fontWeight: 600 }}>📸 Photos</Typography>
                                    <ImageList cols={3} gap={8}>
                                        {selectedReview.images.map((img, index) => (
                                            <ImageListItem key={index} sx={{ borderRadius: 1, overflow: 'hidden', border: '2px solid #90E0EF' }}>
                                                <img
                                                    src={img.url}
                                                    alt={`Review ${index + 1}`}
                                                    loading="lazy"
                                                    style={{ 
                                                        height: 100, 
                                                        objectFit: 'cover',
                                                        borderRadius: '4px',
                                                        cursor: 'pointer'
                                                    }}
                                                    onClick={() => window.open(img.url, '_blank')}
                                                />
                                            </ImageListItem>
                                        ))}
                                    </ImageList>
                                </Box>
                            )}
                        </>
                    )}
                </DialogContent>
                <DialogActions sx={{ p: 3, gap: 1 }}>
                    <Button
                        onClick={() => setViewReviewDialogOpen(false)}
                        variant="contained"
                        sx={{
                            background: 'linear-gradient(135deg, #0077B6 0%, #023E8A 100%)',
                            color: '#fff',
                            fontWeight: 600,
                            '&:hover': { 
                                background: 'linear-gradient(135deg, #023E8A 0%, #001f3f 100%)',
                                boxShadow: '0 8px 20px rgba(0, 119, 182, 0.3)'
                            }
                        }}
                    >
                        Close
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    )
}

export default ListOrders