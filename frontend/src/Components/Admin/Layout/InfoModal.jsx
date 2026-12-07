import React from 'react'
import '../../../Styles/modal.css'
import { Carousel } from 'react-responsive-carousel';
import 'react-responsive-carousel/lib/styles/carousel.min.css';
import { FaArrowAltCircleRight, FaArrowAltCircleLeft, FaTimesCircle } from "react-icons/fa";

const InfoModal = React.forwardRef(({ 
    setOpenModal, 
    modalData: { title, content, fields }, 
    formState,
    categories = []
}, ref) => {
    const imagesToDisplay = formState.existingImages && formState.existingImages.length > 0 
        ? formState.existingImages 
        : (Array.isArray(formState.images) ? formState.images : []);

    const closeModals = () => {
        setOpenModal(false)
    }

    const getDisplayValue = (field) => {
        if (field.type === 'select') {
            if (field.name === 'category') {
                const category = categories.find(cat => cat._id === field.value);
                return category ? category.name : 'N/A';
            }
        }
        return field.value || 'N/A';
    };

    return (
        <div 
            ref={ref}
            className='modal-background'
            onClick={() => {
                closeModals();
            }}
        >
            <div 
                className="modal-container-premium"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Close Button */}
                <button className="modal-close-btn" onClick={closeModals} title="Close">
                    <FaTimesCircle size={24} />
                </button>

                {/* Modal Header */}
                <div className="modal-header-premium">
                    <div className="modal-header-content">
                        <h2 className="modal-title-premium">View {title}</h2>
                        <p className="modal-subtitle-premium">Detailed information about this {content}</p>
                    </div>
                </div>

                {/* Modal Content */}
                <div className="modal-content-premium info-modal-content">
                    {/* Image Section */}
                    <div className="info-modal-carousel-section">
                        <h3 className="carousel-title">Product Images</h3>
                        <Carousel 
                            className='modal-carousel-premium'
                            renderArrowNext={(onClickHandler, hasNext, label) =>
                                hasNext && (
                                    <button 
                                        type="button" 
                                        onClick={onClickHandler} 
                                        title={label}
                                        className="carousel-arrow carousel-arrow-next"
                                    >
                                        <FaArrowAltCircleRight size={28} />
                                    </button>
                                )
                            }
                            renderArrowPrev={(onClickHandler, hasPrev, label) =>
                                hasPrev && (
                                    <button 
                                        type="button" 
                                        onClick={onClickHandler} 
                                        title={label}
                                        className="carousel-arrow carousel-arrow-prev"
                                    >
                                        <FaArrowAltCircleLeft size={28} />
                                    </button>
                                )
                            }
                            showThumbs={false}
                            showStatus={true}
                        >
                            {
                                imagesToDisplay.length > 0 ? (
                                    imagesToDisplay.map((image, index) => (
                                        <div key={index} className="carousel-slide-premium">
                                            <img 
                                                src={image.url} 
                                                alt={`${formState.name} - Image ${index + 1}`}
                                            />
                                        </div>
                                    ))
                                ) : (
                                    <div className="carousel-slide-premium" style={{ backgroundColor: '#f8fbfd' }}>
                                        <p style={{ color: '#64748b', fontSize: '16px', margin: 0 }}>No images available</p>
                                    </div>
                                )
                            }
                        </Carousel>
                    </div>

                    {/* Information Section */}
                    <div className="info-modal-details-section">
                        <h3 className="details-title">Details</h3>
                        <div className="info-modal-fields">
                            {fields.map((field, index) => (
                                field.type !== 'file' && (
                                    <div className="info-field" key={index}>
                                        <span className="info-field-label">{field.label}</span>
                                        <span className="info-field-value">{getDisplayValue(field)}</span>
                                    </div>
                                )
                            ))}
                        </div>

                        {/* Close Button */}
                        <div className="info-modal-actions">
                            <button 
                                className="modal-btn-submit"
                                onClick={closeModals}
                            >
                                ✅ Close
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
});

InfoModal.displayName = 'InfoModal';

export default InfoModal