import React, { useState, useEffect, useRef } from 'react';
import "primereact/resources/themes/lara-light-cyan/theme.css";
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { getToken, getUser, isAdmin } from '../Utils/helpers';

// Icons and Imported Components
import Button from '@mui/material/Button';
import { CSSTransition } from 'react-transition-group';
import { productSchema, productEditSchema } from '../Utils/validationSchema';

// Modals
import EditModal from "./Layout/EditModal";
import InfoModal from "./Layout/InfoModal";
import CreateModal from "./Layout/CreateModal";

import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';

import { IconButton, Typography, TextField, InputLabel } from '@mui/material';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import SearchIcon from '@mui/icons-material/Search';
import DownloadIcon from '@mui/icons-material/Download';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import StarIcon from '@mui/icons-material/Star';

import Checkbox from '@mui/material/Checkbox';
import Collapse from '@mui/material/Collapse';
import Box from '@mui/material/Box';
import NavigateBeforeIcon from '@mui/icons-material/NavigateBefore';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// Import Sidebar
import Sidebar from './Layout/SideBar';
import MetaData from '../Layout/MetaData';
import '../../Styles/products-list.css';

const ProductList = () => {
  const navigate = useNavigate();
  const createRef = useRef(null);
  const editRef = useRef(null);
  const infoRef = useRef(null);

  // User and Auth
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);

  // CRUD Necessities
  const [apiData, setApiData] = useState([]);
  const [flattenData, setFlattenData] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openModal, setOpenModal] = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [infoModal, setInfoModal] = useState(false);
  const [imagesPreview, setImagesPreview] = useState([]);
  const [checkedId, setCheckedId] = useState([]);
  const [selectAll, setSelectAll] = useState(false);
  const [formState, setFormState] = useState({
    _id: '',
    name: '',
    price: '',
    description: '',
    category: '',
    stock: '',
    images: [],
    existingImages: []
  });

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Pagination
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(4);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  // Search and Filter
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [filteredData, setFilteredData] = useState([]);

  // Check authentication on mount
  useEffect(() => {
    const currentUser = getUser();
    const currentToken = getToken();
    
    if (!currentUser || !currentToken) {
      navigate('/login');
      return;
    }

    if (currentUser.role !== 'admin') {
      navigate('/');
      return;
    }

    setUser(currentUser);
    setToken(currentToken);
  }, [navigate]);

  // Get axios config with auth header
  const getAxiosConfig = () => ({
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });

  const onChange = e => {
    const files = Array.from(e.target.files);

    if (files.length === 0) return;

    setImagesPreview([]);

    const fileObjects = [];
    const newPreviews = [];

    files.forEach(file => {
      fileObjects.push(file);

      const reader = new FileReader();
      reader.onload = () => {
        if (reader.readyState === 2) {
          newPreviews.push(reader.result);
          if (newPreviews.length === files.length) {
            setImagesPreview(newPreviews);
          }
        }
      };
      reader.readAsDataURL(file);
    });

    setFormState((prevState) => ({
      ...prevState,
      images: fileObjects,
    }));
  }

  const resetFormstate = () => {
    setFormState({
      _id: '',
      name: '',
      price: '',
      description: '',
      category: '',
      stock: '',
      images: [],
      existingImages: []
    });
    setImagesPreview([]);
  }

  const loadModalCreate = () => {
    resetFormstate();
    setOpenModal(true);
  }

  const loadDataGen = async (id) => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_API}/product/${id}`, getAxiosConfig());
      const productData = response.data.data;
      
      setFormState({
        _id: id,
        name: productData.name,
        price: productData.price,
        description: productData.description,
        category: productData.category?._id || '',
        stock: productData.stock,
        images: [],
        existingImages: productData.images || []
      });

      const imagePreviews = (productData.images || []).map(image => image.url);
      setImagesPreview(imagePreviews);

      return productData;
    } catch (error) {
      console.error('Error loading product data:', error);
      
      if (error.response?.status === 401 || error.response?.status === 403) {
        alert('Unauthorized. Please log in as admin.');
        navigate('/login');
      } else {
        alert('Failed to load product data');
      }
    }
  }

  const loadDataByIdEdit = async (id) => {
    resetFormstate();
    await loadDataGen(id);
    setEditModal(true);
  }

  const loadDataByIdInfo = async (id) => {
    resetFormstate();
    const productData = await loadDataGen(id);

    setFormState(prev => ({
      ...prev,
      images: productData.images || [],
      existingImages: []
    }));

    setInfoModal(true);
  }

  const handleSubmit = async (validatedData) => {
    if (!token) {
      alert('Please log in to create products');
      navigate('/login');
      return;
    }

    try {
      const base64Images = await Promise.all(
        Array.from(validatedData.images).map(file => {
          return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
          });
        })
      );

      const productData = {
        name: validatedData.name.trim(),
        price: parseFloat(validatedData.price),
        description: validatedData.description.trim(),
        category: validatedData.category,
        stock: parseInt(validatedData.stock),
        images: base64Images
      };

      console.log('Sending product data:', productData);

      const response = await axios.post(`${import.meta.env.VITE_API}/product/`, productData, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        timeout: 30000,
      });

      if (response.data.success) {
        alert('Product created successfully!');
        setOpenModal(false);
        resetFormstate();
        fetchProducts();
      }
    } catch (error) {
      console.error('Error creating product:', error);
      console.error('Error response:', error.response?.data);

      if (error.response?.status === 401 || error.response?.status === 403) {
        alert('Unauthorized. Please log in as admin.');
        navigate('/login');
      } else {
        const errorMessage = error.response?.data?.message || error.message || 'Failed to create product';
        alert('Failed to create product: ' + errorMessage);
      }
    }
  };

 const handleUpdate = async (validatedData) => {
    if (!token) {
      alert('Please log in to update products');
      navigate('/login');
      return;
    }

    try {
      const priceValue = parseFloat(validatedData.price);

      const productData = {
        name: validatedData.name,
        price: priceValue,
        description: validatedData.description,
        category: validatedData.category,
        stock: parseInt(validatedData.stock)
      };

      if (validatedData.images && validatedData.images.length > 0) {
        console.log('New images provided, replacing existing images');
        productData.images = validatedData.images;
      } else {
        console.log('No new images provided, keeping existing images');
        productData.images = formState.existingImages;
      }

      console.log('Updating product with data:', productData);

      const response = await axios.put(
        `${import.meta.env.VITE_API}/product/${formState._id}`,
        productData,
        {
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          timeout: 60000
        }
      );

      if (response.data.success) {
        alert('Product updated successfully!');
        setEditModal(false);
        resetFormstate();
        fetchProducts();
      }

    } catch (error) {
      console.error('Error updating product:', error);
      console.error('Error response:', error.response?.data);
      
      if (error.response?.status === 401 || error.response?.status === 403) {
        alert('Unauthorized. Please log in as admin.');
        navigate('/login');
      } else {
        alert('Failed to update product: ' + (error.response?.data?.message || error.message));
      }
    }
  };

  const handleDelete = async (id) => {
    if (!token) {
      alert('Please log in to delete products');
      navigate('/login');
      return;
    }

    try {
      const response = await axios.delete(
        `${import.meta.env.VITE_API}/product/${id}`,
        getAxiosConfig()
      );
      
      if (response.data.success) {
        setCheckedId((prevChecked) => prevChecked.filter((checkedId) => checkedId !== id));

        setApiData((prevData) => prevData.filter((product) => product._id !== id));
        setFlattenData((prevData) => prevData.filter((product) => product.id !== id));

        setTotal((prevTotal) => prevTotal - 1);

        setTotalPages((prevPages) => {
          const newTotal = total - 1;
          const newPages = Math.ceil(newTotal / limit);

          if (page > newPages && newPages > 0) {
            setPage(newPages);
          }

          return newPages;
        });

        alert('Product deleted successfully!');

        if (flattenData.length === 1 && page > 1) {
          setPage(prev => prev - 1);
        } else {
          fetchProducts();
        }
      }
    } catch (error) {
      console.error('Error deleting product:', error);
      
      if (error.response?.status === 401 || error.response?.status === 403) {
        alert('Unauthorized. Please log in as admin.');
        navigate('/login');
      } else {
        const errorMessage = error.response?.data?.message || error.message || 'Failed to delete product';
        alert('Failed to delete product: ' + errorMessage);
      }
    }
  };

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

  // Fetch categories
  useEffect(() => {
    if (!token) return;

    const fetchCategories = async () => {
      try {
        const response = await axios.get(`${import.meta.env.VITE_API}/category`);

        if (response.data.success) {
          setCategories(response.data.data);
        }
      } catch (error) {
        console.error('Error fetching categories:', error);
      }
    };

    fetchCategories();
  }, [token]);

  // Fetch products function
  const fetchProducts = async () => {
    if (!token) return;

    try {
      setLoading(true);
      const response = await axios.get(`${import.meta.env.VITE_API}/product?page=${page}&limit=${limit}`);

      if (response.data.success) {
        const products = response.data.data;

        const productsWithReviews = await Promise.all(
          products.map(async (product) => {
            try {
              const reviewsResponse = await axios.get(`${import.meta.env.VITE_API}/review`);
              if (reviewsResponse.data.success) {
                const productReviews = reviewsResponse.data.data.filter(
                  review => review.product?._id === product._id
                );

                const totalRating = productReviews.reduce((sum, review) => sum + review.rating, 0);
                const averageRating = productReviews.length > 0
                  ? (totalRating / productReviews.length).toFixed(1)
                  : 0;

                return {
                  ...product,
                  ratings: parseFloat(averageRating),
                  numOfReviews: productReviews.length
                };
              }
              return product;
            } catch (error) {
              console.error(`Error fetching reviews for product ${product._id}:`, error);
              return product;
            }
          })
        );

        setApiData(productsWithReviews);
        setTotal(response.data.pagination?.total || productsWithReviews.length);
        setTotalPages(response.data.pagination?.pages || Math.ceil(productsWithReviews.length / limit));
      } else {
        setError('Failed to fetch products');
      }
    } catch (err) {
      console.error('Error fetching data:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchProducts();
    }
  }, [page, limit, token]);

  useEffect(() => {
    if (apiData.length > 0) {
      const flattened = apiData.map(product => ({
        id: product._id,
        name: product.name || 'No Name',
        price: product.price || 0,
        description: product.description || 'No Description',
        category: product.category?.name || 'No Category',
        categoryId: product.category?._id || '',
        stock: product.stock || 0,
        ratings: product.ratings || 0,
        numOfReviews: product.numOfReviews || 0,
        images: Array.isArray(product.images) ? product.images : [],
        createdAt: new Date(product.createdAt).toLocaleString(),
      }));
      setFlattenData(flattened);
      setFilteredData(flattened);
    }
  }, [apiData]);

  useEffect(() => {
    let filtered = [...flattenData];

    if (categoryFilter !== 'all') {
      filtered = filtered.filter(product => product.categoryId === categoryFilter);
    }

    if (searchTerm) {
      filtered = filtered.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.id.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredData(filtered);
  }, [searchTerm, categoryFilter, flattenData]);

  const exportToCSV = () => {
    const csvData = filteredData.map(product => ({
      'Product ID': product.id,
      'Name': product.name,
      'Price': product.price,
      'Category': product.category,
      'Stock': product.stock,
      'Ratings': product.ratings,
      'Reviews': product.numOfReviews,
      'Created': product.createdAt
    }));

    const headers = Object.keys(csvData[0]).join(',');
    const rows = csvData.map(row => Object.values(row).map(val => `"${val}"`).join(','));
    const csv = [headers, ...rows].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `products_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    alert('Products exported to CSV');
  };

  const exportToPDF = () => {
    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text('Products Report', 14, 22);

    doc.setFontSize(11);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 30);
    doc.text(`Total Products: ${filteredData.length}`, 14, 36);

    const tableData = filteredData.map(product => [
      product.id.substring(0, 8) + '...',
      product.name.substring(0, 20),
      `₱${product.price}`,
      product.category,
      product.stock,
      product.ratings
    ]);

    autoTable(doc, {
      head: [['Product ID', 'Name', 'Price', 'Category', 'Stock', 'Rating']],
      body: tableData,
      startY: 42,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [0, 119, 182] }
    });

    doc.save(`products_${new Date().toISOString().split('T')[0]}.pdf`);
    alert('Products exported to PDF');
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
      const allIds = flattenData.map(row => row.id);
      setCheckedId(allIds);
    } else {
      setCheckedId([]);
    }
  };

  useEffect(() => {
    if (flattenData.length > 0) {
      setSelectAll(checkedId.length === flattenData.length);
    }
  }, [checkedId, flattenData]);

  const bulkDelete = async () => {
    if (checkedId.length === 0) {
      alert('Please select at least one product to delete');
      return;
    }

    if (!token) {
      alert('Please log in to delete products');
      navigate('/login');
      return;
    }

    if (window.confirm(`Are you sure you want to delete ${checkedId.length} product(s)?`)) {
      try {
        const deleteCount = checkedId.length;

        const deletePromises = checkedId.map(id =>
          axios.delete(`${import.meta.env.VITE_API}/product/${id}`, getAxiosConfig())
        );

        await Promise.all(deletePromises);

        setApiData((prevData) =>
          prevData.filter((product) => !checkedId.includes(product._id))
        );
        setFlattenData((prevData) =>
          prevData.filter((product) => !checkedId.includes(product.id))
        );

        setCheckedId([]);
        setSelectAll(false);

        setTotal((prevTotal) => prevTotal - deleteCount);

        const newTotal = total - deleteCount;
        const newPages = Math.ceil(newTotal / limit);
        setTotalPages(newPages);

        if (page > newPages && newPages > 0) {
          setPage(newPages);
        }

        alert(`Successfully deleted ${deleteCount} product(s)!`);

        fetchProducts();

      } catch (error) {
        console.error('Bulk delete error:', error);
        
        if (error.response?.status === 401 || error.response?.status === 403) {
          alert('Unauthorized. Please log in as admin.');
          navigate('/login');
        } else {
          alert('Some products failed to delete. Please try again.');
        }
        fetchProducts();
      }
    }
  };

  const modalData = {
    title: 'Product',
    content: 'product.',
    fields: [
      {
        label: 'Product Name',
        type: 'text',
        name: 'name',
        placeholder: 'Enter Product Name',
        className: 'input-field',
        value: formState.name,
        required: true,
      },
      {
        label: 'Price',
        type: 'number',
        name: 'price',
        placeholder: 'Enter Price',
        value: formState.price,
        required: true,
        min: 0,
        step: '0.01'
      },
      {
        label: 'Description',
        type: 'textarea',
        name: 'description',
        placeholder: 'Enter Description',
        value: formState.description,
        required: true,
      },
      {
        label: 'Category',
        type: 'select',
        name: 'category',
        value: formState.category,
        required: true,
        options: categories.map(cat => ({ value: cat._id, label: cat.name }))
      },
      {
        label: 'Stock',
        type: 'number',
        name: 'stock',
        placeholder: 'Enter Stock Quantity',
        value: formState.stock,
        required: true,
        min: 0,
      },
      {
        label: 'Images',
        type: 'file',
        name: 'images',
        id: 'custom_file',
        required: false,
        multiple: true,
      },
    ]
  };

  if (loading) return <div>Loading products...</div>;
  if (error) return <div>Error: {error}</div>;
  if (!user) return <div>Checking authentication...</div>;

  return (
    <>
      <MetaData title={'Products Management'} />

      <div className="admin-layout">
        <button
          className="sidebar-toggle-btn"
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        >
          <i className="fa fa-bars"></i>
        </button>

        <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} user={user} />

        <div className={`admin-content ${isSidebarOpen ? 'sidebar-open' : ''}`}>
          <div className="container-fluid">
            {/* Header */}
            <div className="products-header">
              <h1>Products Management</h1>
            </div>

            {/* Main Container */}
            <div className="products-main-wrapper">
              {/* Search and Controls */}
              <div className="products-search-controls">
                <input
                  type="text"
                  placeholder="Search by Name, Category or ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />

                <label htmlFor="category-filter" className="products-search-label">Category:</label>
                <select
                  id="category-filter"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                >
                  <option value="all">All Categories</option>
                  {categories.map(cat => (
                    <option key={cat._id} value={cat._id}>{cat.name}</option>
                  ))}
                </select>
                
                <div className="products-export-buttons">
                  <button onClick={exportToCSV} title="Export to CSV">
                    <DownloadIcon sx={{ fontSize: 16 }} />
                    CSV
                  </button>
                  <button onClick={exportToPDF} title="Export to PDF">
                    <PictureAsPdfIcon sx={{ fontSize: 16 }} />
                    PDF
                  </button>
                </div>
              </div>
                                {/* Table Container */}
              <div className="products-table-wrapper">
                <div className="products-table-container">
                  <TableContainer component={Paper} sx={{ maxHeight: 'calc(100vh - 300px)', overflow: 'auto' }}>
                    <Table aria-label="collapsible table">
                      <TableHead sx={{ backgroundColor: '#CAF0F8' }}>
                        <TableRow>
                          <TableCell />
                          <TableCell align="center">
                            <Checkbox
                              checked={selectAll}
                              indeterminate={checkedId.length > 0 && checkedId.length < flattenData.length}
                              onChange={(e) => handleSelectAll(e.target.checked)}
                              inputProps={{ 'aria-label': 'select all products' }}
                              sx={{
                                color: '#0077B6',
                                '&.Mui-checked': {
                                  color: '#0077B6',
                                },
                                '&.MuiCheckbox-indeterminate': {
                                  color: '#0077B6',
                                },
                              }}
                            />
                          </TableCell>
                          <TableCell sx={{ fontWeight: 700, color: '#03045E' }}>ID</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 700, color: '#03045E' }}>Name</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 700, color: '#03045E' }}>Price</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 700, color: '#03045E' }}>Category</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 700, color: '#03045E' }}>Stock</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 700, color: '#03045E' }}>Rating</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {filteredData ? (
                          filteredData.length > 0 ? (
                            filteredData.map((row) => (
                              <Row
                                key={row.id}
                                row={row}
                                handleCheck={handleCheck}
                                isChecked={checkedId.includes(row.id)}
                                loadEditModal={loadDataByIdEdit}
                                loadInfoModal={loadDataByIdInfo}
                                deleteProduct={handleDelete}
                                isAdmin={user?.role === 'admin'}
                              />
                            ))
                          ) : (
                            <TableRow>
                              <TableCell colSpan={9} align="center" sx={{ py: 8 }}>
                                <div className="products-empty-state">
                                  <div className="products-empty-state-icon">📦</div>
                                  <div className="products-empty-state-text">No products found</div>
                                  <div className="products-empty-state-subtext">Try adjusting your search criteria</div>
                                </div>
                              </TableCell>
                            </TableRow>
                          )
                        ) : null}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </div>
              </div>

              {/* Footer */}
              <div className="products-footer">
                <div className="products-footer-left">
                  <div className="products-action-buttons">
                    <button className="create-btn" onClick={loadModalCreate}>
                      ➕ Create New Product
                    </button>
                    <button 
                      className="delete-btn" 
                      onClick={bulkDelete} 
                      disabled={checkedId.length === 0}
                    >
                      🗑️ Bulk Delete {checkedId.length > 0 ? `(${checkedId.length})` : ''}
                    </button>
                  </div>
                </div>

                <div className="products-footer-right">
                  <div className="products-page-size">
                    <label htmlFor="page-size">Show:</label>
                    <select
                      id="page-size"
                      value={limit}
                      onChange={(e) => {
                        setLimit(Number(e.target.value));
                        setPage(1);
                      }}
                    >
                      <option value={4}>4 per page</option>
                      <option value={8}>8 per page</option>
                      <option value={12}>12 per page</option>
                      <option value={20}>20 per page</option>
                    </select>
                    <span>Total: {total}</span>
                  </div>

                  <div className="products-pagination">
                    <button
                      disabled={page === 1}
                      onClick={() => setPage(prev => Math.max(1, prev - 1))}
                      title="Previous page"
                    >
                      ◀
                    </button>
                    <span className="products-pagination-info">
                      Page {page} of {totalPages}
                    </span>
                    <button
                      disabled={page === totalPages}
                      onClick={() => setPage(prev => Math.min(totalPages, prev + 1))}
                      title="Next page"
                    >
                      ▶
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <CSSTransition
        in={openModal}
        timeout={300}
        classNames="modal"
        unmountOnExit
        nodeRef={createRef}
      >
        <CreateModal
          ref={createRef}
          setOpenModal={setOpenModal}
          modalData={modalData}
          handleSubmit={handleSubmit}
          imagesPreview={imagesPreview}
          setImagesPreview={setImagesPreview}
          validationSchema={productSchema}
        />
      </CSSTransition>

      <CSSTransition
        in={editModal}
        timeout={300}
        classNames="modal"
        unmountOnExit
        nodeRef={editRef}
      >
        <EditModal
          ref={editRef}
          setOpenModal={setEditModal}
          modalData={modalData}
          handleUpdate={handleUpdate}
          formState={formState}
          imagesPreview={imagesPreview}
          setImagesPreview={setImagesPreview}
          validationSchema={productEditSchema}
        />
      </CSSTransition>

      <CSSTransition
        in={infoModal}
        timeout={300}
        classNames="modal"
        unmountOnExit
        nodeRef={infoRef}
      >
        <InfoModal
          ref={infoRef}
          setOpenModal={setInfoModal}
          modalData={modalData}
          formState={formState}
          categories={categories}
        />
      </CSSTransition>
    </>
  );
}

