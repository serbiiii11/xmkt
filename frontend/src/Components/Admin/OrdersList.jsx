import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import MetaData from '../Layout/MetaData'
import Loader from '../Layout/Loader'
import Sidebar from './Layout/SideBar'
import { getToken } from '../Utils/helpers'
import axios from 'axios'
import jsPDF from 'jspdf'
import 'jspdf-autotable'

import Paper from '@mui/material/Paper'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import IconButton from '@mui/material/IconButton'
import Checkbox from '@mui/material/Checkbox'
import Collapse from '@mui/material/Collapse'
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown'
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp'
import DeleteIcon from '@mui/icons-material/Delete'
import VisibilityIcon from '@mui/icons-material/Visibility'
import DownloadIcon from '@mui/icons-material/Download'
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf'

import '../../Styles/admin.css'
import '../../Styles/orders-list.css'

const API_URL = import.meta.env.VITE_API

const OrdersList = () => {
    const navigate = useNavigate()
    const [loading, setLoading] = useState(true)
    const [orders, setOrders] = useState([])
    const [filteredOrders, setFilteredOrders] = useState([])
    const [searchTerm, setSearchTerm] = useState('')
    const [statusFilter, setStatusFilter] = useState('all')
    const [currentPage, setCurrentPage] = useState(1)
    const [pageSize, setPageSize] = useState(10)
    const [checkedId, setCheckedId] = useState([])
    const [selectAll, setSelectAll] = useState(false)
    const [isSidebarOpen, setIsSidebarOpen] = useState(false)

    const getAllOrders = async () => {
        try {
            setLoading(true)
            const config = {
                headers: {
                    'Authorization': `Bearer ${getToken()}`
                }
            }
            const { data } = await axios.get(`${API_URL}/admin/orders`, config)
            setOrders(data.orders || [])
            setFilteredOrders(data.orders || [])
        } catch (error) {
            console.error('Error fetching orders:', error)
            alert('Error fetching orders')
        } finally {
            setLoading(false)
        }
    }

    const handleSearch = (value) => {
        setSearchTerm(value)
        filterOrders(value, statusFilter)
    }

    const handleStatusFilter = (value) => {
        setStatusFilter(value)
        filterOrders(searchTerm, value)
    }

    const filterOrders = (search, status) => {
        let filtered = orders

        if (search) {
            filtered = filtered.filter(order =>
                order._id.toLowerCase().includes(search.toLowerCase()) ||
                (order.user?.name || '').toLowerCase().includes(search.toLowerCase())
            )
        }

        if (status !== 'all') {
            filtered = filtered.filter(order => order.orderStatus === status)
        }

        setFilteredOrders(filtered)
        setCurrentPage(1)
    }

    const getCurrentPageOrders = () => {
        const startIndex = (currentPage - 1) * pageSize
        const endIndex = startIndex + pageSize
        return filteredOrders.slice(startIndex, endIndex)
    }

    const totalPages = Math.ceil(filteredOrders.length / pageSize)

    const handleSelectAll = (checked) => {
        setSelectAll(checked)
        if (checked) {
            setCheckedId(getCurrentPageOrders().map(order => order._id))
        } else {
            setCheckedId([])
        }
    }

    const handleCheck = (id, checked) => {
        if (checked) {
            setCheckedId([...checkedId, id])
        } else {
            setCheckedId(checkedId.filter(item => item !== id))
        }
    }

    const deleteOrderHandler = async (id) => {
        if (!window.confirm('Are you sure you want to delete this order?')) return

        try {
            const config = {
                headers: {
                    'Authorization': `Bearer ${getToken()}`
                }
            }
            await axios.delete(`${API_URL}/admin/order/${id}`, config)
            setOrders(orders.filter(order => order._id !== id))
            setFilteredOrders(filteredOrders.filter(order => order._id !== id))
            alert('Order deleted successfully')
        } catch (error) {
            console.error('Error deleting order:', error)
            alert('Error deleting order')
        }
    }

    const bulkDelete = async () => {
        if (!window.confirm(`Delete ${checkedId.length} orders?`)) return

        try {
            const config = {
                headers: {
                    'Authorization': `Bearer ${getToken()}`
                }
            }
            for (const id of checkedId) {
                await axios.delete(`${API_URL}/admin/order/${id}`, config)
            }
            setOrders(orders.filter(order => !checkedId.includes(order._id)))
            setFilteredOrders(filteredOrders.filter(order => !checkedId.includes(order._id)))
            setCheckedId([])
            setSelectAll(false)
            alert('Orders deleted successfully')
        } catch (error) {
            console.error('Error deleting orders:', error)
            alert('Error deleting orders')
        }
    }

    const exportToCSV = () => {
        const headers = ['Order ID', 'Customer', 'Items', 'Amount', 'Status', 'Date']
        const data = filteredOrders.map(order => [
            order._id,
            order.user?.name || 'N/A',
            order.orderItems.length,
            order.totalPrice,
            order.orderStatus,
            new Date(order.createdAt).toLocaleDateString()
        ])
        const csv = [headers, ...data].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n')
        const blob = new Blob([csv], { type: 'text/csv' })
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `orders-${Date.now()}.csv`
        a.click()
    }

    const exportToPDF = () => {
        const doc = new jsPDF()
        const tableData = filteredOrders.map(order => [
            order._id.substring(0, 8),
            order.user?.name || 'N/A',
            order.orderItems.length,
            `₱${order.totalPrice}`,
            order.orderStatus,
            new Date(order.createdAt).toLocaleDateString()
        ])
        doc.autoTable({
            head: [['Order ID', 'Customer', 'Items', 'Amount', 'Status', 'Date']],
            body: tableData,
            margin: { top: 10 }
        })
        doc.save(`orders-${Date.now()}.pdf`)
    }

    useEffect(() => {
        getAllOrders()
    }, [])

    if (loading) return <Loader />

    const currentPageOrders = getCurrentPageOrders()

    return (
        <>
            <MetaData title={'All Orders'} />
            
            <div className="admin-layout">
                <button
                    className="sidebar-toggle-btn"
                    onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                >
                    <i className="fa fa-bars"></i>
                </button>

                <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

                <div className={`admin-content ${isSidebarOpen ? 'sidebar-open' : ''}`}>
                    <div className="orders-main-wrapper">
                        {/* Header */}
                        <div className="orders-header">
                            <h2 className="orders-title">📦 Orders Management</h2>
                            <p className="orders-subtitle"></p>
                        </div>

                        {/* Search and Filter Controls */}
                        <div className="orders-search-controls">
                            <input
                                type="text"
                                placeholder="🔍 Search by Order ID or Customer Name..."
                                value={searchTerm}
                                onChange={(e) => handleSearch(e.target.value)}
                                className="search-input"
                            />

                            <select
                                value={statusFilter}
                                onChange={(e) => handleStatusFilter(e.target.value)}
                                className="filter-select"
                            >
                                <option value="all">All Status</option>
                                <option value="Pending">Pending</option>
                                <option value="Processing">Processing</option>
                                <option value="Shipped">Shipped</option>
                                <option value="Delivered">Delivered</option>
                                <option value="Cancelled">Cancelled</option>
                            </select>

                            <div className="orders-export-buttons">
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
                        <div className="orders-table-wrapper">
                            <div className="orders-table-container">
                                <TableContainer component={Paper} sx={{ maxHeight: 'calc(100vh - 400px)', overflow: 'auto' }}>
                                    <Table stickyHeader aria-label="orders table">
                                        <TableHead>
                                            <TableRow>
                                                <TableCell sx={{ width: '40px' }} />
                                                <TableCell align="center" sx={{ width: '60px' }}>
                                                    <Checkbox
                                                        checked={selectAll}
                                                        indeterminate={checkedId.length > 0 && checkedId.length < currentPageOrders.length}
                                                        onChange={(e) => handleSelectAll(e.target.checked)}
                                                    />
                                                </TableCell>
                                                <TableCell>Order ID</TableCell>
                                                <TableCell align="right">Customer</TableCell>
                                                <TableCell align="right">Items</TableCell>
                                                <TableCell align="right">Amount</TableCell>
                                                <TableCell align="center">Status</TableCell>
                                                <TableCell align="right">Date</TableCell>
                                                <TableCell align="center" sx={{ width: '80px' }}>Actions</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {currentPageOrders.length > 0 ? (
                                                currentPageOrders.map((order) => (
                                                    <OrderRow
                                                        key={order._id}
                                                        order={order}
                                                        handleCheck={handleCheck}
                                                        isChecked={checkedId.includes(order._id)}
                                                        deleteOrder={deleteOrderHandler}
                                                    />
                                                ))
                                            ) : (
                                                <TableRow>
                                                    <TableCell colSpan={9} align="center" sx={{ py: 3 }}>
                                                        <div style={{ color: '#999' }}>No orders found</div>
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="orders-footer">
                            <div className="orders-action-buttons">
                                <button
                                    onClick={bulkDelete}
                                    disabled={checkedId.length === 0}
                                    className="btn-delete"
                                >
                                    🗑️ Delete ({checkedId.length})
                                </button>
                            </div>

                            <div className="orders-pagination">
                                <button
                                    onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                                    disabled={currentPage === 1}
                                    className="pagination-btn"
                                >
                                    ◀
                                </button>
                                <span className="pagination-info">
                                    Page {currentPage} of {totalPages}
                                </span>
                                <button
                                    onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                                    disabled={currentPage === totalPages}
                                    className="pagination-btn"
                                >
                                    ▶
                                </button>
                            </div>

                            <div className="orders-page-size">
                                <label htmlFor="pageSize">Orders per page:</label>
                                <select
                                    id="pageSize"
                                    value={pageSize}
                                    onChange={(e) => {
                                        setPageSize(parseInt(e.target.value))
                                        setCurrentPage(1)
                                    }}
                                >
                                    <option value="10">10</option>
                                    <option value="25">25</option>
                                    <option value="50">50</option>
                                    <option value="100">100</option>
                                </select>
                            </div>

                            <div className="orders-total-info">
                                Showing {(currentPage - 1) * pageSize + 1} to{' '}
                                {Math.min(currentPage * pageSize, filteredOrders.length)} of{' '}
                                {filteredOrders.length} orders
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

function OrderRow({ order, handleCheck, isChecked, deleteOrder }) {
    const [open, setOpen] = useState(false)

    const getCustomerName = (user) => {
        if (!user) return 'N/A'
        if (user.name) return user.name
        if (user.first_name && user.last_name) return `${user.first_name} ${user.last_name}`
        if (user.first_name) return user.first_name
        if (user.last_name) return user.last_name
        return 'N/A'
    }

    const getStatusColor = (status) => {
        switch (status) {
            case 'Pending': return '#ffc107'
            case 'Processing': return '#2196f3'
            case 'Shipped': return '#17a2b8'
            case 'Delivered': return '#28a745'
            case 'Cancelled': return '#dc3545'
            default: return '#6c757d'
        }
    }

    const getStatusBg = (status) => {
        switch (status) {
            case 'Pending': return '#fff3cd'
            case 'Processing': return '#d1ecf1'
            case 'Shipped': return '#cfe2ff'
            case 'Delivered': return '#d1e7dd'
            case 'Cancelled': return '#f8d7da'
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
                        onChange={(e) => handleCheck(order._id, e.target.checked)}
                    />
                </TableCell>
                <TableCell sx={{ minWidth: '200px', fontFamily: 'monospace', fontSize: '0.875rem' }}>
                    {order._id.substring(0, 12)}...
                </TableCell>
                <TableCell align="right">{getCustomerName(order.user)}</TableCell>
                <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                    {order.orderItems.length}
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 'bold', color: '#0077B6' }}>
                    ₱{order.totalPrice}
                </TableCell>
                <TableCell align="center">
                    <div
                        style={{
                            display: 'inline-block',
                            borderRadius: '4px',
                            backgroundColor: getStatusBg(order.orderStatus),
                            color: getStatusColor(order.orderStatus),
                            fontWeight: 'bold',
                            fontSize: '0.875rem',
                            padding: '4px 12px'
                        }}
                    >
                        {order.orderStatus}
                    </div>
                </TableCell>
                <TableCell align="right" sx={{ fontSize: '0.875rem', color: '#666' }}>
                    {new Date(order.createdAt).toLocaleDateString()}
                </TableCell>
                <TableCell align="center">
                    <Link to={`/admin/order/${order._id}`} style={{ textDecoration: 'none' }}>
                        <IconButton size="small" title="View Details" sx={{ color: '#0077B6' }}>
                            <VisibilityIcon sx={{ fontSize: 18 }} />
                        </IconButton>
                    </Link>
                </TableCell>
            </TableRow>
            <TableRow>
                <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={9}>
                    <Collapse in={open} timeout="auto" unmountOnExit>
                        <div style={{ margin: '16px' }}>
                            <h6 style={{ marginTop: 0, marginBottom: '12px', color: '#0077B6' }}>
                                Order Details
                            </h6>
                            
                            <div style={{ marginBottom: '16px' }}>
                                <p style={{ margin: '0 0 8px 0', color: '#666', fontSize: '0.875rem' }}>
                                    <strong>Shipping Information</strong>
                                </p>
                                <p style={{ margin: '0 0 4px 0', fontSize: '0.875rem' }}>
                                    {order.shippingInfo?.address}, {order.shippingInfo?.city}
                                </p>
                                <p style={{ margin: '0 0 4px 0', fontSize: '0.875rem' }}>
                                    {order.shippingInfo?.country} - {order.shippingInfo?.postalCode}
                                </p>
                                <p style={{ margin: '0', fontSize: '0.875rem' }}>
                                    Phone: {order.shippingInfo?.phoneNo}
                                </p>
                            </div>

                            <p style={{ margin: '0 0 8px 0', color: '#666', fontSize: '0.875rem' }}>
                                <strong>Order Items</strong>
                            </p>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                                <thead>
                                    <tr style={{ borderBottom: '1px solid #ddd' }}>
                                        <th style={{ textAlign: 'left', padding: '8px', backgroundColor: '#f5f5f5' }}>Product</th>
                                        <th style={{ textAlign: 'right', padding: '8px', backgroundColor: '#f5f5f5' }}>Qty</th>
                                        <th style={{ textAlign: 'right', padding: '8px', backgroundColor: '#f5f5f5' }}>Price</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {order.orderItems.map((item, index) => (
                                        <tr key={index} style={{ borderBottom: '1px solid #eee' }}>
                                            <td style={{ padding: '8px' }}>{item.name}</td>
                                            <td style={{ textAlign: 'right', padding: '8px' }}>{item.quantity}</td>
                                            <td style={{ textAlign: 'right', padding: '8px', fontWeight: 'bold' }}>₱{item.price}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            <div style={{ marginTop: '16px', display: 'flex', gap: '8px' }}>
                                <Link to={`/admin/order/${order._id}`} style={{ textDecoration: 'none' }}>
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
                                    >
                                        📋 View Full Details
                                    </button>
                                </Link>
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
                                    onClick={() => deleteOrder(order._id)}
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

export default OrdersList
