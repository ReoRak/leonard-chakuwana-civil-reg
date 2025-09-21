import React from 'react';
import './ModernButton.css';

const ModernButton = ({
  children,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  icon,
  iconPosition = 'left',
  fullWidth = false,
  className = '',
  onClick,
  type = 'button',
  ...props
}) => {
  const baseClasses = 'modern-btn';
  const variantClass = `modern-btn-${variant}`;
  const sizeClass = `modern-btn-${size}`;
  const fullWidthClass = fullWidth ? 'modern-btn-full' : '';
  const disabledClass = disabled || loading ? 'modern-btn-disabled' : '';
  const loadingClass = loading ? 'modern-btn-loading' : '';

  const buttonClasses = [
    baseClasses,
    variantClass,
    sizeClass,
    fullWidthClass,
    disabledClass,
    loadingClass,
    className
  ].filter(Boolean).join(' ');

  const handleClick = (e) => {
    if (disabled || loading) {
      e.preventDefault();
      return;
    }
    onClick?.(e);
  };

  return (
    <button
      type={type}
      className={buttonClasses}
      onClick={handleClick}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <div className="btn-spinner">
          <div className="spinner"></div>
        </div>
      )}
      
      {!loading && icon && iconPosition === 'left' && (
        <span className="btn-icon btn-icon-left">
          <i className={`bi ${icon}`}></i>
        </span>
      )}
      
      {!loading && children && (
        <span className="btn-content">{children}</span>
      )}
      
      {!loading && icon && iconPosition === 'right' && (
        <span className="btn-icon btn-icon-right">
          <i className={`bi ${icon}`}></i>
        </span>
      )}
      
      <div className="btn-ripple"></div>
    </button>
  );
};

export default ModernButton;
