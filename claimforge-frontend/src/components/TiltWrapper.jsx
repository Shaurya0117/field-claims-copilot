import React from 'react';

export default function TiltWrapper({ children, className = '' }) {
  // 3D hover rotation has been removed as per user request.
  // The component now just passes through the children so the deep tactile shadows 
  // and styling remain intact, but it no longer tilts on hover.
  
  return (
    <div className={`${className}`}>
      <div className="w-full h-full">
        {children}
      </div>
    </div>
  );
}
