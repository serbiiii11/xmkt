import React, { forwardRef, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import '../../../Styles/modal.css';
import { Carousel } from 'react-responsive-carousel';
import 'react-responsive-carousel/lib/styles/carousel.min.css';
import { FaArrowAltCircleRight, FaArrowAltCircleLeft, FaTimesCircle } from "react-icons/fa";

const CreateModal = forwardRef(({
    setOpenModal, 
    modalData: { title, content, fields }, 
    handleSubmit: onSubmitHandler, 
    imagesPreview, 
    setImagesPreview,
    validationSchema
}, ref) => {

    const {
        control,
        handleSubmit,
        formState: { errors },
        setValue,
        watch,
        reset
    } = useForm({
        resolver: yupResolver(validationSchema),
        defaultValues: fields.reduce((acc, field) => {
            if (field.col) {
                acc[field.name] = field.value || '';
                acc[field.name2] = field.value2 || '';
            } else {
                acc[field.name] = field.value || (field.type === 'file' ? [] : '');
            }
            return acc;
        }, {})
    });

    const closeModals = () => {
        setImagesPreview([]);
        reset();
        setOpenModal(false);
    };

    const onSubmit = async (data) => {
        try {
            await onSubmitHandler(data);
        } catch (error) {
            console.error('Form submission error:', error);
        }
    };

    const handleFileChange = (e, onChange) => {
        const files = Array.from(e.target.files);
        
        if (files.length === 0) return;
        
        setImagesPreview([]);
        const newPreviews = [];

        files.forEach(file => {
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

        onChange(files);
    };

    return (
        <div
            ref={ref}  
            className='modal-background'
            onClick={closeModals}
            style={{ 
                zIndex: 999,
                position: 'fixed',
                top: 0,
                left: '300px',
                right: 0,
                bottom: 0,
                width: 'calc(100% - 300px)'
            }}
        >
            <div
                className="modal-container-premium"
                onClick={(e) => e.stopPropagation()}
                style={{ 
                    zIndex: 999,
                    position: 'relative'
                }}
            >
                {/* Close Button */}
                <button className="modal-close-btn" onClick={closeModals} title="Close">
                    <FaTimesCircle size={24} />
                </button>

                {/* Modal Header */}
                <div className="modal-header-premium">
                    <div className="modal-header-content">
                        <h2 className="modal-title-premium">Create New {title}</h2>
                        <p className="modal-subtitle-premium">Fill out the following fields to create a new {content}</p>
                    </div>
                </div>

                {/* Modal Content */}
                <div className="modal-content-premium">
                    {/* Form Section */}
                    <form className="modal-form-premium" onSubmit={handleSubmit(onSubmit)}>
                        <div className="form-fields-container">
                            {fields.map((field, index) => (
                                <div key={index}>
                                    {field.col ? (
                                        <div className="form-row-two-cols">
                                            <div className="form-col">
                                                <label className="form-label-premium">{field.label}</label>
                                                <Controller
                                                    name={field.name}
                                                    control={control}
                                                    render={({ field: { onChange, value } }) => (
                                                        <>
                                                            <input
                                                                type={field.type}
                                                                placeholder={field.placeholder}
                                                                value={value}
                                                                onChange={onChange}
                                                                className={`form-input-premium ${errors[field.name] ? 'input-error' : ''}`}
                                                            />
                                                            {errors[field.name] && (
                                                                <span className="form-error-premium">{errors[field.name]?.message}</span>
                                                            )}
                                                        </>
                                                    )}
                                                />
                                            </div>
                                            <div className="form-col">
                                                <label className="form-label-premium">{field.label2}</label>
                                                <Controller
                                                    name={field.name2}
                                                    control={control}
                                                    render={({ field: { onChange, value } }) => (
                                                        <>
                                                            <input
                                                                type={field.type2}
                                                                placeholder={field.placeholder2}
                                                                value={value}
                                                                onChange={onChange}
                                                                className={`form-input-premium ${errors[field.name2] ? 'input-error' : ''}`}
                                                            />
                                                            {errors[field.name2] && (
                                                                <span className="form-error-premium">{errors[field.name2]?.message}</span>
                                                            )}
                                                        </>
                                                    )}
                                                />
                                            </div>
                                        </div>
                                    ) : field.type === 'custom' ? (
                                        <div key={field.name} className="form-field-wrapper">
                                            {field.customComponent}
                                        </div>
                                    ) : field.type === 'select' ? (
                                        <div className="form-field-wrapper">
                                            <label className="form-label-premium">{field.label}</label>
                                            <Controller
                                                name={field.name}
                                                control={control}
                                                render={({ field: { onChange, value } }) => (
                                                    <>
                                                        <select
                                                            value={value}
                                                            onChange={onChange}
                                                            className={`form-input-premium form-select-premium ${errors[field.name] ? 'input-error' : ''}`}
                                                        >
                                                            <option value="">Select {field.label}</option>
                                                            {field.options && field.options.map((option) => (
                                                                <option key={option.value} value={option.value}>
                                                                    {option.label}
                                                                </option>
                                                            ))}
                                                        </select>
                                                        {errors[field.name] && (
                                                            <span className="form-error-premium">{errors[field.name]?.message}</span>
                                                        )}
                                                    </>
                                                )}
                                            />
                                        </div>
                                    ) : field.type === 'text' || field.type === 'number' || field.type === 'textarea' ? (
                                        <div className="form-field-wrapper">
                                            <label className="form-label-premium">{field.label}</label>
                                            <Controller
                                                name={field.name}
                                                control={control}
                                                render={({ field: { onChange, value } }) => (
                                                    <>
                                                        {field.type === 'textarea' ? (
                                                            <textarea
                                                                placeholder={field.placeholder}
                                                                value={value}
                                                                onChange={onChange}
                                                                className={`form-input-premium form-textarea-premium ${errors[field.name] ? 'input-error' : ''}`}
                                                                rows={4}
                                                            />
                                                        ) : (
                                                            <input
                                                                type={field.type}
                                                                placeholder={field.placeholder}
                                                                value={value}
                                                                onChange={onChange}
                                                                className={`form-input-premium ${errors[field.name] ? 'input-error' : ''}`}
                                                                min={field.min}
                                                                max={field.max}
                                                                step={field.step}
                                                            />
                                                        )}
                                                        {errors[field.name] && (
                                                            <span className="form-error-premium">{errors[field.name]?.message}</span>
                                                        )}
                                                    </>
                                                )}
                                            />
                                        </div>
                                    ) : field.type === 'file' ? (
                                        <div className="form-field-wrapper">
                                            <label className="form-label-premium">{field.label}</label>
                                            <Controller
                                                name={field.name}
                                                control={control}
                                                render={({ field: { onChange, value, ...rest } }) => (
                                                    <>
                                                        <div className="file-input-wrapper">
                                                            <input
                                                                type="file"
                                                                onChange={(e) => handleFileChange(e, onChange)}
                                                                multiple
                                                                accept="image/*"
                                                                className="file-input-premium"
                                                                id={`file-${field.name}`}
                                                            />
                                                            <label htmlFor={`file-${field.name}`} className="file-input-label-premium">
                                                                📁 Choose Images or Drag & Drop
                                                            </label>
                                                        </div>
                                                        {errors[field.name] && (
                                                            <span className="form-error-premium">{errors[field.name]?.message}</span>
                                                        )}
                                                    </>
                                                )}
                                            />
                                        </div>
                                    ) : null}
                                </div>
                            ))}
                        </div>

                        {/* Form Actions */}
                        <div className="modal-form-actions">
                            <button type="button" className="modal-btn-cancel" onClick={closeModals}>
                                ❌ Cancel
                            </button>
                            <button type="submit" className="modal-btn-submit">
                                ✅ Create
                            </button>
                        </div>
                    </form>

                    {/* Image Preview Carousel */}
                    {imagesPreview && imagesPreview.length > 0 && (
                        <div className="modal-carousel-section">
                            <h3 className="carousel-title">Image Preview</h3>
                            <Carousel
                                className='modal-carousel-premium'
                                renderArrowNext={(onClickHandler, hasNext, label) =>
                                    hasNext && (
                                        <button type="button" onClick={onClickHandler} title={label} className="carousel-arrow carousel-arrow-next">
                                            <FaArrowAltCircleRight size={28} />
                                        </button>
                                    )
                                }
                                renderArrowPrev={(onClickHandler, hasPrev, label) =>
                                    hasPrev && (
                                        <button type="button" onClick={onClickHandler} title={label} className="carousel-arrow carousel-arrow-prev">
                                            <FaArrowAltCircleLeft size={28} />
                                        </button>
                                    )
                                }
                                showThumbs={false}
                                showStatus={false}
                            >
                                {imagesPreview.map((img, idx) => (
                                    <div className="carousel-slide-premium" key={idx}>
                                        <img src={img} alt={`Preview ${idx + 1}`} />
                                    </div>
                                ))}
                            </Carousel>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
});

CreateModal.displayName = 'CreateModal';

export default CreateModal;