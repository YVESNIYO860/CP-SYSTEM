import React from 'react';

/**
 * GlobalBackground Component
 * Renders a subtle, animated campus background image across all pages.
 * The ken-burns animation provides a slow zooming effect for a premium feel.
 */
const GlobalBackground = () => {
  return (
    <div className="fixed inset-0 z-[-1] overflow-hidden pointer-events-none bg-surface-950">
      {/* Animated Image Layer - Now on top of the base color */}
      <div 
        className="absolute inset-0 z-[1] opacity-10 bg-cover bg-center bg-no-repeat animate-ken-burns scale-110"
        style={{ backgroundImage: 'url("/campus.png")' }}
      />

      {/* Subtle Gradient Atmosphere - On top of everything to blend */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-primary-900/10 blur-[120px] z-[2]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-accent-900/5 blur-[120px] z-[2]" />
    </div>
  );
};

export default GlobalBackground;
