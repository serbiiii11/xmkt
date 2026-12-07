import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    TextField,
    Box,
    Select,
    MenuItem,
    InputLabel,
    FormControl,
    Chip,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    IconButton,
    Typography,
    Checkbox,
    Collapse,
    Avatar,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { IoMdEye } from "react-icons/io";
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import DownloadIcon from '@mui/icons-material/Download';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import { CSSTransition } from "react-transition-group";
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// Import Sidebar
import Sidebar from './Layout/SideBar';
import MetaData from '../Layout/MetaData';
import '../../Styles/admin.css';
import '../../Styles/users-list.css';

const Users = () => {
    // Refs for modals
    const createRef = useRef(null);
    const editRef = useRef(null);
    const viewRef = useRef(null);

    // State management
    const [users, setUsers] = useState([]);
    const [filteredUsers, setFilteredUsers] = useState([]);
    const [flattenData, setFlattenData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [openModal, setOpenModal] = useState(false);
    const [editModal, setEditModal] = useState(false);
    const [viewModal, setViewModal] = useState(false);
    const [checkedId, setCheckedId] = useState([]);
    const [selectAll, setSelectAll] = useState(false);

    const [currentUser, setCurrentUser] = useState({
        first_name: "",
        last_name: "",
        email: "",
        role: "user",
        status: "active",
        birthday: "",
        gender: "",
        avatar: [],
        createdAt: "",
        updatedAt: "",
    });

    const [formState, setFormState] = useState({
        first_name: "",
        last_name: "",
        email: "",
        password: "",
        role: "user",
        status: "active",
        birthday: "",
        gender: "",
    });

    // Sidebar state
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    // Pagination
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);
    const [total, setTotal] = useState(0);
    const [totalPages, setTotalPages] = useState(0);

    // Filters and Search
    const [searchTerm, setSearchTerm] = useState('');
    const [roleFilter, setRoleFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');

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

    // Fetch users data
    useEffect(() => {
        const retrieveUsers = async () => {
            try {
                setLoading(true);
                const response = await axios.get(`${import.meta.env.VITE_API}/user`);

                if (response.data.success) {
                    setUsers(response.data.data);
                    setFilteredUsers(response.data.data);
                } else {
                    setUsers(response.data.data);
                    setFilteredUsers(response.data.data);
                }
            } catch (error) {
                console.error("Error fetching users:", error);
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };
        retrieveUsers();
    }, []);

    // Filter and search users
    useEffect(() => {
        let filtered = [...users];
        
        // Apply role filter
        if (roleFilter !== 'all') {
            filtered = filtered.filter(user => user.role === roleFilter);
        }
        
        // Apply status filter
        if (statusFilter !== 'all') {
            filtered = filtered.filter(user => user.status === statusFilter);
        }
        
        // Apply search
        if (searchTerm) {
            filtered = filtered.filter(user => {
                const fullName = `${user.first_name || ''} ${user.last_name || ''}`.toLowerCase();
                const email = (user.email || '').toLowerCase();
                const id = (user._id || '').toLowerCase();
                const search = searchTerm.toLowerCase();
                
                return fullName.includes(search) || 
                       email.includes(search) || 
                       id.includes(search);
            });
        }
        
        setFilteredUsers(filtered);
        setTotal(filtered.length);
        setTotalPages(Math.ceil(filtered.length / limit));
        setPage(1);
    }, [searchTerm, roleFilter, statusFilter, users, limit]);

    // Flatten data for table display
    useEffect(() => {
        if (filteredUsers.length > 0) {
            const flattened = filteredUsers.map(user => ({
                id: user._id,
                first_name: user.first_name || '',
                last_name: user.last_name || '',
                email: user.email || '',
                role: user.role || 'user',
                status: user.status || 'active',
                gender: user.gender || '',
                birthday: user.birthday || '',
                avatar: user.avatar || [],
                createdAt: new Date(user.createdAt).toLocaleString(),
                updatedAt: new Date(user.updatedAt).toLocaleString(),
            }));
            setFlattenData(flattened);
        } else {
            setFlattenData([]);
        }
    }, [filteredUsers]);

    // Get current page users
    const getCurrentPageUsers = () => {
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + limit;
        return flattenData.slice(startIndex, endIndex);
    };

    // Export to CSV
    const exportToCSV = () => {
        const csvData = filteredUsers.map(user => ({
            'User ID': user._id,
            'First Name': user.first_name || '',
            'Last Name': user.last_name || '',
            'Email': user.email || '',
            'Role': user.role,
            'Status': user.status,
            'Gender': user.gender || 'N/A',
            'Created': new Date(user.createdAt).toLocaleDateString()
        }));

        const headers = Object.keys(csvData[0]).join(',');
        const rows = csvData.map(row => Object.values(row).map(val => `"${val}"`).join(','));
        const csv = [headers, ...rows].join('\n');

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `users_${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        alert('Users exported to CSV');
    };

    // Export to PDF
    const exportToPDF = () => {
        const doc = new jsPDF();
        
        doc.setFontSize(18);
        doc.text('Users Report', 14, 22);
        
        doc.setFontSize(11);
        doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 30);
        doc.text(`Total Users: ${total}`, 14, 36);
        
        const tableData = filteredUsers.map(user => [
            user._id.substring(0, 8) + '...',
            `${user.first_name || ''} ${user.last_name || ''}`.trim() || 'N/A',
            user.email || 'N/A',
            user.role,
            user.status,
            new Date(user.createdAt).toLocaleDateString()
        ]);
        
        autoTable(doc, {
            head: [['User ID', 'Name', 'Email', 'Role', 'Status', 'Created']],
            body: tableData,
            startY: 42,
            styles: { fontSize: 8 },
            headStyles: { fillColor: [198, 40, 40] }
        });
        
        doc.save(`users_${new Date().toISOString().split('T')[0]}.pdf`);
        alert('Users exported to PDF');
    };

    // Reset form state
    const resetFormState = () => {
        setFormState({
            first_name: "",
            last_name: "",
            email: "",
            password: "",
            role: "user",
            status: "active",
            birthday: "",
            gender: "",
        });
    };

    // Open Create User Modal
    const loadModalCreate = () => {
        resetFormState();
        setOpenModal(true);
    };

    // Load user data by ID for editing (ONLY role and status)
    const loadDataByIdEdit = async (id) => {
        try {
            const response = await axios.get(`${import.meta.env.VITE_API}/user/${id}`);
            const userData = response.data.data;

            setFormState({
                _id: id,
                first_name: userData.first_name,
                last_name: userData.last_name,
                email: userData.email,
                role: userData.role,
                status: userData.status,
                gender: userData.gender,
                birthday: userData.birthday,
            });
            setEditModal(true);
        } catch (error) {
            console.error("Error loading user data:", error);
            alert("Failed to load user data");
        }
    };

    // Load user data for viewing (with avatar)
    const loadDataByIdView = async (id) => {
        try {
            const response = await axios.get(`${import.meta.env.VITE_API}/user/${id}`);
            const userData = response.data.data;

            setCurrentUser({
                first_name: userData.first_name,
                last_name: userData.last_name,
                email: userData.email,
                role: userData.role,
                status: userData.status,
                birthday: userData.birthday,
                gender: userData.gender,
                avatar: userData.avatar || [],
                createdAt: new Date(userData.createdAt).toLocaleString(),
                updatedAt: new Date(userData.updatedAt).toLocaleString(),
            });
            setViewModal(true);
        } catch (error) {
            console.error("Error loading user data:", error);
            alert("Failed to load user data");
        }
    };

    // Handle Create User Submit
    const handleSubmit = async (event) => {
        event.preventDefault();

        try {
            const response = await axios.post(`${import.meta.env.VITE_API}/user`, formState);

            setUsers(prevUsers => [...prevUsers, response.data.data]);
            setOpenModal(false);
            resetFormState();
            alert("User created successfully!");

            setTimeout(() => {
                window.location.reload();
            }, 500);
        } catch (error) {
            console.error("Error creating user:", error);
            alert(error.response?.data?.message || "Failed to create user");
        }
    };

    // Handle Edit User Submit (ONLY role and status)
    const handleUpdate = async () => {
        try {
            // Only send role and status for update
            const updateData = {
                role: formState.role,
                status: formState.status,
            };

            const response = await axios.put(
                `${import.meta.env.VITE_API}/user/${formState._id}`,
                updateData
            );

            setUsers(prevUsers =>
                prevUsers.map(user =>
                    user._id === formState._id ? response.data.data : user
                )
            );
            setEditModal(false);
            alert("User updated successfully!");

            setTimeout(() => {
                window.location.reload();
            }, 500);
        } catch (error) {
            console.error("Error updating user:", error);
            alert(error.response?.data?.message || "Failed to update user");
        }
    };

    // Handle Delete User
    const handleDelete = async (id) => {
        const userToDelete = users.find(user => user._id === id);

        if (userToDelete.status !== 'deactivated') {
            alert("Cannot delete an active user. Please deactivate the user first.");
            return;
        }

        if (!window.confirm("Are you sure you want to delete this user? This action cannot be undone.")) {
            return;
        }

        try {
            await axios.delete(`${import.meta.env.VITE_API}/user/${id}`);
            setUsers(users.filter(user => user._id !== id));
            setCheckedId(prevChecked => prevChecked.filter(checkedId => checkedId !== id));
            alert("User deleted successfully!");
        } catch (error) {
            console.error("Error deleting user:", error);
            alert(error.response?.data?.message || "Failed to delete user");
        }
    };

    // Handle checkbox
    const handleCheck = (id, isChecked) => {
        setCheckedId((prevCheckedId) => {
            if (isChecked) {
                return [...prevCheckedId, id];
            } else {
                return prevCheckedId.filter((item) => item !== id);
            }
        });
    };

    // SELECT ALL functionality
    const handleSelectAll = (isChecked) => {
        setSelectAll(isChecked);
        if (isChecked) {
            const currentPageUsers = getCurrentPageUsers();
            const allIds = currentPageUsers.map(row => row.id);
            setCheckedId(allIds);
        } else {
            setCheckedId([]);
        }
    };

    // Update selectAll state when individual checkboxes change
    useEffect(() => {
        const currentPageUsers = getCurrentPageUsers();
        if (currentPageUsers.length > 0) {
            setSelectAll(checkedId.length === currentPageUsers.length && currentPageUsers.every(user => checkedId.includes(user.id)));
        }
    }, [checkedId, flattenData, page]);

    // Bulk delete
    const bulkDelete = () => {
        if (checkedId.length === 0) {
            alert('Please select at least one user to delete');
            return;
        }

        const hasActiveUsers = checkedId.some(id => {
            const user = users.find(u => u._id === id);
            return user && user.status === 'active';
        });

        if (hasActiveUsers) {
            alert('Cannot delete active users. Please deactivate them first.');
            return;
        }

        if (window.confirm(`Are you sure you want to delete ${checkedId.length} user(s)?`)) {
            try {
                checkedId.forEach((id) => {
                    handleDelete(id);
                });
                setCheckedId([]);
                setSelectAll(false);
            } catch (e) {
                console.log(e);
            }
        }
    };

    if (loading) return <div>Loading users...</div>;
    if (error) return <div>Error: {error}</div>;

    const currentPageUsers = getCurrentPageUsers();

    return (
        <>
            <MetaData title={'Users Management'} />

            <div className="admin-layout">
                <button
                    className="sidebar-toggle-btn"
                    onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                >
                    <i className="fa fa-bars"></i>
                </button>

                <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

                <div className={`admin-content ${isSidebarOpen ? 'sidebar-open' : ''}`}>
                    <div className="users-main-wrapper">
                        {/* Header */}
                        <div className="users-header">
                            <h2 className="users-title">👥 Users Management</h2>
                            <p className="users-subtitle"></p>
                        </div>

                        {/* Search and Filter Controls */}
                        <div className="users-search-controls">
                            <input
                                type="text"
                                placeholder="🔍 Search by Name, Email, or User ID..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="search-input"
                            />

                            <select
                                value={roleFilter}
                                onChange={(e) => setRoleFilter(e.target.value)}
                                className="filter-select"
                            >
                                <option value="all">All Roles</option>
                                <option value="user">User</option>
                                <option value="admin">Admin</option>
                            </select>

                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="filter-select"
                            >
                                <option value="all">All Status</option>
                                <option value="active">Active</option>
                                <option value="deactivated">Deactivated</option>
                            </select>

                            <div className="users-export-buttons">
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
                        <div className="users-table-wrapper">
                            <div className="users-table-container">
                                <TableContainer component={Paper} sx={{ maxHeight: 'calc(100vh - 400px)', overflow: 'auto' }}>
                                    <Table stickyHeader aria-label="users table">
                                        <TableHead>
                                            <TableRow>
                                                <TableCell sx={{ width: '40px' }} />
                                                <TableCell align="center" sx={{ width: '60px' }}>
                                                    <Checkbox
                                                        checked={selectAll}
                                                        indeterminate={checkedId.length > 0 && checkedId.length < currentPageUsers.length}
                                                        onChange={(e) => handleSelectAll(e.target.checked)}
                                                    />
                                                </TableCell>
                                                <TableCell>User ID</TableCell>
                                                <TableCell>Name</TableCell>
                                                <TableCell align="right">Email</TableCell>
                                                <TableCell align="center">Role</TableCell>
                                                <TableCell align="center">Status</TableCell>
                                                <TableCell align="right">Date Created</TableCell>
                                                <TableCell align="center" sx={{ width: '80px' }}>Actions</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {currentPageUsers.length > 0 ? (
                                                currentPageUsers.map((row) => (
                                                    <Row
                                                        key={row.id}
                                                        row={row}
                                                        handleCheck={handleCheck}
                                                        isChecked={checkedId.includes(row.id)}
                                                        loadEditModal={loadDataByIdEdit}
                                                        loadViewModal={loadDataByIdView}
                                                        deleteUser={handleDelete}
                                                    />
                                                ))
                                            ) : (
                                                <TableRow>
                                                    <TableCell colSpan={9} align="center" sx={{ py: 3 }}>
                                                        <div style={{ color: '#999' }}>No users found</div>
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="users-footer">
                            <div className="users-action-buttons">
                                <button
                                    onClick={loadModalCreate}
                                    className="btn-create"
                                >
                                    ➕ Create New User
                                </button>
                                <button
                                    onClick={bulkDelete}
                                    disabled={checkedId.length === 0}
                                    className="btn-delete"
                                >
                                    🗑️ Delete ({checkedId.length})
                                </button>
                            </div>

                            <div className="users-pagination">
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

                            <div className="users-page-size">
                                <label htmlFor="pageSize">Users per page:</label>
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

                            <div className="users-total-info">
                                Showing {(page - 1) * limit + 1} to{' '}
                                {Math.min(page * limit, filteredUsers.length)} of{' '}
                                {filteredUsers.length} users
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Create Modal */}
            <CSSTransition
                in={openModal}
                timeout={300}
                classNames="modal"
                unmountOnExit
                nodeRef={createRef}
            >
                <Dialog
                    ref={createRef}
                    open={openModal}
                    onClose={() => setOpenModal(false)}
                    fullWidth
                    maxWidth="sm"
                    PaperProps={{
                        sx: {
                            '& .MuiDialogTitle-root': {
                                fontSize: '1.75rem',
                                fontWeight: 600,
                                color: '#212121',
                                backgroundColor: '#f5f5f5',
                                borderBottom: '3px solid #0077B6',
                            },
                            '& .MuiInputLabel-root': {
                                fontSize: '1.1rem',
                                fontWeight: 600,
                                color: '#000000 !important',
                                '&.Mui-focused': {
                                    color: '#0077B6 !important',
                                }
                            },
                            '& .MuiInputBase-input': {
                                fontSize: '1.1rem',
                                color: '#000000 !important',
                                fontWeight: 600,
                            },
                            '& .MuiSelect-select': {
                                color: '#000000 !important',
                                fontSize: '1.1rem !important',
                                fontWeight: '600 !important',
                            },
                            '& .MuiMenuItem-root': {
                                fontSize: '1.05rem',
                                color: '#000000',
                            },
                            '& .MuiOutlinedInput-root': {
                                '& fieldset': {
                                    borderColor: '#bdbdbd',
                                },
                                '&:hover fieldset': {
                                    borderColor: '#0077B6',
                                },
                                '&.Mui-focused fieldset': {
                                    borderColor: '#0077B6',
                                },
                            },
                        }
                    }}
                >
                    <DialogTitle>Create New User</DialogTitle>
                    <DialogContent>
                        <Box display="flex" flexDirection="column" gap={2} sx={{ mt: 2 }}>
                            <TextField
                                name="first_name"
                                label="First Name"
                                value={formState.first_name}
                                onChange={(e) => setFormState({ ...formState, first_name: e.target.value })}
                                fullWidth
                                variant="outlined"
                            />
                            <TextField
                                name="last_name"
                                label="Last Name"
                                value={formState.last_name}
                                onChange={(e) => setFormState({ ...formState, last_name: e.target.value })}
                                fullWidth
                                variant="outlined"
                            />
                            <TextField
                                name="email"
                                label="Email"
                                type="email"
                                value={formState.email}
                                onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                                fullWidth
                                variant="outlined"
                                required
                            />
                            <TextField
                                name="password"
                                label="Password"
                                type="password"
                                value={formState.password}
                                onChange={(e) => setFormState({ ...formState, password: e.target.value })}
                                fullWidth
                                variant="outlined"
                                required
                            />
                            <FormControl fullWidth variant="outlined">
                                <InputLabel>Gender</InputLabel>
                                <Select
                                    name="gender"
                                    value={formState.gender}
                                    onChange={(e) => setFormState({ ...formState, gender: e.target.value })}
                                    label="Gender"
                                >
                                    <MenuItem value="">None</MenuItem>
                                    <MenuItem value="Male">Male</MenuItem>
                                    <MenuItem value="Female">Female</MenuItem>
                                    <MenuItem value="Other">Other</MenuItem>
                                </Select>
                            </FormControl>
                            <FormControl fullWidth variant="outlined">
                                <InputLabel>Role</InputLabel>
                                <Select
                                    name="role"
                                    value={formState.role}
                                    onChange={(e) => setFormState({ ...formState, role: e.target.value })}
                                    label="Role"
                                >
                                    <MenuItem value="user">User</MenuItem>
                                    <MenuItem value="admin">Admin</MenuItem>
                                </Select>
                            </FormControl>
                            <FormControl fullWidth variant="outlined">
                                <InputLabel>Status</InputLabel>
                                <Select
                                    name="status"
                                    value={formState.status}
                                    onChange={(e) => setFormState({ ...formState, status: e.target.value })}
                                    label="Status"
                                >
                                    <MenuItem value="active">Active</MenuItem>
                                    <MenuItem value="deactivated">Deactivated</MenuItem>
                                </Select>
                            </FormControl>
                        </Box>
                    </DialogContent>
                    <DialogActions sx={{ padding: '16px 24px' }}>
                        <Button
                            onClick={() => setOpenModal(false)}
                            sx={{
                                fontSize: '1rem',
                                color: '#424242',
                                '&:hover': {
                                    backgroundColor: '#f5f5f5',
                                }
                            }}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="contained"
                            onClick={handleSubmit}
                            sx={{
                                fontSize: '1rem',
                                backgroundColor: '#0077B6',
                                '&:hover': {
                                    backgroundColor: '#023E8A',
                                }
                            }}
                        >
                            Create User
                        </Button>
                    </DialogActions>
                </Dialog>
            </CSSTransition>

            {/* Edit Modal - ONLY Role and Status */}
            <CSSTransition
                in={editModal}
                timeout={300}
                classNames="modal"
                unmountOnExit
                nodeRef={editRef}
            >
                <Dialog
                    ref={editRef}
                    open={editModal}
                    onClose={() => setEditModal(false)}
                    fullWidth
                    maxWidth="sm"
                    PaperProps={{
                        sx: {
                            '& .MuiDialogTitle-root': {
                                fontSize: '1.75rem',
                                fontWeight: 600,
                                color: '#212121',
                                backgroundColor: '#f5f5f5',
                                borderBottom: '3px solid #0077B6',
                            },
                            '& .MuiInputLabel-root': {
                                fontSize: '1.1rem',
                                fontWeight: 500,
                                color: '#424242',
                            },
                            '& .MuiInputBase-input': {
                                fontSize: '1.1rem',
                                color: '#212121',
                            },
                            '& .MuiOutlinedInput-root': {
                                '& fieldset': {
                                    borderColor: '#bdbdbd',
                                },
                                '&:hover fieldset': {
                                    borderColor: '#0077B6',
                                },
                                '&.Mui-focused fieldset': {
                                    borderColor: '#0077B6',
                                },
                            },
                        }
                    }}
                >
                    <DialogTitle>Edit User - Role & Status</DialogTitle>
                    <DialogContent>
                        <Box display="flex" flexDirection="column" gap={2.5} sx={{ mt: 2 }}>
                            {/* Display user info (read-only) */}
                            <Box sx={{
                                backgroundColor: '#fafafa',
                                padding: '16px',
                                borderRadius: '8px',
                                border: '1px solid #e0e0e0'
                            }}>
                                <Typography variant="subtitle2" sx={{
                                    color: '#0077B6',
                                    fontWeight: 600,
                                    mb: 1.5,
                                    fontSize: '1rem'
                                }}>
                                    User Information (Read-Only)
                                </Typography>
                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                                    <Typography sx={{ fontSize: '1rem', color: '#212121' }}>
                                        <strong style={{ color: '#000000' }}>Name:</strong> {formState.first_name} {formState.last_name}
                                    </Typography>
                                    <Typography sx={{ fontSize: '1rem', color: '#212121' }}>
                                        <strong style={{ color: '#000000' }}>Email:</strong> {formState.email}
                                    </Typography>
                                </Box>
                            </Box>

                            {/* Divider */}
                            <Box sx={{
                                borderBottom: '2px solid #0077B6',
                                pb: 1,
                                mb: 1
                            }}>
                                <Typography variant="h6" sx={{
                                    color: '#0077B6',
                                    fontWeight: 600,
                                    fontSize: '1.25rem'
                                }}>
                                    Editable Fields
                                </Typography>
                            </Box>

                            {/* Editable fields */}
                            <FormControl fullWidth variant="outlined">
                                <InputLabel sx={{
                                    color: '#000000 !important',
                                    fontWeight: '600 !important',
                                    fontSize: '1.1rem !important'
                                }}>
                                    Role
                                </InputLabel>
                                <Select
                                    name="role"
                                    value={formState.role}
                                    onChange={(e) => setFormState({ ...formState, role: e.target.value })}
                                    label="Role"
                                    sx={{
                                        '& .MuiSelect-select': {
                                            color: '#000000 !important',
                                            fontWeight: '600 !important',
                                            fontSize: '1.1rem !important'
                                        }
                                    }}
                                >
                                    <MenuItem value="user" sx={{ color: '#000000', fontSize: '1.05rem' }}>User</MenuItem>
                                    <MenuItem value="admin" sx={{ color: '#000000', fontSize: '1.05rem' }}>Admin</MenuItem>
                                </Select>
                            </FormControl>
                            <FormControl fullWidth variant="outlined">
                                <InputLabel sx={{
                                    color: '#000000 !important',
                                    fontWeight: '600 !important',
                                    fontSize: '1.1rem !important'
                                }}>
                                    Status
                                </InputLabel>
                                <Select
                                    name="status"
                                    value={formState.status}
                                    onChange={(e) => setFormState({ ...formState, status: e.target.value })}
                                    label="Status"
                                    sx={{
                                        '& .MuiSelect-select': {
                                            color: '#000000 !important',
                                            fontWeight: '600 !important',
                                            fontSize: '1.1rem !important'
                                        }
                                    }}
                                >
                                    <MenuItem value="active" sx={{ color: '#000000', fontSize: '1.05rem' }}>Active</MenuItem>
                                    <MenuItem value="deactivated" sx={{ color: '#000000', fontSize: '1.05rem' }}>Deactivated</MenuItem>
                                </Select>
                            </FormControl>
                        </Box>
                    </DialogContent>
                    <DialogActions sx={{ padding: '16px 24px' }}>
                        <Button
                            onClick={() => setEditModal(false)}
                            sx={{
                                fontSize: '1rem',
                                color: '#424242',
                                '&:hover': {
                                    backgroundColor: '#f5f5f5',
                                }
                            }}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="contained"
                            onClick={handleUpdate}
                            sx={{
                                fontSize: '1rem',
                                backgroundColor: '#0077B6',
                                '&:hover': {
                                    backgroundColor: '#023E8A',
                                }
                            }}
                        >
                            Save Changes
                        </Button>
                    </DialogActions>
                </Dialog>
            </CSSTransition>

            {/* View Modal - Display Only with Avatar */}
            <CSSTransition
                in={viewModal}
                timeout={300}
                classNames="modal"
                unmountOnExit
                nodeRef={viewRef}
            >
                <Dialog
                    ref={viewRef}
                    open={viewModal}
                    onClose={() => setViewModal(false)}
                    fullWidth
                    maxWidth="md"
                    PaperProps={{
                        sx: {
                            '& .MuiDialogTitle-root': {
                                fontSize: '1.75rem',
                                fontWeight: 600,
                                color: '#212121',
                                backgroundColor: '#f5f5f5',
                                borderBottom: '3px solid #0077B6',
                            },
                            '& .MuiInputLabel-root': {
                                fontSize: '1.1rem',
                                fontWeight: 600,
                                color: '#424242',
                            },
                            '& .MuiInputBase-input': {
                                fontSize: '1.05rem',
                                color: '#212121',
                                fontWeight: 500,
                            },
                        }
                    }}
                >
                    <DialogTitle>User Details</DialogTitle>
                    <DialogContent>
                        <Box display="flex" flexDirection="column" gap={2.5} sx={{ mt: 2 }}>
                            {/* User Avatar */}
                            <Box sx={{
                                display: 'flex',
                                justifyContent: 'center',
                                mb: 2,
                                padding: '20px',
                                backgroundColor: '#fafafa',
                                borderRadius: '12px',
                                border: '2px solid #e0e0e0'
                            }}>
                                {currentUser.avatar && currentUser.avatar.length > 0 ? (
                                    <Avatar
                                        src={currentUser.avatar[0].url}
                                        alt={`${currentUser.first_name} ${currentUser.last_name}`}
                                        sx={{
                                            width: 140,
                                            height: 140,
                                            border: '4px solid #0077B6',
                                            boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
                                        }}
                                    />
                                ) : (
                                    <Avatar
                                        sx={{
                                            width: 140,
                                            height: 140,
                                            fontSize: '3.5rem',
                                            backgroundColor: '#0077B6',
                                            color: 'white',
                                            fontWeight: 600,
                                            border: '4px solid #212121',
                                            boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
                                        }}
                                    >
                                        {currentUser.first_name?.charAt(0)}{currentUser.last_name?.charAt(0)}
                                    </Avatar>
                                )}
                            </Box>

                            {/* Personal Information Section */}
                            <Box sx={{
                                backgroundColor: '#fafafa',
                                padding: '16px',
                                borderRadius: '8px',
                                border: '1px solid #e0e0e0'
                            }}>
                                <Typography variant="h6" sx={{
                                    color: '#0077B6',
                                    fontWeight: 600,
                                    mb: 2,
                                    fontSize: '1.25rem',
                                    borderBottom: '2px solid #0077B6',
                                    paddingBottom: '8px'
                                }}>
                                    Personal Information
                                </Typography>
                                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                                    <Box>
                                        <Typography sx={{ fontSize: '0.9rem', color: '#757575', fontWeight: 600 }}>
                                            First Name
                                        </Typography>
                                        <Typography sx={{ fontSize: '1.1rem', color: '#212121', fontWeight: 500, mt: 0.5 }}>
                                            {currentUser.first_name || 'N/A'}
                                        </Typography>
                                    </Box>
                                    <Box>
                                        <Typography sx={{ fontSize: '0.9rem', color: '#757575', fontWeight: 600 }}>
                                            Last Name
                                        </Typography>
                                        <Typography sx={{ fontSize: '1.1rem', color: '#212121', fontWeight: 500, mt: 0.5 }}>
                                            {currentUser.last_name || 'N/A'}
                                        </Typography>
                                    </Box>
                                    <Box>
                                        <Typography sx={{ fontSize: '0.9rem', color: '#757575', fontWeight: 600 }}>
                                            Gender
                                        </Typography>
                                        <Typography sx={{ fontSize: '1.1rem', color: '#212121', fontWeight: 500, mt: 0.5 }}>
                                            {currentUser.gender || 'N/A'}
                                        </Typography>
                                    </Box>
                                    <Box>
                                        <Typography sx={{ fontSize: '0.9rem', color: '#757575', fontWeight: 600 }}>
                                            Birthday
                                        </Typography>
                                        <Typography sx={{ fontSize: '1.1rem', color: '#212121', fontWeight: 500, mt: 0.5 }}>
                                            {currentUser.birthday ? new Date(currentUser.birthday).toLocaleDateString() : 'N/A'}
                                        </Typography>
                                    </Box>
                                </Box>
                            </Box>

                            {/* Account Information Section */}
                            <Box sx={{
                                backgroundColor: '#fafafa',
                                padding: '16px',
                                borderRadius: '8px',
                                border: '1px solid #e0e0e0'
                            }}>
                                <Typography variant="h6" sx={{
                                    color: '#0077B6',
                                    fontWeight: 600,
                                    mb: 2,
                                    fontSize: '1.25rem',
                                    borderBottom: '2px solid #0077B6',
                                    paddingBottom: '8px'
                                }}>
                                    Account Information
                                </Typography>
                                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                                    <Box>
                                        <Typography sx={{ fontSize: '0.9rem', color: '#757575', fontWeight: 600 }}>
                                            Role
                                        </Typography>
                                        <Chip
                                            label={currentUser.role?.toUpperCase()}
                                            sx={{
                                                mt: 0.5,
                                                backgroundColor: currentUser.role === 'admin' ? '#0077B6' : '#212121',
                                                color: 'white',
                                                fontWeight: 600,
                                                fontSize: '1rem',
                                                height: '32px'
                                            }}
                                        />
                                    </Box>
                                    <Box>
                                        <Typography sx={{ fontSize: '0.9rem', color: '#757575', fontWeight: 600 }}>
                                            Status
                                        </Typography>
                                        <Chip
                                            label={currentUser.status?.toUpperCase()}
                                            sx={{
                                                mt: 0.5,
                                                backgroundColor: currentUser.status === 'active' ? '#2e7d32' : '#757575',
                                                color: 'white',
                                                fontWeight: 600,
                                                fontSize: '1rem',
                                                height: '32px'
                                            }}
                                        />
                                    </Box>
                                    <Box>
                                        <Typography sx={{ fontSize: '0.9rem', color: '#757575', fontWeight: 600 }}>
                                            Created At
                                        </Typography>
                                        <Typography sx={{ fontSize: '1.05rem', color: '#212121', fontWeight: 500, mt: 0.5 }}>
                                            {currentUser.createdAt}
                                        </Typography>
                                    </Box>
                                    <Box>
                                        <Typography sx={{ fontSize: '0.9rem', color: '#757575', fontWeight: 600 }}>
                                            Updated At
                                        </Typography>
                                        <Typography sx={{ fontSize: '1.05rem', color: '#212121', fontWeight: 500, mt: 0.5 }}>
                                            {currentUser.updatedAt}
                                        </Typography>
                                    </Box>
                                </Box>
                            </Box>
                        </Box>
                    </DialogContent>
                    <DialogActions sx={{ padding: '16px 24px' }}>
                        <Button
                            onClick={() => setViewModal(false)}
                            variant="contained"
                            sx={{
                                fontSize: '1rem',
                                backgroundColor: '#0077B6',
                                '&:hover': {
                                    backgroundColor: '#023E8A',
                                }
                            }}
                        >
                            Close
                        </Button>
                    </DialogActions>
                </Dialog>
            </CSSTransition>
        </>
    );
};

// Row component with collapsible details
function Row(props) {
    const { row, handleCheck, isChecked, loadEditModal, loadViewModal, deleteUser } = props;
    const [open, setOpen] = useState(false);

    const getRoleColor = (role) => {
        switch (role) {
            case 'admin': return '#0077B6'
            case 'user': return '#28a745'
            default: return '#6c757d'
        }
    }

    const getRoleBg = (role) => {
        switch (role) {
            case 'admin': return '#cfe2ff'
            case 'user': return '#d1e7dd'
            default: return '#e2e3e5'
        }
    }

    const getStatusColor = (status) => {
        switch (status) {
            case 'active': return '#28a745'
            case 'deactivated': return '#0077B6'
            default: return '#6c757d'
        }
    }

    const getStatusBg = (status) => {
        switch (status) {
            case 'active': return '#d1e7dd'
            case 'deactivated': return '#cfe2ff'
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
                        onChange={(e) => handleCheck(row.id, e.target.checked)}
                    />
                </TableCell>
                <TableCell sx={{ minWidth: '200px', fontFamily: 'monospace', fontSize: '0.875rem' }}>
                    {row.id.substring(0, 12)}...
                </TableCell>
                <TableCell>
                    {row.first_name} {row.last_name}
                </TableCell>
                <TableCell align="right" sx={{ fontSize: '0.875rem' }}>
                    {row.email}
                </TableCell>
                <TableCell align="center">
                    <div
                        style={{
                            display: 'inline-block',
                            borderRadius: '4px',
                            backgroundColor: getRoleBg(row.role),
                            color: getRoleColor(row.role),
                            fontWeight: 'bold',
                            fontSize: '0.875rem',
                            padding: '4px 8px'
                        }}
                    >
                        {row.role.charAt(0).toUpperCase() + row.role.slice(1)}
                    </div>
                </TableCell>
                <TableCell align="center">
                    <div
                        style={{
                            display: 'inline-block',
                            borderRadius: '4px',
                            backgroundColor: getStatusBg(row.status),
                            color: getStatusColor(row.status),
                            fontWeight: 'bold',
                            fontSize: '0.875rem',
                            padding: '4px 8px'
                        }}
                    >
                        {row.status.charAt(0).toUpperCase() + row.status.slice(1)}
                    </div>
                </TableCell>
                <TableCell align="right" sx={{ fontSize: '0.875rem', color: '#666' }}>
                    {row.createdAt.split(' ')[0]}
                </TableCell>
                <TableCell align="center">
                    <IconButton size="small" title="View Details" sx={{ color: '#0077B6' }} onClick={() => loadViewModal(row.id)}>
                        <IoMdEye style={{ fontSize: 18 }} />
                    </IconButton>
                </TableCell>
            </TableRow>
            <TableRow>
                <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={9}>
                    <Collapse in={open} timeout="auto" unmountOnExit>
                        <div style={{ margin: '16px' }}>
                            <h6 style={{ marginTop: 0, marginBottom: '12px', color: '#0077B6' }}>
                                User Details
                            </h6>
                            
                            <div style={{ marginBottom: '16px' }}>
                                <p style={{ margin: '0 0 8px 0', color: '#666', fontSize: '0.875rem' }}>
                                    <strong>Personal Information</strong>
                                </p>
                                <p style={{ margin: '0 0 4px 0', fontSize: '0.875rem' }}>
                                    <strong>Gender:</strong> {row.gender || 'N/A'}
                                </p>
                                <p style={{ margin: '0 0 4px 0', fontSize: '0.875rem' }}>
                                    <strong>Birthday:</strong> {row.birthday || 'N/A'}
                                </p>
                            </div>

                            <div style={{ marginBottom: '16px' }}>
                                <p style={{ margin: '0 0 8px 0', color: '#666', fontSize: '0.875rem' }}>
                                    <strong>Account Information</strong>
                                </p>
                                <p style={{ margin: '0 0 4px 0', fontSize: '0.875rem' }}>
                                    <strong>Created:</strong> {row.createdAt}
                                </p>
                                <p style={{ margin: '0 0 4px 0', fontSize: '0.875rem' }}>
                                    <strong>Updated:</strong> {row.updatedAt}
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
                                    onClick={() => loadViewModal(row.id)}
                                >
                                    👁️ View Full Details
                                </button>
                                <button
                                    style={{
                                        padding: '6px 12px',
                                        backgroundColor: '#FFC107',
                                        color: '#333',
                                        border: 'none',
                                        borderRadius: '4px',
                                        cursor: 'pointer',
                                        fontSize: '0.875rem',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '4px'
                                    }}
                                    onClick={() => loadEditModal(row.id)}
                                >
                                    ✏️ Edit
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
                                        gap: '4px',
                                        opacity: row.status === 'active' ? 0.5 : 1,
                                        pointerEvents: row.status === 'active' ? 'none' : 'auto'
                                    }}
                                    onClick={() => {
                                        if (window.confirm('Are you sure you want to delete this user?')) {
                                            deleteUser(row.id);
                                        }
                                    }}
                                    disabled={row.status === 'active'}
                                >
                                    🗑️ Delete
                                </button>
                            </div>
                        </div>
                    </Collapse>
                </TableCell>
            </TableRow>
        </>
    );
}

export default Users;