function Row(props) {
  const { row, handleCheck, isChecked, loadEditModal, loadInfoModal, deleteProduct, isAdmin } = props;
  const [open, setOpen] = useState(false);

  return (
    <React.Fragment>
      <TableRow sx={{ 
        '& > *': { borderBottom: 'unset' },
        '&:hover': {
          backgroundColor: 'rgba(202, 240, 248, 0.3)',
        }
      }}>
        <TableCell>
          <IconButton
            aria-label="expand row"
            size="small"
            onClick={() => setOpen(!open)}
            sx={{
              color: '#0077B6',
              '&:hover': {
                backgroundColor: 'rgba(0, 119, 182, 0.08)',
              }
            }}
          >
            {open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
          </IconButton>
        </TableCell>
        <TableCell align="center">
          {isAdmin && (
            <Checkbox
              checked={isChecked}
              onChange={(e) => handleCheck(row.id, e.target.checked)}
              inputProps={{ 'aria-label': 'controlled' }}
              sx={{
                color: '#0077B6',
                '&.Mui-checked': {
                  color: '#0077B6',
                },
              }}
            />
          )}
        </TableCell>
        <TableCell component="th" scope="row" sx={{ minWidth: '300px', color: '#023E8A' }}>
          {row.id}
        </TableCell>
        <TableCell align="right" sx={{ color: '#03045E', fontWeight: 600 }}>{row.name}</TableCell>
        <TableCell align="right" sx={{ color: '#0077B6', fontWeight: 700 }}>₱{row.price}</TableCell>
        <TableCell align="right" sx={{ color: '#0096C7' }}>{row.category}</TableCell>
        <TableCell align="right" sx={{ color: '#023E8A', fontWeight: 600 }}>{row.stock}</TableCell>
        <TableCell align="right">
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 0.5 }}>
            <StarIcon sx={{ fontSize: 16, color: '#00B4D8' }} />
            <Typography variant="body2" sx={{ color: '#0077B6', fontWeight: 600 }}>
              {row.ratings > 0 ? row.ratings : 'N/A'} ({row.numOfReviews} {row.numOfReviews === 1 ? 'review' : 'reviews'})
            </Typography>
          </Box>
        </TableCell>
      </TableRow>
      <TableRow>
        <TableCell style={{ paddingBottom: 0, paddingTop: 0, width: '100%' }} colSpan={9}>
          <Collapse in={open} timeout="auto" unmountOnExit>
            <Box sx={{ margin: 1, backgroundColor: 'rgba(202, 240, 248, 0.2)', padding: 3, borderRadius: 2 }}>
              <Typography variant="h6" gutterBottom component="div" sx={{ color: '#03045E', fontWeight: 700 }}>
                Product Details
              </Typography>
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" sx={{ color: '#023E8A', mb: 1 }}>
                  <strong style={{ color: '#0077B6' }}>Description:</strong> {row.description}
                </Typography>
                <Typography variant="body2" sx={{ color: '#023E8A', mb: 1 }}>
                  <strong style={{ color: '#0077B6' }}>Created At:</strong> {row.createdAt}
                </Typography>
                <Typography variant="body2" sx={{ color: '#023E8A' }}>
                  <strong style={{ color: '#0077B6' }}>Rating:</strong> {row.ratings > 0 ? `${row.ratings} / 5.0` : 'No ratings yet'}
                  ({row.numOfReviews} {row.numOfReviews === 1 ? 'review' : 'reviews'})
                </Typography>
              </Box>
              <Typography variant="h6" gutterBottom component="div" sx={{ color: '#03045E', fontWeight: 700 }}>
                Product Images
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 2 }}>
                {row.images && row.images.length > 0 ? (
                  row.images.map((image, index) => (
                    <Box key={index} sx={{ 
                      width: 150, 
                      height: 150,
                      border: '3px solid #90E0EF',
                      borderRadius: 2,
                      overflow: 'hidden',
                      boxShadow: '0 4px 12px rgba(0, 119, 182, 0.15)',
                    }}>
                      <img
                        src={image.url}
                        alt={`Product ${row.name} - Image ${index + 1}`}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                        }}
                      />
                    </Box>
                  ))
                ) : (
                  <Typography variant="body2" sx={{ color: '#0096C7' }}>
                    No images available
                  </Typography>
                )}
              </Box>
            </Box>
            <div className="collapsible-table__controls" style={{ 
              display: 'flex', 
              gap: '1rem', 
              padding: '1rem',
              justifyContent: 'flex-end'
            }}>
              {isAdmin && (
                <>
                  <Button
                    className='collapsible-control__item delete'
                    variant="contained"
                    onClick={() => {
                      if (window.confirm('Are you sure you want to delete this product?')) {
                        deleteProduct(row.id);
                      }
                    }}
                    sx={{
                      backgroundColor: '#dc0000',
                      '&:hover': {
                        backgroundColor: '#b30000',
                      }
                    }}
                  >
                    Delete
                  </Button>
                  <Button
                    className='collapsible-control__item update'
                    variant="contained"
                    onClick={() => loadEditModal(row.id)}
                    sx={{
                      backgroundColor: '#00B4D8',
                      '&:hover': {
                        backgroundColor: '#0096C7',
                      }
                    }}
                  >
                    Update
                  </Button>
                </>
              )}
              <Button
                className='collapsible-control__item info'
                variant="contained"
                onClick={() => loadInfoModal(row.id)}
                sx={{
                  backgroundColor: '#0077B6',
                  '&:hover': {
                    backgroundColor: '#023E8A',
                  }
                }}
              >
                View Info
              </Button>
            </div>
          </Collapse>
        </TableCell>
      </TableRow>
    </React.Fragment>
  );
}

export default ProductList;