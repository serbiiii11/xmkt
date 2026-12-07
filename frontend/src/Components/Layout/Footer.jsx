import React from 'react'
import { getUser } from '../Utils/helpers'

const Footer = () => {
    const user = getUser();
    const isAdmin = user?.role === 'admin';

    if (isAdmin) {
        return null;
    }

    return (
        <>
            <footer className="py-5 mt-5" style={{
                background: 'linear-gradient(135deg, #03045E 0%, #023E8A 100%)',
                borderTop: '3px solid #0077B6',
                boxShadow: '0 -5px 20px rgba(0, 119, 182, 0.2)'
            }}>
                <div className="container">
                    {/* Brand Section - Centered */}
                    <div className="text-center mb-4">
                        <h4 style={{
                            color: '#48CAE4',
                            fontWeight: 'bold',
                            textTransform: 'uppercase',
                            letterSpacing: '2px',
                            marginBottom: '1rem',
                            fontSize: '1.8rem',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '10px',
                            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", "Oxygen", "Ubuntu", "Cantarell", "Fira Sans", "Droid Sans", "Helvetica Neue", sans-serif'
                        }}>
                            <img src="/images/book.png" alt="XMKT" style={{
                                height: '40px',
                                width: 'auto',
                                filter: 'drop-shadow(0 2px 4px rgba(72, 202, 228, 0.3))'
                            }} />
                            XMKT Reads
                        </h4>
                        <p style={{ 
                            color: '#90E0EF', 
                            lineHeight: '1.8',
                            maxWidth: '700px',
                            margin: '0 auto',
                            fontSize: '1rem',
                            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", "Oxygen", "Ubuntu", "Cantarell", "Fira Sans", "Droid Sans", "Helvetica Neue", sans-serif'
                        }}>
                            An exceptional online haven for manga enthusiasts, novel lovers, and readers seeking well-chosen educational and reference books.
                        </p>
                    </div>

                    {/* Contact Info - Centered */}
                    <div className="row justify-content-center mb-4">
                        <div className="col-md-8 col-lg-6">
                            <h5 style={{
                                color: '#CAF0F8',
                                fontWeight: 'bold',
                                textTransform: 'uppercase',
                                letterSpacing: '1px',
                                marginBottom: '1.5rem',
                                fontSize: '1rem',
                                textAlign: 'center',
                                fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", "Oxygen", "Ubuntu", "Cantarell", "Fira Sans", "Droid Sans", "Helvetica Neue", sans-serif'
                            }}>Contact Us</h5>
                            <div className="row">
                                <div className="col-sm-6 mb-3">
                                    <div style={{ textAlign: 'center', color: '#90E0EF', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", "Oxygen", "Ubuntu", "Cantarell", "Fira Sans", "Droid Sans", "Helvetica Neue", sans-serif' }}>
                                        <i className="fa fa-map-marker-alt" style={{ 
                                            color: '#00B4D8', 
                                            marginBottom: '0.5rem',
                                            fontSize: '1.2rem',
                                            display: 'block'
                                        }}></i>
                                        <div>National Bookstore Building</div>
                                    </div>
                                </div>
                                <div className="col-sm-6 mb-3">
                                    <div style={{ textAlign: 'center', color: '#90E0EF', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", "Oxygen", "Ubuntu", "Cantarell", "Fira Sans", "Droid Sans", "Helvetica Neue", sans-serif' }}>
                                        <i className="fa fa-phone" style={{ 
                                            color: '#00B4D8', 
                                            marginBottom: '0.5rem',
                                            fontSize: '1.2rem',
                                            display: 'block'
                                        }}></i>
                                        <div>+1 (555) XMKT_READS</div>
                                    </div>
                                </div>
                                <div className="col-sm-6 mb-3">
                                    <div style={{ textAlign: 'center', color: '#90E0EF', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", "Oxygen", "Ubuntu", "Cantarell", "Fira Sans", "Droid Sans", "Helvetica Neue", sans-serif' }}>
                                        <i className="fa fa-envelope" style={{ 
                                            color: '#00B4D8', 
                                            marginBottom: '0.5rem',
                                            fontSize: '1.2rem',
                                            display: 'block'
                                        }}></i>
                                        <div>info@xmkt.com</div>
                                    </div>
                                </div>
                                <div className="col-sm-6 mb-3">
                                    <div style={{ textAlign: 'center', color: '#90E0EF', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", "Oxygen", "Ubuntu", "Cantarell", "Fira Sans", "Droid Sans", "Helvetica Neue", sans-serif' }}>
                                        <i className="fa fa-clock" style={{ 
                                            color: '#00B4D8', 
                                            marginBottom: '0.5rem',
                                            fontSize: '1.2rem',
                                            display: 'block'
                                        }}></i>
                                        <div>Mon - Fri: 6:00 AM - 10:00 PM</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </footer>
        </>
    )
}

export default Footer