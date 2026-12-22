import React, { useState, useEffect } from 'react';
import { Formik, Form, Field, ErrorMessage, type FormikProps, type FormikHelpers } from 'formik';
import * as Yup from 'yup';

// Form field types
export type FieldType =
  | 'text'
  | 'textarea'
  | 'number'
  | 'email'
  | 'password'
  | 'select'
  | 'checkbox'
  | 'radio'
  | 'file'
  | 'date'
  | 'time'
  | 'datetime-local'
  | 'searchable-select'
  | 'custom';

// Option type for select fields
export interface SelectOption {
  value: string | number;
  label: string;
}

// Form field configuration
export interface FormField<V = Record<string, unknown>> {
  name: string;
  type: FieldType;
  label: string;
  placeholder?: string;
  required?: boolean;
  options?: SelectOption[];
  rows?: number; // for textarea
  min?: number; // for number fields
  max?: number; // for number fields
  step?: number; // for number fields
  accept?: string; // for file fields
  multiple?: boolean; // for file/select fields
  disabled?: boolean;
  className?: string;
  customRender?: (field: FormField<V>, formik: FormikProps<V>) => React.ReactNode;
  validation?: Yup.AnySchema;
  conditional?: {
    field: string;
    value: string | number | boolean | null | undefined;
  };
}

// Form configuration
export interface FormConfig<V extends Record<string, any>> {
  title: string;
  description?: string;
  fields: FormField<V>[];
  submitButtonText: string;
  cancelButtonText?: string;
  onSubmit: (values: V, formikHelpers: FormikHelpers<V>) => void | Promise<unknown>;
  onCancel?: () => void;
  initialValues: V;
  validationSchema: Yup.AnyObjectSchema;
  loading?: boolean;
  className?: string;
}

// Searchable select component
interface SearchableSelectProps<V extends Record<string, any>> {
  field: FormField<V>;
  formik: FormikProps<V>;
  options: SelectOption[];
  onSearch: (value: string) => void;
  showDropdown: boolean;
  onToggleDropdown: () => void;
}

