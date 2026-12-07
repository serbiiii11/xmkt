import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import {
    Button,
    Box,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    IconButton,
    Checkbox,
    Collapse,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import VisibilityIcon from '@mui/icons-material/Visibility';
import DownloadIcon from '@mui/icons-material/Download';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import { CSSTransition } from "react-transition-group";
import Swal from 'sweetalert2';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

import Sidebar from './Layout/SideBar';
import MetaData from '../Layout/MetaData';
import InfoModal from './Layout/InfoModal';
import Loader from '../Layout/Loader';
import { getUser, getToken } from '../Utils/helpers';
import '../../Styles/admin.css';
import '../../Styles/reviews-list.css';

const Reviews = () => {
    const viewRef = useRef(null);
    
    const [allReviews, setAllReviews] = useState([]);
    const [filteredReviews, setFilteredReviews] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [deleteError, setDeleteError] = useState('');
    const [isDeleted, setIsDeleted] = useState(false);
    const [viewModal, setViewModal] = useState(false);
    const [checkedId, setCheckedId] = useState([]);
    const [selectAll, setSelectAll] = useState(false);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [user, setUser] = useState(getUser());

    // Pagination
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);
    const [total, setTotal] = useState(0);
    const [totalPages, setTotalPages] = useState(0);

    // Filters and Search
    const [searchTerm, setSearchTerm] = useState('');
    const [ratingFilter, setRatingFilter] = useState('all');
    const [productIdFilter, setProductIdFilter] = useState('');

    // Form state for InfoModal
    const [formState, setFormState] = useState({
        existingImages: [],
        images: []
    });

    const [modalData, setModalData] = useState({
        title: '',
        content: '',
        fields: []
    });

    const errMsg = (message = '', type = 'error') => {
        if (type === 'error') {
            toast.error(message, { position: 'bottom-right' });
        } else {
            toast.success(message, { position: 'bottom-right' });
        }
    };

    const successMsg = (message = '') => toast.success(message, {
        position: 'bottom-right'
    });

    const config = {
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${getToken()}`
        }
    };

    // Auto-open sidebar on desktop
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth > 992) {
                setIsSidebarOpen(true);
            } else {
                setIsSidebarOpen(false);
            }
        };

        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // Fetch all reviews on component mount
    useEffect(() => {
        getAllReviews();
    }, []);

    const getAllReviews = async () => {
        setLoading(true);
        try {
            const { data } = await axios.get(`${import.meta.env.VITE_API}/review`, config);
            setAllReviews(data.data || []);
            setFilteredReviews(data.data || []);
            setTotal(data.data?.length || 0);
            setTotalPages(Math.ceil((data.data?.length || 0) / limit));
            setLoading(false);
        } catch (error) {
            setError(error.response?.data?.message || 'Failed to load reviews');
            setAllReviews([]);
            setFilteredReviews([]);
            setLoading(false);
        }
    };

    const deleteReview = async (id, productId) => {
        try {
            const { data } = await axios.delete(`${import.meta.env.VITE_API}/review?id=${id}&productId=${productId}`, config);
            setIsDeleted(data.success);
            setAllReviews(prevReviews => prevReviews.filter(review => review._id !== id));
            setCheckedId(prevChecked => prevChecked.filter(checkedId => checkedId !== id));
            successMsg('Review deleted successfully');
        } catch (error) {
            errMsg(error.response?.data?.message || 'Failed to delete review');
        }
    };

    // Filter and search reviews
    useEffect(() => {
        let filtered = [...allReviews];
        
        // Apply product ID filter
        if (productIdFilter.trim()) {
            filtered = filtered.filter(review => 
                review.product?._id?.toLowerCase().includes(productIdFilter.toLowerCase())
            );
        }
        
        // Apply rating filter
        if (ratingFilter !== 'all') {
            filtered = filtered.filter(review => review.rating === parseInt(ratingFilter));
        }
        
        // Apply search
        if (searchTerm) {
            filtered = filtered.filter(review => {
                const userName = `${review.user?.first_name || ''} ${review.user?.last_name || ''}`.trim();
                return review._id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                       userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                       review.comment?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                       review.product?.name?.toLowerCase().includes(searchTerm.toLowerCase());
            });
        }
        
        setFilteredReviews(filtered);
        setTotal(filtered.length);
        setTotalPages(Math.ceil(filtered.length / limit));
        setPage(1);
    }, [searchTerm, ratingFilter, productIdFilter, allReviews, limit]);

    useEffect(() => {
        if (error) {
            errMsg(error);
            setError('');
        }

        if (deleteError) {
            errMsg(deleteError);
            setDeleteError('');
        }
    }, [error, deleteError]);

    const deleteReviewHandler = (id, productId) => {
        Swal.fire({
            title: 'Delete Review',
            icon: 'warning',
            text: 'Do you want to delete this review?',
            confirmButtonText: 'Delete',
            confirmButtonColor: '#0077B6',
            showCancelButton: true
        }).then((result) => {
            if (result.isConfirmed) {
                deleteReview(id, productId);
            }
        });
    };

    // Load review for viewing with InfoModal
    const loadReviewView = async (id) => {
        try {
            const { data } = await axios.get(
                `${import.meta.env.VITE_API}/review/${id}`,
                config
            );
            const review = data.data;
            
            setFormState({
                existingImages: review.images || [],
                images: [],
                name: review.product?.name || 'N/A'
            });

            setModalData({
                title: 'Review Details',
                content: '',
                fields: [
                    { 
                        label: 'Product', 
                        value: review.product?.name || 'N/A',
                        name: 'product',
                        type: 'text'
                    },
                    { 
                        label: 'Product Price', 
                        value: review.product?.price ? `₱${review.product.price.toLocaleString()}` : 'N/A',
                        name: 'price',
                        type: 'text'
                    },
                    { 
                        label: 'User', 
                        value: `${review.user?.first_name || ''} ${review.user?.last_name || ''}`.trim() || 'N/A',
                        name: 'user',
                        type: 'text'
                    },
                    { 
                        label: 'Email', 
                        value: review.user?.email || 'N/A',
                        name: 'email',
                        type: 'text'
                    },
                    { 
                        label: 'Rating', 
                        value: `${review.rating} / 5 stars`,
                        name: 'rating',
                        type: 'text'
                    },
                    { 
                        label: 'Comment', 
                        value: review.comment || 'No comment',
                        name: 'comment',
                        type: 'text'
                    },
                    { 
                        label: 'Order ID', 
                        value: review.order?._id || 'N/A',
                        name: 'orderId',
                        type: 'text'
                    },
                    { 
                        label: 'Order Status', 
                        value: review.order?.orderStatus || 'N/A',
                        name: 'orderStatus',
                        type: 'text'
                    },
                    { 
                        label: 'Created At', 
                        value: new Date(review.createdAt).toLocaleString(),
                        name: 'createdAt',
                        type: 'text'
                    },
                    { 
                        label: 'Updated At', 
                        value: new Date(review.updatedAt).toLocaleString(),
                        name: 'updatedAt',
                        type: 'text'
                    }
                ]
            });

            setViewModal(true);
        } catch (error) {
            errMsg(error.response?.data?.message || "Failed to load review data");
        }
    };

    const handleCheck = (id, isChecked) => {
        setCheckedId((prevCheckedId) => {
            if (isChecked) {
                return [...prevCheckedId, id];
            } else {
                return prevCheckedId.filter((item) => item !== id);
            }
        });
    };

    const handleSelectAll = (isChecked) => {
        setSelectAll(isChecked);
        if (isChecked) {
            const currentPageReviews = getCurrentPageReviews();
            const allIds = currentPageReviews.map(review => review._id);
            setCheckedId(allIds);
        } else {
            setCheckedId([]);
        }
    };

    useEffect(() => {
        const currentPageReviews = getCurrentPageReviews();
        if (currentPageReviews.length > 0) {
            setSelectAll(checkedId.length === currentPageReviews.length && currentPageReviews.every(review => checkedId.includes(review._id)));
        }
    }, [checkedId, page, filteredReviews]);

    const bulkDelete = () => {
        if (checkedId.length === 0) {
            errMsg('Please select at least one review to delete');
            return;
        }

        Swal.fire({
            title: 'Delete Reviews',
            icon: 'warning',
            text: `Are you sure you want to delete ${checkedId.length} review(s)?`,
            confirmButtonText: 'Delete',
            confirmButtonColor: '#0077B6',
            showCancelButton: true
        }).then((result) => {
            if (result.isConfirmed) {
                checkedId.forEach((id) => {
                    const review = allReviews.find(r => r._id === id);
                    if (review) {
                        deleteReview(id, review.product?._id);
                    }
                });
                setCheckedId([]);
                setSelectAll(false);
            }
        });
    };

    // Export to CSV
    const exportToCSV = () => {
        const csvData = filteredReviews.map(review => ({
            'Review ID': review._id,
            'Product': review.product?.name || 'N/A',
            'User': `${review.user?.first_name || ''} ${review.user?.last_name || ''}`.trim() || 'N/A',
            'Rating': review.rating,
            'Comment': review.comment || 'N/A',
            'Date': new Date(review.createdAt).toLocaleDateString()
        }));

        const headers = Object.keys(csvData[0]).join(',');
        const rows = csvData.map(row => Object.values(row).map(val => `"${val}"`).join(','));
        const csv = [headers, ...rows].join('\n');

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `reviews_${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        successMsg('Reviews exported to CSV');
    };

    // Export to PDF
    const exportToPDF = () => {
        const doc = new jsPDF();
        
        doc.setFontSize(18);
        doc.text('Reviews Report', 14, 22);
        
        doc.setFontSize(11);
        doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 30);
        doc.text(`Total Reviews: ${total}`, 14, 36);
        
        const tableData = filteredReviews.map(review => [
            review._id.substring(0, 8) + '...',
            review.product?.name?.substring(0, 20) || 'N/A',
            `${review.user?.first_name || ''} ${review.user?.last_name || ''}`.trim().substring(0, 20) || 'N/A',
            review.rating,
            review.comment?.substring(0, 30) || 'N/A',
            new Date(review.createdAt).toLocaleDateString()
        ]);
        
        autoTable(doc, {
            head: [['Review ID', 'Product', 'User', 'Rating', 'Comment', 'Date']],
            body: tableData,
            startY: 42,
            styles: { fontSize: 8 },
            headStyles: { fillColor: [198, 40, 40] }
        });
        
        doc.save(`reviews_${new Date().toISOString().split('T')[0]}.pdf`);
        successMsg('Reviews exported to PDF');
    };

    const getCurrentPageReviews = () => {
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + limit;
        return filteredReviews.slice(startIndex, endIndex);
    };

    const currentPageReviews = getCurrentPageReviews();

    if (loading) return <Loader />

    return (
        <>
            <MetaData title={'Product Reviews'} />
            
            <div className="admin-layout">
                <button
                    className="sidebar-toggle-btn"
                    onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                >
                    <i className="fa fa-bars"></i>
                </button>

                <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

                <div className={`admin-content ${isSidebarOpen ? 'sidebar-open' : ''}`}>
                    <div className="reviews-main-wrapper">
                        {/* Header */}
                        <div className="reviews-header">
                            <h2 className="reviews-title">⭐ Reviews Management</h2>
                            <p className="reviews-subtitle"></p>
                        </div>

                        {/* Search and Filter Controls */}
                        <div className="reviews-search-controls">
                            <input
                                type="text"
                                placeholder="🔍 Search by Review ID, Product, or User..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="search-input"
                            />

                            <select
                                value={ratingFilter}
                                onChange={(e) => setRatingFilter(e.target.value)}
                                className="filter-select"
                            >
                                <option value="all">All Ratings</option>
                                <option value="5">5 Stars</option>
                                <option value="4">4 Stars</option>
                                <option value="3">3 Stars</option>
                                <option value="2">2 Stars</option>
                                <option value="1">1 Star</option>
                            </select>

                            <div className="reviews-export-buttons">
                                <button onClick={exportToCSV} title="Export to CSV" className="export-btn">
                                    <DownloadIcon sx={{ fontSize: 16 }} />
                                    CSV
                                </button>
                                <button onClick={exportToPDF} title="Export to PDF" className="export-btn">
                                    <PictureAsPdfIcon sx={{ fontSize: 16 }} />
                                    PDF
                                </button>
                            </div>
                        </div>

                        {/* Table Container */}
                        <div className="reviews-table-wrapper">
                            <div className="reviews-table-container">
                                <TableContainer component={Paper} sx={{ maxHeight: 'calc(100vh - 400px)', overflow: 'auto' }}>
                                    <Table stickyHeader aria-label="reviews table">
                                        <TableHead>
                                            <TableRow>
                                                <TableCell sx={{ width: '40px' }} />
                                                <TableCell align="center" sx={{ width: '60px' }}>
                                                    <Checkbox
                                                        checked={selectAll}
                                                        indeterminate={checkedId.length > 0 && checkedId.length < currentPageReviews.length}
                                                        onChange={(e) => handleSelectAll(e.target.checked)}
                                                    />
                                                </TableCell>
                                                <TableCell>Review ID</TableCell>
                                                <TableCell>Product</TableCell>
                                                <TableCell align="right">User</TableCell>
                                                <TableCell align="center">Rating</TableCell>
                                                <TableCell align="right">Comment</TableCell>
                                                <TableCell align="right">Date</TableCell>
                                                <TableCell align="center" sx={{ width: '80px' }}>Actions</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {currentPageReviews.length > 0 ? (
                                                currentPageReviews.map((review) => (
                                                    <ReviewRow
                                                        key={review._id}
                                                        review={review}
                                                        handleCheck={handleCheck}
                                                        isChecked={checkedId.includes(review._id)}
                                                        loadViewModal={loadReviewView}
                                                        deleteReview={deleteReviewHandler}
                                                    />
                                                ))
                                            ) : (
                                                <TableRow>
                                                    <TableCell colSpan={9} align="center" sx={{ py: 3 }}>
                                                        <div style={{ color: '#999' }}>No reviews found</div>
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="reviews-footer">
                            <div className="reviews-action-buttons">
                                <button
                                    onClick={bulkDelete}
                                    disabled={checkedId.length === 0}
                                    className="btn-delete"
                                >
                                    🗑️ Delete ({checkedId.length})
                                </button>
                            </div>

                            <div className="reviews-pagination">
                                <button
                                    onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                                    disabled={page === 1}
                                    className="pagination-btn"
                                >
                                    ◀
                                </button>
                                <span className="pagination-info">
                                    Page {page} of {totalPages || 1}
                                </span>
                                <button
                                    onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
                                    disabled={page === totalPages || totalPages === 0}
                                    className="pagination-btn"
                                >
                                    ▶
                                </button>
                            </div>

                            <div className="reviews-page-size">
                                <label htmlFor="pageSize">Reviews per page:</label>
                                <select
                                    id="pageSize"
                                    value={limit}
                                    onChange={(e) => {
                                        setLimit(parseInt(e.target.value))
                                        setPage(1)
                                    }}
                                >
                                    <option value="10">10</option>
                                    <option value="25">25</option>
                                    <option value="50">50</option>
                                    <option value="100">100</option>
                                </select>
                            </div>

                            <div className="reviews-total-info">
                                Showing {(page - 1) * limit + 1} to{' '}
                                {Math.min(page * limit, filteredReviews.length)} of{' '}
                                {filteredReviews.length} reviews
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Info Modal */}
            <CSSTransition
                in={viewModal}
                timeout={300}
                classNames="modal"
                unmountOnExit
                nodeRef={viewRef}
            >
                <InfoModal
                    ref={viewRef}
                    setOpenModal={setViewModal}
                    modalData={modalData}
                    formState={formState}
                />
            </CSSTransition>
        </>
    );
};

function ReviewRow({ review, handleCheck, isChecked, loadViewModal, deleteReview }) {
    const [open, setOpen] = useState(false)

    const getRatingColor = (rating) => {
        switch (rating) {
            case 5: return '#28a745'
            case 4: return '#17a2b8'
            case 3: return '#ffc107'
            case 2: return '#ff6c00'
            case 1: return '#dc3545'
            default: return '#6c757d'
        }
    }

    const getRatingBg = (rating) => {
        switch (rating) {
            case 5: return '#d1e7dd'
            case 4: return '#cfe2ff'
            case 3: return '#fff3cd'
            case 2: return '#ffe5cc'
            case 1: return '#f8d7da'
            default: return '#e2e3e5'
        }
    }

    return (
        <>
            <TableRow sx={{ '& > *': { borderBottom: 'unset' } }}>
                <TableCell>
                    <IconButton
                        size="small"
                        onClick={() => setOpen(!open)}
                        sx={{ color: '#0077B6' }}
                    >
                        {open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
                    </IconButton>
                </TableCell>
                <TableCell align="center">
                    <Checkbox
                        checked={isChecked}
                        onChange={(e) => handleCheck(review._id, e.target.checked)}
                    />
                </TableCell>
                <TableCell sx={{ minWidth: '200px', fontFamily: 'monospace', fontSize: '0.875rem' }}>
                    {review._id.substring(0, 12)}...
                </TableCell>
                <TableCell>{review.product?.name || 'N/A'}</TableCell>
                <TableCell align="right">
                    {review.user?.first_name} {review.user?.last_name}
                </TableCell>
                <TableCell align="center">
                    <div
                        style={{
                            display: 'inline-block',
                            borderRadius: '4px',
                            backgroundColor: getRatingBg(review.rating),
                            color: getRatingColor(review.rating),
                            fontWeight: 'bold',
                            fontSize: '0.875rem',
                            padding: '4px 8px'
                        }}
                    >
                        ⭐ {review.rating}/5
                    </div>
                </TableCell>
                <TableCell align="right" sx={{ maxWidth: '200px', fontSize: '0.875rem', color: '#666' }}>
                    {review.comment ? review.comment.substring(0, 40) + (review.comment.length > 40 ? '...' : '') : 'N/A'}
                </TableCell>
                <TableCell align="right" sx={{ fontSize: '0.875rem', color: '#666' }}>
                    {new Date(review.createdAt).toLocaleDateString()}
                </TableCell>
                <TableCell align="center">
                    <IconButton size="small" title="View Details" sx={{ color: '#0077B6' }} onClick={() => loadViewModal(review._id)}>
                        <VisibilityIcon sx={{ fontSize: 18 }} />
                    </IconButton>
                </TableCell>
            </TableRow>
            <TableRow>
                <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={9}>
                    <Collapse in={open} timeout="auto" unmountOnExit>
                        <div style={{ margin: '16px' }}>
                            <h6 style={{ marginTop: 0, marginBottom: '12px', color: '#0077B6' }}>
                                Review Details
                            </h6>
                            
                            <div style={{ marginBottom: '16px' }}>
                                <p style={{ margin: '0 0 8px 0', color: '#666', fontSize: '0.875rem' }}>
                                    <strong>Product Information</strong>
                                </p>
                                <p style={{ margin: '0 0 4px 0', fontSize: '0.875rem' }}>
                                    <strong>Name:</strong> {review.product?.name || 'N/A'}
                                </p>
                                <p style={{ margin: '0 0 4px 0', fontSize: '0.875rem' }}>
                                    <strong>Price:</strong> ₱{review.product?.price?.toLocaleString() || 'N/A'}
                                </p>
                                <p style={{ margin: '0 0 4px 0', fontSize: '0.875rem' }}>
                                    <strong>Product ID:</strong> {review.product?._id || 'N/A'}
                                </p>
                            </div>

                            <div style={{ marginBottom: '16px' }}>
                                <p style={{ margin: '0 0 8px 0', color: '#666', fontSize: '0.875rem' }}>
                                    <strong>Customer Information</strong>
                                </p>
                                <p style={{ margin: '0 0 4px 0', fontSize: '0.875rem' }}>
                                    <strong>Name:</strong> {review.user?.first_name} {review.user?.last_name}
                                </p>
                                <p style={{ margin: '0 0 4px 0', fontSize: '0.875rem' }}>
                                    <strong>Email:</strong> {review.user?.email || 'N/A'}
                                </p>
                            </div>

                            <div style={{ marginBottom: '16px' }}>
                                <p style={{ margin: '0 0 8px 0', color: '#666', fontSize: '0.875rem' }}>
                                    <strong>Review Content</strong>
                                </p>
                                <p style={{ margin: '0 0 4px 0', fontSize: '0.875rem' }}>
                                    <strong>Rating:</strong> {review.rating}/5 Stars
                                </p>
                                <p style={{ margin: '0 0 4px 0', fontSize: '0.875rem' }}>
                                    <strong>Comment:</strong> {review.comment || 'No comment'}
                                </p>
                            </div>

                            <div style={{ marginTop: '16px', display: 'flex', gap: '8px' }}>
                                <button
                                    style={{
                                        padding: '6px 12px',
                                        backgroundColor: '#0077B6',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '4px',
                                        cursor: 'pointer',
                                        fontSize: '0.875rem',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '4px'
                                    }}
                                    onClick={() => loadViewModal(review._id)}
                                >
                                    👁️ View Full Details
                                </button>
                                <button
                                    style={{
                                        padding: '6px 12px',
                                        backgroundColor: '#dc3545',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '4px',
                                        cursor: 'pointer',
                                        fontSize: '0.875rem',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '4px'
                                    }}
                                    onClick={() => deleteReview(review._id, review.product?._id)}
                                >
                                    🗑️ Delete
                                </button>
                            </div>
                        </div>
                    </Collapse>
                </TableCell>
            </TableRow>
        </>
    )
}

export default Reviews;