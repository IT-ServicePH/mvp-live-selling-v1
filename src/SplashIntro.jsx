import { useEffect, useState } from 'react'

export default function SplashIntro({ onFinish }) {
  const [exiting, setExiting] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      setExiting(true)
      setTimeout(onFinish, 600) // allow fade-out animation to complete
    }, 2000)

    return () => clearTimeout(timer)
  }, [onFinish])

  const handleSkip = () => {
    setExiting(true)
    setTimeout(onFinish, 300)
  }

  return (
    <div
      onClick={handleSkip}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950 text-white transition-opacity duration-500 cursor-pointer select-none ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="relative flex flex-col items-center space-y-6 text-center px-4">
        {/* Glow backdrop */}
        <div className="absolute -inset-4 rounded-full bg-gradient-to-r from-teal-500/20 to-orange-500/20 blur-2xl animate-pulse" />

        {/* Logo Container */}
        <div className="relative flex items-center justify-center p-3 rounded-3xl bg-slate-900/80 border border-slate-800 shadow-2xl animate-splash-logo">
          <img
            src="/logo.png"
            alt="MVP Live Selling Logo"
            className="h-24 w-24 sm:h-32 sm:w-32 object-contain drop-shadow-xl"
          />
        </div>

        {/* Title & Tagline */}
        <div className="relative space-y-2">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-wider bg-gradient-to-r from-teal-400 via-teal-200 to-orange-400 bg-clip-text text-transparent">
            MVP LIVE SELLING
          </h1>
          <p className="text-sm sm:text-base font-medium text-slate-400 tracking-wide">
            Next-Gen Live Stream Commerce
          </p>
        </div>

        {/* Loading Indicator */}
        <div className="relative w-48 h-1.5 overflow-hidden rounded-full bg-slate-800">
          <div className="h-full bg-gradient-to-r from-teal-500 to-orange-500 animate-pulse rounded-full w-full" />
        </div>

        <span className="text-xs text-slate-500 pt-4">Click anywhere to skip</span>
      </div>
    </div>
  )
}