const SearchableSelect = <V extends Record<string, any>>({
  field,
  formik,
  options,
  onSearch,
  showDropdown,
  onToggleDropdown,
}: SearchableSelectProps<V>) => {
  const [searchValue, setSearchValue] = useState(formik.values[field.name] || '');

  // Sync search value with formik value
  useEffect(() => {
    setSearchValue(formik.values[field.name] || '');
  }, [formik.values, field.name]);

  const handleSearch = (value: string) => {
    setSearchValue(value);
    formik.setFieldValue(field.name, value);
    onSearch(value);
  };

  const handleSelect = (option: SelectOption) => {
    formik.setFieldValue(field.name, option.value);
    setSearchValue(option.label);
    onToggleDropdown();
  };

  return (
    <div className="relative">
      <input
        type="text"
        value={searchValue}
        onChange={(e) => handleSearch(e.target.value)}
        onFocus={onToggleDropdown}
        placeholder={field.placeholder}
        className={`w-full border px-3 py-2.5 ${field.className || ''}`}
      />
      {showDropdown && (
        <div className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-lg border border-gray-200 bg-white py-1 shadow-lg">
          {options.map((option) => (
            <div
              key={option.value}
              onClick={() => handleSelect(option)}
              className="cursor-pointer px-3 py-2 text-sm text-gray-700 hover:bg-brand-50 hover:text-brand-700"
            >
              {option.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// Main FormController component
const FormController = <V extends Record<string, any>>({
  title,
  description,
  fields,
  submitButtonText,
  cancelButtonText = 'Отмена',
  onSubmit,
  onCancel,
  initialValues,
  validationSchema,
  loading = false,
  className = '',
}: FormConfig<V>) => {
  const [searchableOptions, setSearchableOptions] = useState<Record<string, SelectOption[]>>({});
  const [showDropdowns, setShowDropdowns] = useState<Record<string, boolean>>({});

  // Initialize searchable select options
  useEffect(() => {
    const searchableFields = fields.filter(field => field.type === 'searchable-select');
    const initialOptions: Record<string, SelectOption[]> = {};
    const initialDropdowns: Record<string, boolean> = {};

    searchableFields.forEach(field => {
      initialOptions[field.name] = field.options || [];
      initialDropdowns[field.name] = false;
    });

    setSearchableOptions(initialOptions);
    setShowDropdowns(initialDropdowns);
  }, [fields]);

  const handleSearchableSearch = (fieldName: string, value: string) => {
    const field = fields.find(f => f.name === fieldName);
    if (field && field.options) {
      const filtered = field.options.filter(option =>
        option.label.toLowerCase().includes(value.toLowerCase())
      );
      setSearchableOptions(prev => ({
        ...prev,
        [fieldName]: filtered
      }));
    }
  };

  const toggleDropdown = (fieldName: string) => {
    setShowDropdowns(prev => ({
      ...prev,
      [fieldName]: !prev[fieldName]
    }));
  };

  // Helper function to check if field should be shown based on conditional logic
  const shouldShowField = (field: FormField<V>, formik: FormikProps<V>) => {
    if (!field.conditional) return true;

    const { field: conditionalField, value: conditionalValue } = field.conditional;
    const fieldValue = formik.values[conditionalField];

    return fieldValue === conditionalValue;
  };

  const renderField = (field: FormField<V>, formik: FormikProps<V>) => {
    if (field.customRender) {
      return field.customRender(field, formik);
    }

    const baseClasses = `w-full border px-3 py-2.5 ${field.className || ''}`;
    const errorClasses = formik.errors[field.name] && formik.touched[field.name]
      ? '!border-red-400'
      : '';

    switch (field.type) {
      case 'text':
      case 'email':
      case 'password':
      case 'date':
      case 'time':
      case 'datetime-local':
        return (
          <Field
            type={field.type}
            name={field.name}
            placeholder={field.placeholder}
            disabled={field.disabled}
            className={`${baseClasses} ${errorClasses}`}
          />
        );

      case 'number':
        return (
          <Field
            type="number"
            name={field.name}
            placeholder={field.placeholder}
            min={field.min}
            max={field.max}
            step={field.step}
            disabled={field.disabled}
            className={`${baseClasses} ${errorClasses}`}
          />
        );

      case 'textarea':
        return (
          <Field
            as="textarea"
            name={field.name}
            placeholder={field.placeholder}
            rows={field.rows || 3}
            disabled={field.disabled}
            className={`${baseClasses} ${errorClasses}`}
          />
        );

      case 'select':
        return (
          <Field
            as="select"
            name={field.name}
            disabled={field.disabled}
            className={`${baseClasses} ${errorClasses}`}
          >
            <option value="">{field.placeholder || 'Выберите...'}</option>
            {field.options?.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Field>
        );

      case 'searchable-select':
        return (
          <SearchableSelect
            field={field}
            formik={formik}
            options={searchableOptions[field.name] || []}
            onSearch={(value) => handleSearchableSearch(field.name, value)}
            showDropdown={showDropdowns[field.name] || false}
            onToggleDropdown={() => toggleDropdown(field.name)}
          />
        );

      case 'checkbox':
        return (
          <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-gray-200 bg-gray-50 px-3.5 py-3">
            <Field
              type="checkbox"
              name={field.name}
              disabled={field.disabled}
              className="h-4 w-4 rounded border-gray-300"
            />
            <span className="text-sm font-medium text-gray-800">{field.label}</span>
          </label>
        );

      case 'file':
        return (
          <div>
            <input
              type="file"
              name={field.name}
              accept={field.accept}
              multiple={field.multiple}
              disabled={field.disabled}
              onChange={(event) => {
                const file = event.currentTarget.files?.[0] || null;
                formik.setFieldValue(field.name, file);
              }}
              className={`w-full rounded-lg border border-dashed border-gray-300 bg-gray-50 px-3 py-3 ${errorClasses}`}
            />
            {formik.values.currentFileName && (
              <p className="mt-2 flex items-center gap-1.5 text-sm text-gray-600">
                <span className="material-symbols-outlined text-[16px] text-gray-400">attach_file</span>
                Текущий файл: <span className="font-medium">{formik.values.currentFileName}</span>
              </p>
            )}
          </div>
        );

      default:
        return (
          <Field
            type="text"
            name={field.name}
            placeholder={field.placeholder}
            disabled={field.disabled}
            className={`${baseClasses} ${errorClasses}`}
          />
        );
    }
  };

  return (
    <div className={`overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xs ${className}`}>
      <div className="border-b border-gray-200 px-6 py-5">
        <h2 className="text-xl font-bold tracking-tight text-gray-900">{title}</h2>
        {description && <p className="mt-1 text-sm text-gray-500">{description}</p>}
      </div>

      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={onSubmit}
      >
        {(formik) => (
          <Form>
            <div className="space-y-5 px-6 py-6">
            {fields.map((field) => {
              // Skip rendering if field doesn't meet conditional requirements
              if (!shouldShowField(field, formik)) {
                return null;
              }

              return (
                <div key={field.name}>
                  {field.type !== 'checkbox' && (
                    <label className="admin-label">
                      {field.label}
                      {field.required && <span className="text-red-500 ml-1">*</span>}
                    </label>
                  )}

                  {renderField(field, formik)}

                  <ErrorMessage
                    name={field.name}
                    component="div"
                    className="mt-1.5 text-xs font-medium text-red-600"
                  />
                </div>
              );
            })}

            </div>
            <div className="flex justify-end gap-2 border-t border-gray-200 bg-gray-50/70 px-6 py-4">
              {onCancel && (
                <button
                  type="button"
                  onClick={onCancel}
                  className="admin-button admin-button-secondary"
                  disabled={loading}
                >
                  {cancelButtonText}
                </button>
              )}
              <button
                type="submit"
                disabled={loading || !formik.isValid}
                className="admin-button admin-button-primary"
              >
                {loading ? 'Загрузка...' : submitButtonText}
              </button>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default FormController;
