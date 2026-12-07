import React, { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import '../../../Styles/modal.css';
import { Carousel } from 'react-responsive-carousel';
import 'react-responsive-carousel/lib/styles/carousel.min.css';
import { FaArrowAltCircleRight, FaArrowAltCircleLeft, FaTimesCircle } from "react-icons/fa";

const EditModal = React.forwardRef(({
    setOpenModal,
    modalData: { title, content, fields },
    handleUpdate,
    formState,
    imagesPreview,
    setImagesPreview,
    validationSchema
}, ref) => {

    const {
        control,
        handleSubmit,
        formState: { errors },
        setValue,
        reset,
        watch
    } = useForm({
        resolver: validationSchema ? yupResolver(validationSchema) : undefined,
        context: { isEditMode: true },
        mode: 'onChange',
        defaultValues: {
            name: '',
            price: '',
            description: '',
            category: '',
            stock: '',
            images: null
        }
    });

    const watchedValues = watch();

    useEffect(() => {
        console.log('EditModal - formState changed:', formState);
        console.log('EditModal - Has _id:', formState._id);

        if (formState && formState._id) {
            const formValues = {
                name: formState.name || '',
                price: formState.price || '',
                description: formState.description || '',
                category: formState.category || '',
                stock: formState.stock || '',
                images: null
            };

            console.log('EditModal - Resetting form with values:', formValues);

            reset(formValues);
        }
    }, [formState, reset]);

    useEffect(() => {
        console.log('EditModal - Current form values:', watchedValues);
    }, [watchedValues]);

    const closeModals = () => {
        reset();
        setImagesPreview([]);
        setOpenModal(false);
    };

    const onSubmit = async (data) => {
        try {
            console.log('EditModal - Form submitted with data:', data);

            // Build submission data with all required fields
            const submissionData = {
                name: data.name,
                price: data.price,
                description: data.description,
                category: data.category,
                stock: data.stock
            };

            // Only process and include images if new ones were uploaded
            if (data.images && data.images.length > 0) {
                console.log('EditModal - Processing new images:', data.images.length);

                const imagePromises = Array.from(data.images).map(file => {
                    return new Promise((resolve, reject) => {
                        const reader = new FileReader();
                        reader.onload = () => resolve(reader.result);
                        reader.onerror = reject;
                        reader.readAsDataURL(file);
                    });
                });

                submissionData.images = await Promise.all(imagePromises);
                console.log('EditModal - Converted images to base64');
            }
            // If no new images uploaded, don't include images field at all
            // This tells the backend to keep existing images

            console.log('EditModal - Calling handleUpdate with:', submissionData);
            await handleUpdate(submissionData);
        } catch (error) {
            console.error('EditModal - Form submission error:', error);
            alert('Error updating product: ' + error.message);
        }
    };

    const handleFileChange = (e, onChange) => {
        const files = e.target.files;

        if (!files || files.length === 0) {
            onChange(null);
            return;
        }

        console.log('EditModal - Files selected:', files.length);

        // Update react-hook-form
        onChange(files);

        // Update preview
        const newPreviews = [];
        Array.from(files).forEach(file => {
            const reader = new FileReader();
            reader.onload = () => {
                newPreviews.push(reader.result);
                if (newPreviews.length === files.length) {
                    console.log('EditModal - Setting new previews:', newPreviews.length);
                    setImagesPreview(newPreviews);
                }
            };
            reader.readAsDataURL(file);
        });
    };

    return (
        <div
            ref={ref}
            className='modal-background'
            onClick={closeModals}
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
                        <h2 className="modal-title-premium">Edit {title}</h2>
                        <p className="modal-subtitle-premium">Update the following fields for this {content}</p>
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
                                                                value={value || ''}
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
                                                                value={value || ''}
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
                                    ) : field.type === 'text' || field.type === 'textarea' ||
                                        field.type === 'password' || field.type === 'email' ? (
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
                                                                value={value || ''}
                                                                onChange={onChange}
                                                                className={`form-input-premium form-textarea-premium ${errors[field.name] ? 'input-error' : ''}`}
                                                                rows={4}
                                                            />
                                                        ) : (
                                                            <input
                                                                type={field.type}
                                                                placeholder={field.placeholder}
                                                                value={value || ''}
                                                                onChange={onChange}
                                                                className={`form-input-premium ${errors[field.name] ? 'input-error' : ''}`}
                                                            />
                                                        )}
                                                        {errors[field.name] && (
                                                            <span className="form-error-premium">{errors[field.name]?.message}</span>
                                                        )}
                                                    </>
                                                )}
                                            />
                                        </div>
                                    ) : field.type === 'number' ? (
                                        <div className="form-field-wrapper">
                                            <label className="form-label-premium">{field.label}</label>
                                            <Controller
                                                name={field.name}
                                                control={control}
                                                render={({ field: { onChange, value } }) => (
                                                    <>
                                                        <input
                                                            type="number"
                                                            placeholder={field.placeholder}
                                                            value={value || ''}
                                                            onChange={onChange}
                                                            className={`form-input-premium ${errors[field.name] ? 'input-error' : ''}`}
                                                            min={field.min}
                                                            max={field.max}
                                                            step={field.step || "1"}
                                                        />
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
                                                                multiple={field.multiple}
                                                                accept="image/*"
                                                                className="file-input-premium"
                                                                id={`file-${field.name}`}
                                                            />
                                                            <label htmlFor={`file-${field.name}`} className="file-input-label-premium">
                                                                📁 Choose Images or Drag & Drop
                                                            </label>
                                                        </div>
                                                        <small className="file-input-hint">
                                                            {imagesPreview && imagesPreview.length > 0
                                                                ? `Showing ${imagesPreview.length} image(s). Upload new images to replace them.`
                                                                : 'Upload new images only if you want to replace existing ones.'
                                                            }
                                                        </small>
                                                        {errors[field.name] && (
                                                            <span className="form-error-premium">{errors[field.name]?.message}</span>
                                                        )}
                                                    </>
                                                )}
                                            />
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
                                                            placeholder={field.placeholder}
                                                            value={value || ''}
                                                            onChange={onChange}
                                                            className={`form-input-premium form-select-premium ${errors[field.name] ? 'input-error' : ''}`}
                                                        >
                                                            <option value="">Choose an option</option>
                                                            {field.options && field.options.map((option, idx) => (
                                                                <option key={idx} value={option.value}>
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
                                    ) : (
                                        <div key={index}></div>
                                    )}
                                </div>
                            ))}
                        </div>

                        {/* Form Actions */}
                        <div className="modal-form-actions">
                            <button type="button" className="modal-btn-cancel" onClick={closeModals}>
                                ❌ Cancel
                            </button>
                            <button type="submit" className="modal-btn-submit">
                                💾 Update
                            </button>
                        </div>
                    </form>

                    {/* Image Preview Carousel */}
                    {imagesPreview && imagesPreview.length > 0 && (
                        <div className="modal-carousel-section">
                            <h3 className="carousel-title">Image Preview</h3>
                            <Carousel
                                className='modal-carousel-premium'
                                renderArrowNext={(onClickHandler, hasNext) =>
                                    hasNext && (
                                        <button
                                            type="button"
                                            onClick={onClickHandler}
                                            className="carousel-arrow carousel-arrow-next"
                                        >
                                            <FaArrowAltCircleRight size={28} />
                                        </button>
                                    )
                                }
                                renderArrowPrev={(onClickHandler, hasPrev) =>
                                    hasPrev && (
                                        <button
                                            type="button"
                                            onClick={onClickHandler}
                                            className="carousel-arrow carousel-arrow-prev"
                                        >
                                            <FaArrowAltCircleLeft size={28} />
                                        </button>
                                    )
                                }
                                showThumbs={false}
                                showStatus={true}
                            >
                                {imagesPreview.map((img, idx) => (
                                    <div className="carousel-slide-premium" key={idx}>
                                        <img
                                            src={typeof img === 'string' ? img : (img.url || img)}
                                            alt={`Preview ${idx + 1}`}
                                        />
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

EditModal.displayName = 'EditModal';

export default EditModal;