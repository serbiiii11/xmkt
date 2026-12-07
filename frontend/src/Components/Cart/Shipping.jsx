import React, { useState, useEffect } from 'react'
import { useNavigate } from "react-router-dom";
import { countries } from 'countries-list'
import MetaData from '../Layout/MetaData'
import CheckoutSteps from './CheckoutSteps'
import axios from 'axios'
import { toast } from 'react-hot-toast'
import { getToken } from '../Utils/helpers'
import '../../Styles/shipping-premium.css'

const Shipping = ({ shipping, saveShippingInfo }) => {

    const countriesList = Object.values(countries)
    const [user, setUser] = useState(null)
    const [address, setAddress] = useState(shipping.address || '')
    const [city, setCity] = useState(shipping.city || '')
    const [postalCode, setPostalCode] = useState(shipping.postalCode || '')
    const [phoneNo, setPhoneNo] = useState(shipping.phoneNo || '')
    const [country, setCountry] = useState(shipping.country || '')
    const [savedAddresses, setSavedAddresses] = useState([])
    const [selectedAddressId, setSelectedAddressId] = useState('new')
    const [loading, setLoading] = useState(true)
    const [showNewAddressForm, setShowNewAddressForm] = useState(!shipping.address)
    
    let navigate = useNavigate();

    useEffect(() => {
        const fetchUserAndAddresses = async () => {
            try {
                const config = {
                    headers: {
                        'Authorization': `Bearer ${getToken()}`
                    }
                }

                // Fetch user profile 
                const userResponse = await axios.get(`${import.meta.env.VITE_API}/me`, config)
                if (userResponse.data.success && userResponse.data.user) {
                    setUser(userResponse.data.user)
                }

                // Fetch saved addresses
                const { data } = await axios.get(`${import.meta.env.VITE_API}/orders/me`, config)
                
                if (data.success && data.orders && data.orders.length > 0) {
                    const addresses = data.orders.map((order, index) => ({
                        id: `address-${index}`,
                        orderId: order._id,
                        ...order.shippingInfo
                    }))
                    
                    const uniqueAddresses = addresses.filter((addr, index, self) =>
                        index === self.findIndex((a) => (
                            a.address === addr.address &&
                            a.city === addr.city &&
                            a.postalCode === addr.postalCode &&
                            a.phoneNo === addr.phoneNo &&
                            a.country === addr.country
                        ))
                    )
                    
                    setSavedAddresses(uniqueAddresses)
                    
                    // If current shipping info matches a saved address, select it
                    if (shipping.address) {
                        const matchingAddress = uniqueAddresses.find(addr =>
                            addr.address === shipping.address &&
                            addr.city === shipping.city &&
                            addr.postalCode === shipping.postalCode
                        )
                        if (matchingAddress) {
                            setSelectedAddressId(matchingAddress.id)
                            setShowNewAddressForm(false)
                        }
                    }
                }
            } catch (error) {
                console.error('Error fetching data:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchUserAndAddresses()
    }, [])

    // Get user's full name
    const getUserFullName = () => {
        if (!user) return ''
        
        if (user.first_name && user.last_name) {
            return `${user.first_name} ${user.last_name}`.trim()
        }
        
        if (user.first_name) {
            return user.first_name
        }
        
        if (user.name) {
            return user.name
        }
        
    }

    const handleAddressSelect = (e) => {
        const selectedId = e.target.value
        setSelectedAddressId(selectedId)
        
        if (selectedId === 'new') {
            setShowNewAddressForm(true)
            setAddress('')
            setCity('')
            setPostalCode('')
            setPhoneNo('')
            setCountry('')
        } else {
            // Fill form with selected address
            const selectedAddress = savedAddresses.find(addr => addr.id === selectedId)
            if (selectedAddress) {
                setShowNewAddressForm(false)
                setAddress(selectedAddress.address)
                setCity(selectedAddress.city)
                setPostalCode(selectedAddress.postalCode)
                setPhoneNo(selectedAddress.phoneNo)
                setCountry(selectedAddress.country)
            }
        }
    }

    const handleEditAddress = () => {
        setShowNewAddressForm(true)
    }

    const submitHandler = (e) => {
        e.preventDefault()

        if (!address || !city || !phoneNo || !postalCode || !country) {
            toast.error('Please fill in all fields')
            return
        }

        // Save shipping info with current user's name 
        const shippingData = {
            address,
            city,
            phoneNo,
            postalCode,
            country,
            name: getUserFullName(),
        }

        saveShippingInfo(shippingData)
        toast.success('Shipping information saved')
        navigate('/confirm')
    }

    return (
        <>
            <MetaData title={'Shipping Info'} />
            <CheckoutSteps shipping />
            <div className="shipping-container">
                <div className="shipping-wrapper">
                    <div className="shipping-form-section">
                        <form className="shipping-form" onSubmit={submitHandler}>
                            <h1>📍 Shipping Address</h1>

                            {/* Display Current User Info */}
                            {user && (
                                <div className="user-info-banner">
                                    <i className="fa fa-user-circle"></i>
                                    <div className="user-info-content">
                                        <strong>Delivering to:</strong>
                                        <span>{getUserFullName()}</span>
                                    </div>
                                </div>
                            )}

                            {/* Saved Addresses Dropdown */}
                            {!loading && savedAddresses.length > 0 && (
                                <div className="address-selector-group">
                                    <label htmlFor="saved_addresses">Select Saved Address</label>
                                    <select
                                        id="saved_addresses"
                                        className="address-selector-select"
                                        value={selectedAddressId}
                                        onChange={handleAddressSelect}
                                    >
                                        <option value="new">+ Enter New Address</option>
                                        {savedAddresses.map((addr, index) => (
                                            <option key={addr.id} value={addr.id}>
                                                {addr.address}, {addr.city}, {addr.country}
                                            </option>
                                        ))}
                                    </select>
                                    
                                    {selectedAddressId !== 'new' && !showNewAddressForm && (
                                        <div className="saved-address-card">
                                            <p>
                                                <strong>📍 Address:</strong> {address}
                                            </p>
                                            <p>
                                                <strong>🏙️ City:</strong> {city}
                                            </p>
                                            <p>
                                                <strong>🔖 Postal Code:</strong> {postalCode}
                                            </p>
                                            <p>
                                                <strong>📱 Phone:</strong> {phoneNo}
                                            </p>
                                            <p>
                                                <strong>🌎 Country:</strong> {country}
                                            </p>
                                            <button
                                                type="button"
                                                className="edit-address-btn"
                                                onClick={handleEditAddress}
                                            >
                                                ✏️ Edit This Address
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Address Form - Show when new address or editing */}
                            {(selectedAddressId === 'new' || showNewAddressForm) && (
                                <>
                                    <div className="shipping-form-group">
                                        <label htmlFor="address_field">📍 Street Address</label>
                                        <input
                                            type="text"
                                            id="address_field"
                                            className="form-control"
                                            value={address}
                                            onChange={(e) => setAddress(e.target.value)}
                                            placeholder="Enter your street address"
                                            required
                                        />
                                    </div>

                                    <div className="shipping-form-group">
                                        <label htmlFor="city_field">🏙️ City</label>
                                        <input
                                            type="text"
                                            id="city_field"
                                            className="form-control"
                                            value={city}
                                            onChange={(e) => setCity(e.target.value)}
                                            placeholder="Enter your city"
                                            required
                                        />
                                    </div>

                                    <div className="shipping-form-group">
                                        <label htmlFor="phone_field">📱 Phone Number</label>
                                        <input
                                            type="tel"
                                            id="phone_field"
                                            className="form-control"
                                            value={phoneNo}
                                            onChange={(e) => setPhoneNo(e.target.value)}
                                            placeholder="e.g., +63 912 345 6789"
                                            required
                                        />
                                    </div>

                                    <div className="shipping-form-group">
                                        <label htmlFor="postal_code_field">🔖 Postal Code</label>
                                        <input
                                            type="text"
                                            id="postal_code_field"
                                            className="form-control"
                                            value={postalCode}
                                            onChange={(e) => setPostalCode(e.target.value)}
                                            placeholder="Enter postal code"
                                            required
                                        />
                                    </div>

                                    <div className="shipping-form-group">
                                        <label htmlFor="country_field">🌎 Country</label>
                                        <select
                                            id="country_field"
                                            className="form-control"
                                            value={country}
                                            onChange={(e) => setCountry(e.target.value)}
                                            required
                                        >
                                            <option value="">Select Country</option>
                                            {countriesList.map(country => (
                                                <option key={country.name} value={country.name}>
                                                    {country.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </>
                            )}

                            <button
                                id="shipping_btn"
                                type="submit"
                                className="shipping-submit-btn"
                            >
                                ✅ Continue to Confirmation
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </>
    )
}

export default Shipping