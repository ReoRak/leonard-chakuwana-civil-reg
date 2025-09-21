import React, { useState, useRef, useEffect } from 'react';
import './FloatingLabelInput.css';

const FloatingLabelInput = ({
  type = 'text',
  label,
  value,
  onChange,
  onFocus,
  onBlur,
  error,
  required = false,
  disabled = false,
  placeholder,
  className = '',
  icon,
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [isFloating, setIsFloating] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    setIsFloating(isFocused || (value && value.toString().length > 0));
  }, [isFocused, value]);

  const handleFocus = (e) => {
    setIsFocused(true);
    onFocus?.(e);
  };

  const handleBlur = (e) => {
    setIsFocused(false);
    onBlur?.(e);
  };

  const handleChange = (e) => {
    onChange?.(e);
  };

  return (
    <div className={`floating-label-container ${className} ${error ? 'error' : ''} ${disabled ? 'disabled' : ''}`}>
      <div className="floating-label-wrapper">
        {icon && (
          <div className="input-icon">
            <i className={`bi ${icon}`}></i>
          </div>
        )}
        <input
          ref={inputRef}
          type={type}
          value={value || ''}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          disabled={disabled}
          placeholder={isFloating ? placeholder : ''}
          className="floating-input"
          required={required}
          {...props}
        />
        <label className={`floating-label ${isFloating ? 'floating' : ''}`}>
          {label}
          {required && <span className="required-asterisk">*</span>}
        </label>
        <div className="input-underline"></div>
      </div>
      {error && (
        <div className="error-message">
          <i className="bi bi-exclamation-circle"></i>
          {error}
        </div>
      )}
    </div>
  );
};

export default FloatingLabelInput;
