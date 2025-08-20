"use client";

export default function PremiumStyles() {
  const premiumStyles = `
    .premium-badge-custom {
      background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%) !important;
      border: 1px solid #d97706 !important;
      color: #000000 !important;
      font-weight: 600 !important;
      position: relative !important;
      overflow: hidden !important;
    }
    
    .premium-badge-custom::before {
      content: '';
      position: absolute;
      top: 0;
      left: -100%;
      width: 100%;
      height: 100%;
      background: linear-gradient(
        90deg,
        transparent 0%,
        rgba(255, 255, 255, 0.6) 50%,
        transparent 100%
      );
      animation: premium-shine-effect 2.5s ease-in-out infinite;
      pointer-events: none;
      z-index: 1;
    }
    
    .premium-badge-custom > * {
      position: relative;
      z-index: 2;
      color: #000000 !important;
    }
    
    .premium-card-bg-light {
      background: linear-gradient(to bottom right, #ffffff 0%, rgba(254, 243, 199, 0.5) 100%) !important;
    }
    
    .dark .premium-card-bg-dark {
      background: linear-gradient(to bottom right, rgba(31, 41, 55, 0.8) 0%, rgba(17, 24, 39, 0.6) 100%) !important;
    }
    
    @keyframes premium-shine-effect {
      0% {
        left: -100%;
      }
      50% {
        left: 100%;
      }
      100% {
        left: -100%;
      }
    }
  `;

  return <style dangerouslySetInnerHTML={{ __html: premiumStyles }} />;
}
