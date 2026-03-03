"use client";

import { useState } from "react";
import { EyeOpenIcon } from "./EyeOpenIcon";
import { EyeClosedIcon } from "./EyeClosedIcon";

type PasswordInputProps = {
  id?: string;
  name?: string;
  placeholder?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  className?: string;
  autoComplete?: string;
};

export default function PasswordInput({
  id,
  name,
  placeholder = "Enter your password",
  value,
  onChange,
  className = "",
  autoComplete,
}: PasswordInputProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="relative w-full">
      <input
        id={id}
        name={name}
        type={showPassword ? "text" : "password"}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className={`w-full border rounded-md px-4 py-2 pr-10 focus:outline-none ${className}`}
      />

      <button
        type="button"
        aria-label={showPassword ? "Hide password" : "Show password"}
        onClick={() => setShowPassword((prev) => !prev)}
        className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-gray-700"
      >
        {showPassword ? (
          <EyeOpenIcon className="w-6 h-6 text-[#957139]" />
        ) : (
          <EyeClosedIcon className="w-6 h-6 text-[#957139]" />
        )}
      </button>
    </div>
  );
}
