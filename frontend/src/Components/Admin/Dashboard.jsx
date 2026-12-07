import React, { useEffect, useState, useRef } from 'react'
import { Link } from 'react-router-dom';
import MetaData from '../Layout/MetaData'
import Loader from '../Layout/Loader'
import Sidebar from './Layout/SideBar'
import { getToken } from '../Utils/helpers';
import axios from 'axios'
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { Checkbox, FormControlLabel } from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import '../../Styles/dashboard.css';

const Dashboard = () => {
    const [products, setProducts] = useState([])
    const [error, setError] = useState('')
    const [orders, setOrders] = useState([])
    const [users, setUsers] = useState([])
    const [reviews, setReviews] = useState([])
    const [loading, setLoading] = useState(true)
    const [totalAmount, setTotalAmount] = useState(0)
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    
    // Date range filters
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    
    // Chart selection for PDF export
    const [selectedCharts, setSelectedCharts] = useState({
        sales: true,
        yearlySales: true,
        products: true,
        categories: true,
        orderStatus: true
    });
    
    // Chart refs for PDF export
    const salesChartRef = useRef(null);
    const yearlySalesChartRef = useRef(null);
    const productsChartRef = useRef(null);
    const categoriesChartRef = useRef(null);
    const orderStatusChartRef = useRef(null);

    // Chart data from API
    const [monthlySalesData, setMonthlySalesData] = useState([]);
    const [yearlySalesData, setYearlySalesData] = useState([]);
    const [topProductsData, setTopProductsData] = useState([]);
    const [categoryData, setCategoryData] = useState([]);
    const [orderStatusData, setOrderStatusData] = useState([]);
    const [outOfStockCount, setOutOfStockCount] = useState(0);

    // Fetch all dashboard data from the new API endpoint
    const fetchDashboardData = async () => {
        try {
            const params = {};
            if (startDate) params.startDate = startDate;
            if (endDate) params.endDate = endDate;

            const { data } = await axios.get(
                `${import.meta.env.VITE_API}/admin/dashboard`,
                { 
                    params,
                    headers: {
                        'Authorization': `Bearer ${getToken()}`
                    }
                }
            );

            if (data.success) {
                // Set stats
                const stats = data.data.stats;
                setTotalAmount(stats.totalSales || 0);
                
                // Set counts for cards
                setProducts(Array(stats.totalProducts).fill({})); // Create dummy array for count
                setOrders(Array(stats.totalOrders).fill({}));
                setUsers(Array(stats.totalUsers).fill({}));
                
                // Store the actual chart data
                setMonthlySalesData(data.data.monthlySales || []);
                setYearlySalesData(data.data.yearlySales || []); // NEW: Yearly sales data
                setTopProductsData(data.data.topProducts || []);
                setCategoryData(data.data.categoryDistribution || []);
                setOrderStatusData(data.data.orderStatusDistribution || []);
                
                // Store out of stock count
                setOutOfStockCount(stats.outOfStock || 0);
            }
        } catch (error) {
            console.error('Error loading dashboard data:', error);
            toast.error('Error loading dashboard data');
        }
    }

    // Chart data functions now return data from API
    const getSalesChartData = () => {
        return monthlySalesData;
    }

    const getYearlySalesChartData = () => {
        return yearlySalesData;
    }

    const getMostOrderedProductsData = () => {
        return topProductsData;
    }

    const getCategoryChartData = () => {
        return categoryData;
    }

    const getOrderStatusChartData = () => {
        return orderStatusData;
    }

    // Colors for pie charts
    const COLORS = ['#0077B6', '#36a2eb', '#ffce56', '#4bc0c0', '#9966ff', '#ff9f40'];

    // Export charts to PDF
    const exportToPDF = async () => {
        const pdf = new jsPDF('p', 'mm', 'a4');
        let yPosition = 20;
        
        pdf.setFontSize(18);
        pdf.text('Dashboard Report', 105, yPosition, { align: 'center' });
        yPosition += 10;
        
        pdf.setFontSize(11);
        pdf.text(`Generated: ${new Date().toLocaleString()}`, 105, yPosition, { align: 'center' });
        yPosition += 5;
        
        if (startDate || endDate) {
            const dateRange = `Date Range: ${startDate || 'Start'} to ${endDate || 'End'}`;
            pdf.text(dateRange, 105, yPosition, { align: 'center' });
            yPosition += 10;
        } else {
            yPosition += 10;
        }
        
        const charts = [
            { ref: salesChartRef, selected: selectedCharts.sales, title: 'Monthly Sales' },
            { ref: yearlySalesChartRef, selected: selectedCharts.yearlySales, title: 'Yearly Sales' },
            { ref: productsChartRef, selected: selectedCharts.products, title: 'Most Ordered Products' },
            { ref: categoriesChartRef, selected: selectedCharts.categories, title: 'Product Categories' },
            { ref: orderStatusChartRef, selected: selectedCharts.orderStatus, title: 'Order Status' }
        ];
        
        for (const chart of charts) {
            if (chart.selected && chart.ref.current) {
                const canvas = await html2canvas(chart.ref.current);
                const imgData = canvas.toDataURL('image/png');
                
                if (yPosition > 250) {
                    pdf.addPage();
                    yPosition = 20;
                }
                
                pdf.setFontSize(14);
                pdf.text(chart.title, 105, yPosition, { align: 'center' });
                yPosition += 10;
                
                const imgWidth = 170;
                const imgHeight = (canvas.height * imgWidth) / canvas.width;
                pdf.addImage(imgData, 'PNG', 20, yPosition, imgWidth, imgHeight);
                yPosition += imgHeight + 15;
            }
        }
        
        pdf.save(`dashboard_report_${new Date().toISOString().split('T')[0]}.pdf`);
        toast.success('Dashboard exported to PDF');
    }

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

    useEffect(() => {
        const loadDashboard = async () => {
            setLoading(true);
            await fetchDashboardData();
            setLoading(false);
        };
        
        loadDashboard();
    }, [startDate, endDate])

    return (
        <>
            <MetaData title={'Admin Dashboard'} />
            
            <div className="admin-layout">
                {/* Hamburger menu button */}
                <button 
                    className="sidebar-toggle-btn"
                    onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                >
                    <i className="fa fa-bars"></i>
                </button>

                {/* Sidebar */}
                <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

                {/* Main Content */}
                <div className={`admin-content ${isSidebarOpen ? 'sidebar-open' : ''}`}>
                    <div className="dashboard-main-wrapper">
                        {/* Header */}
                        <div className="dashboard-header">
                            <h2 className="dashboard-title">📊 Dashboard</h2>
                            <p className="dashboard-subtitle"></p>
                        </div>

                        {loading ? <Loader /> : (
                            <>
                                {/* Stats Cards */}
                                <div className="dashboard-stats-grid">
                                    <div className="stat-card total-sales">
                                        <div className="stat-icon">💰</div>
                                        <div className="stat-content">
                                            <div className="stat-label">Total Sales</div>
                                            <div className="stat-value">₱{totalAmount.toFixed ? totalAmount.toFixed(2) : '0.00'}</div>
                                        </div>
                                    </div>

                                    <div className="stat-card products">
                                        <div className="stat-icon">📦</div>
                                        <div className="stat-content">
                                            <div className="stat-label">Products</div>
                                            <div className="stat-value">{products.length}</div>
                                        </div>
                                        <Link to="/admin/products" className="stat-link">View Details →</Link>
                                    </div>

                                    <div className="stat-card orders">
                                        <div className="stat-icon">🛒</div>
                                        <div className="stat-content">
                                            <div className="stat-label">Orders</div>
                                            <div className="stat-value">{orders.length}</div>
                                        </div>
                                        <Link to="/admin/orders" className="stat-link">View Details →</Link>
                                    </div>

                                    <div className="stat-card users">
                                        <div className="stat-icon">👥</div>
                                        <div className="stat-content">
                                            <div className="stat-label">Users</div>
                                            <div className="stat-value">{users.length}</div>
                                        </div>
                                        <Link to="/admin/users" className="stat-link">View Details →</Link>
                                    </div>

                                    <div className="stat-card out-of-stock">
                                        <div className="stat-icon">⚠️</div>
                                        <div className="stat-content">
                                            <div className="stat-label">Out of Stock</div>
                                            <div className="stat-value">{outOfStockCount}</div>
                                        </div>
                                    </div>
                                </div>

                                {/* Date Range Filter & Export */}
                                <div className="dashboard-controls">
                                    <div className="dashboard-filters">
                                        <div className="filter-group">
                                            <label htmlFor="start-date">Start Date</label>
                                            <input
                                                id="start-date"
                                                type="date"
                                                value={startDate}
                                                onChange={(e) => setStartDate(e.target.value)}
                                                className="filter-input"
                                            />
                                        </div>
                                        <div className="filter-group">
                                            <label htmlFor="end-date">End Date</label>
                                            <input
                                                id="end-date"
                                                type="date"
                                                value={endDate}
                                                onChange={(e) => setEndDate(e.target.value)}
                                                className="filter-input"
                                            />
                                        </div>
                                        <button 
                                            onClick={() => { setStartDate(''); setEndDate(''); }}
                                            className="btn-clear"
                                        >
                                            ✕ Clear
                                        </button>
                                    </div>

                                    <div className="dashboard-export">
                                        <button
                                            onClick={exportToPDF}
                                            className="export-btn"
                                            title="Export to PDF"
                                        >
                                            <PictureAsPdfIcon sx={{ fontSize: 16 }} />
                                            Export PDF
                                        </button>
                                    </div>
                                </div>

                                {/* Chart Selection */}
                                <div className="dashboard-chart-selection">
                                    <label>Select Charts to Export:</label>
                                    <div className="chart-checkboxes">
                                        <FormControlLabel
                                            control={<Checkbox checked={selectedCharts.sales} onChange={(e) => setSelectedCharts({...selectedCharts, sales: e.target.checked})} />}
                                            label="Monthly Sales"
                                        />
                                        <FormControlLabel
                                            control={<Checkbox checked={selectedCharts.yearlySales} onChange={(e) => setSelectedCharts({...selectedCharts, yearlySales: e.target.checked})} />}
                                            label="Yearly Sales"
                                        />
                                        <FormControlLabel
                                            control={<Checkbox checked={selectedCharts.products} onChange={(e) => setSelectedCharts({...selectedCharts, products: e.target.checked})} />}
                                            label="Top Products"
                                        />
                                        <FormControlLabel
                                            control={<Checkbox checked={selectedCharts.categories} onChange={(e) => setSelectedCharts({...selectedCharts, categories: e.target.checked})} />}
                                            label="Categories"
                                        />
                                        <FormControlLabel
                                            control={<Checkbox checked={selectedCharts.orderStatus} onChange={(e) => setSelectedCharts({...selectedCharts, orderStatus: e.target.checked})} />}
                                            label="Order Status"
                                        />
                                    </div>
                                </div>

                                {/* Charts */}
                                <div className="dashboard-charts">
                                    {/* Monthly Sales Chart */}
                                    <div className="chart-container full-width">
                                        <div className="chart-card" ref={salesChartRef}>
                                            <h3 className="chart-title">📈 Monthly Sales</h3>
                                            <ResponsiveContainer width="100%" height={300}>
                                                <LineChart data={getSalesChartData()}>
                                                    <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                                                    <XAxis dataKey="month" stroke="#666" />
                                                    <YAxis stroke="#666" />
                                                    <Tooltip 
                                                        contentStyle={{ backgroundColor: '#fff', border: '1px solid #0077B6', borderRadius: '4px' }}
                                                    />
                                                    <Legend />
                                                    <Line 
                                                        type="monotone" 
                                                        dataKey="sales" 
                                                        stroke="#0077B6" 
                                                        strokeWidth={2}
                                                        fill="#0077B6"
                                                        name="Sales (₱)"
                                                    />
                                                </LineChart>
                                            </ResponsiveContainer>
                                        </div>
                                    </div>

                                    {/* Yearly Sales Chart */}
                                    <div className="chart-container full-width">
                                        <div className="chart-card" ref={yearlySalesChartRef}>
                                            <h3 className="chart-title">📊 Yearly Sales</h3>
                                            <ResponsiveContainer width="100%" height={300}>
                                                <BarChart data={getYearlySalesChartData()}>
                                                    <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                                                    <XAxis dataKey="year" stroke="#666" />
                                                    <YAxis stroke="#666" />
                                                    <Tooltip 
                                                        contentStyle={{ backgroundColor: '#fff', border: '1px solid #0077B6', borderRadius: '4px' }}
                                                    />
                                                    <Legend />
                                                    <Bar 
                                                        dataKey="sales" 
                                                        fill="#0077B6" 
                                                        name="Sales (₱)"
                                                    />
                                                </BarChart>
                                            </ResponsiveContainer>
                                        </div>
                                    </div>

                                    {/* Most Ordered Products Chart */}
                                    <div className="chart-container half-width">
                                        <div className="chart-card" ref={productsChartRef}>
                                            <h3 className="chart-title">🏆 Top 10 Products</h3>
                                            <ResponsiveContainer width="100%" height={300}>
                                                <BarChart data={getMostOrderedProductsData()}>
                                                    <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                                                    <XAxis 
                                                        dataKey="name" 
                                                        stroke="#666" 
                                                        angle={-45}
                                                        textAnchor="end"
                                                        height={100}
                                                    />
                                                    <YAxis stroke="#666" />
                                                    <Tooltip 
                                                        contentStyle={{ backgroundColor: '#fff', border: '1px solid #0077B6', borderRadius: '4px' }}
                                                    />
                                                    <Legend />
                                                    <Bar dataKey="units" fill="#0077B6" name="Units Sold" />
                                                </BarChart>
                                            </ResponsiveContainer>
                                        </div>
                                    </div>

                                    {/* Product Categories Chart */}
                                    <div className="chart-container half-width">
                                        <div className="chart-card" ref={categoriesChartRef}>
                                            <h3 className="chart-title">🏷️ Categories Distribution</h3>
                                            <ResponsiveContainer width="100%" height={300}>
                                                <PieChart>
                                                    <Pie
                                                        data={getCategoryChartData()}
                                                        cx="50%"
                                                        cy="50%"
                                                        labelLine={false}
                                                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                                        outerRadius={80}
                                                        fill="#8884d8"
                                                        dataKey="value"
                                                    >
                                                        {getCategoryChartData().map((entry, index) => (
                                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                        ))}
                                                    </Pie>
                                                    <Tooltip 
                                                        contentStyle={{ backgroundColor: '#fff', border: '1px solid #0077B6', borderRadius: '4px' }}
                                                    />
                                                    <Legend />
                                                </PieChart>
                                            </ResponsiveContainer>
                                        </div>
                                    </div>

                                    {/* Order Status Chart */}
                                    <div className="chart-container half-width">
                                        <div className="chart-card" ref={orderStatusChartRef}>
                                            <h3 className="chart-title">📋 Order Status Distribution</h3>
                                            <ResponsiveContainer width="100%" height={300}>
                                                <PieChart>
                                                    <Pie
                                                        data={getOrderStatusChartData()}
                                                        cx="50%"
                                                        cy="50%"
                                                        labelLine={false}
                                                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                                        outerRadius={80}
                                                        fill="#8884d8"
                                                        dataKey="value"
                                                    >
                                                        {getOrderStatusChartData().map((entry, index) => (
                                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                        ))}
                                                    </Pie>
                                                    <Tooltip 
                                                        contentStyle={{ backgroundColor: '#fff', border: '1px solid #0077B6', borderRadius: '4px' }}
                                                    />
                                                    <Legend />
                                                </PieChart>
                                            </ResponsiveContainer>
                                        </div>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </>
    )
}

export default Dashboard