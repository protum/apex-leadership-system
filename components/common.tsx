import React from 'react';

export const StyledInput: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = React.memo(
  (props) => (
    <input
      {...props}
      className={`block w-full px-4 py-2.5 bg-black/5 border-none rounded-lg shadow-inner shadow-black/5 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${props.className}`}
    />
  )
);

export const StyledTextarea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement>> =
  React.memo((props) => (
    <textarea
      {...props}
      className={`block w-full px-4 py-2.5 bg-black/5 border-none rounded-lg shadow-inner shadow-black/5 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${props.className}`}
    />
  ));

export const PrimaryButton: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = React.memo(
  ({ children, ...props }) => (
    <button
      {...props}
      className={`w-full flex items-center justify-center px-4 py-3 border border-transparent rounded-xl shadow-lg shadow-blue-500/20 text-sm font-medium text-white bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-600 disabled:bg-gray-300 disabled:from-gray-300 disabled:cursor-not-allowed transition-all transform-gpu hover:-translate-y-0.5 ${props.className}`}
    >
      {children}
    </button>
  )
);
