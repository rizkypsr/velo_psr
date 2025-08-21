"use client";

export default function GalaxyBackground() {
  return (
    <div className="absolute inset-0 -z-10 bg-gradient-to-br from-black via-gray-900 to-[#3533CD]">
      {/* Dot grid pattern */}
      <div 
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage: `
            radial-gradient(circle at 1px 1px, #3533CD 1px, transparent 0)
          `,
          backgroundSize: '40px 40px',
          animation: 'dotPulse 4s ease-in-out infinite'
        }}
      />
      
      {/* Animated overlay dots */}
      <div 
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `
            radial-gradient(circle at 1px 1px, #0066ff 1px, transparent 0)
          `,
          backgroundSize: '60px 60px',
          backgroundPosition: '20px 20px',
          animation: 'dotPulse 6s ease-in-out infinite reverse'
        }}
      />
      
      {/* Background effects matching root page */}
      <div className="absolute inset-0 bg-black/30" />
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#3533CD]/20 rounded-full blur-3xl animate-pulse" style={{animationDuration: '4s'}} />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse" style={{animationDuration: '6s', animationDelay: '2s'}} />
      
      <style jsx>{`
        @keyframes dotPulse {
          0%, 100% {
            opacity: 0.3;
            transform: scale(1);
          }
          50% {
            opacity: 0.6;
            transform: scale(1.1);
          }
        }
      `}</style>
    </div>
  );
}