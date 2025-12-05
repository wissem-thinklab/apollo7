import React from 'react';

export default function Button({ children, classNames, ...props }) {
  return (
    <button
      {...props}
      className={`bg-gradient-to-r w-8 h-8 md:w-11 md:h-11 from-gray-600 to-gray-800 text-gray-300 rounded md:rounded-2xl  hover:from-gray-600 hover:to-gray-700 duration-75 ease-in-out font-semibold ${classNames}`}
    >
      {children}
    </button>
  );
}