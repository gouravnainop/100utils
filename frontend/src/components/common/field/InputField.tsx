import { type FormikProps, getIn } from "formik";
import { ChevronDown, type LucideProps } from "lucide-react";
import { useEffect, useState } from "react";
import type { IconType } from "react-icons";
import { FiEye, FiEyeOff } from "react-icons/fi";

type InputType = "text" | "password" | "email" | "tel" | "number" | "select" | "date";

type InputFeildsProps = {
  label: string;
  name: string;
  formik: FormikProps<any>;
  type: InputType;
  minNumber?: number;
  maxNumber?: number;
  icon?: React.ForwardRefExoticComponent<Omit<LucideProps, "ref"> & React.RefAttributes<SVGSVGElement>> | IconType;
  placeholder?: string;
  required?: boolean;
  options?: SelectInputOptions[];
  minDate?: string;
  maxDate?: string;
  disabled?: boolean;
};

export type SelectInputOptions = {
  value: string;
  label: string;
};

const InputFeild = ({
  label,
  name,
  formik,
  icon,
  type,
  placeholder,
  required = false,
  options = [],
  minDate,
  maxNumber,
  minNumber,
  maxDate,
  disabled = false,
}: InputFeildsProps) => {
  const [showPassword, setShowPassword] = useState(false);

  const { isSubmitting } = formik;
  const value = getIn(formik.values, name) ?? "";
  const error = getIn(formik.errors, name) as string | undefined;
  const touched = getIn(formik.touched, name) as boolean | undefined;
  const hasError = touched && error;
  const disabledClass = disabled ? "bg-gray-100 cursor-not-allowed" : "";
  const Icon = icon;

  const baseInputClass = `w-full py-3 ${icon ? "pl-10" : "pl-4"} pr-4 border rounded-lg text-[0.95rem] text-gray-700 outline-none transition-colors ${disabledClass} ${hasError
    ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
    : "border-gray-200 focus:border-[#00bcd4] focus:ring-1 focus:ring-[#00bcd4]"
    }`;

  useEffect(() => {
    if (isSubmitting && hasError) {
      const field = document.getElementById(name);
      field?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [isSubmitting, hasError, name]);

  useEffect(() => {
    if (type === "number") {
      const numericValue = Number(value);
      if (minNumber !== undefined && numericValue < minNumber) {
        formik.setFieldValue(name, minNumber);
      } else if (maxNumber !== undefined && numericValue > maxNumber) {
        formik.setFieldValue(name, maxNumber);
      }
    }
  }, [value]);

  return (
    <div className="flex-1 relative" id={name}>
      <label className="text-sm font-semibold text-gray-700 block mb-1.5">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <div className="relative">
        {Icon && <Icon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={18} />}
        {type === "select" ? (
          <>
            <select
              name={name}
              value={value}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className={`${baseInputClass} appearance-none pr-10`}
              disabled={disabled}
            >
              <option value="" hidden>{placeholder || "Select option"}</option>
              {options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
              size={20}
            />
          </>

        ) : type === "date" ? (
          <input
            type="date"
            name={name}
            value={value}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            min={minDate}
            max={maxDate}
            className={`${baseInputClass} pr-4 cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-60 [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:hover:opacity-100`}
            disabled={disabled}
          />

        ) : type === "password" ? (
          <>
            <input
              type={showPassword ? "text" : "password"}
              name={name}
              placeholder={placeholder}
              value={value}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className={`${baseInputClass} pr-10`}
              disabled={disabled}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 bg-transparent border-none cursor-pointer text-gray-400 p-0 flex hover:text-gray-600 transition-colors"
            >
              {showPassword ? (
                <FiEyeOff className="text-lg" />
              ) : (
                <FiEye className="text-lg" />
              )}
            </button>
          </>

        ) : (
          <input
            type={type}
            name={name}
            placeholder={placeholder}
            value={value}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            disabled={disabled}
            min={minNumber}
            max={maxNumber}
            className={`${baseInputClass} pr-10 appearance-none [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none [-moz-appearance:textfield]`}
          />
        )}
      </div>
      {hasError && <p className="text-red-500 absolute top-0 right-0 text-xs mt-1">{error}</p>}
    </div>
  );
};

export default InputFeild;
