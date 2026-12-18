import React from 'react';

interface AvatarProps {
  name: string;
  src?: string | null;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export function Avatar({ name, src, size = 'md', className = '' }: AvatarProps) {
  const initials = (name || 'U')
    .split(' ')
    .filter(Boolean)
    .map(n => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const sizeClasses = {
    sm: 'w-8 h-8 text-xs rounded-lg',
    md: 'w-12 h-12 text-sm rounded-xl',
    lg: 'w-16 h-16 text-lg rounded-2xl',
    xl: 'w-20 h-20 sm:w-24 sm:h-24 text-2xl rounded-2xl'
  }[size];

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={`${sizeClasses} object-cover border border-apple-gray-200 bg-apple-gray-100 shadow-apple-sm shrink-0 ${className}`}
      />
    );
  }

  return (
    <div
      className={`${sizeClasses} bg-apple-gray-100 border border-apple-gray-200 text-apple-gray-800 font-semibold flex items-center justify-center shadow-apple-sm shrink-0 ${className}`}
    >
      {initials}
    </div>
  );
}
