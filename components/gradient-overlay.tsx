export function GradientOverlay() {
  return (
    <div className="absolute inset-0 pointer-events-none">
      {/* Top-left gradient */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-to-br from-indigo-500/20 via-purple-500/10 to-transparent rounded-full blur-3xl" />
      
      {/* Top-right gradient */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-pink-500/20 via-rose-500/10 to-transparent rounded-full blur-3xl" />
      
      {/* Bottom-left gradient */}
      <div className="absolute bottom-0 left-1/3 w-96 h-96 bg-gradient-to-tr from-cyan-500/15 via-blue-500/5 to-transparent rounded-full blur-3xl" />
      
      {/* Center glow */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-indigo-500/5 to-transparent" />
    </div>
  )
}
