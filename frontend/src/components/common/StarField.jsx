import { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';

export default function StarField() {
  const canvasRef = useRef(null);
  const [stars, setStars] = useState([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let stars = [];
    
    // Initialize stars
    const initStars = () => {
      stars = [];
      for (let i = 0; i < 100; i++) {
        stars.push(createStar());
      }
      setStars(stars);
    };

    const createStar = () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      z: Math.random() * 2 + 0.5, // depth - higher = closer
      speed: Math.random() * 3 + 1,
      length: Math.random() * 60 + 30,
      opacity: Math.random() * 0.6 + 0.2,
      hue: Math.random() * 60 + 180, // cyan to violet range
    });

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    const animate = () => {
      // Clear with slight fade for trail effect
      ctx.fillStyle = 'rgba(5, 6, 13, 0.15)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      stars.forEach((star, index) => {
        // Move star towards viewer (increase size and speed)
        star.z -= star.speed * 0.008;
        
        // Reset star when it passes the viewer
        if (star.z <= 0) {
          stars[index] = createStar();
          stars[index].z = 2;
          return;
        }

        // Calculate projected position (perspective)
        const perspective = 800 / (star.z * 100);
        const x = (star.x - canvas.width / 2) * perspective + canvas.width / 2;
        const y = (star.y - canvas.height / 2) * perspective + canvas.height / 2;
        
        // Skip if star is outside view bounds (for performance)
        if (x < -100 || x > canvas.width + 100 || y < -100 || y > canvas.height + 100) {
          return;
        }
        
        // Star size based on depth
        const size = (3 - star.z + 1) * 1.5;
        
        // Calculate opacity based on depth
        const depthOpacity = Math.min(1, (star.z) / 2);
        
        // Draw star trail (line effect)
        const trailLength = star.length * perspective * 0.3;
        const gradient = ctx.createLinearGradient(
          x, y,
          x - (star.speed * star.z * 6),
          y - (star.speed * star.z * 3)
        );
        
        gradient.addColorStop(0, `hsla(${star.hue}, 80%, 70%, ${depthOpacity * star.opacity})`);
        gradient.addColorStop(0.5, `hsla(${star.hue}, 80%, 60%, ${depthOpacity * star.opacity * 0.3})`);
        gradient.addColorStop(1, 'transparent');

        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(
          x - (star.speed * star.z * 6),
          y - (star.speed * star.z * 3)
        );
        ctx.strokeStyle = gradient;
        ctx.lineWidth = Math.max(size * 0.3, 0.5);
        ctx.lineCap = 'round';
        ctx.stroke();

        // Draw bright core
        if (star.z > 0.3) { // Only draw core if star is close enough
          ctx.beginPath();
          ctx.arc(x, y, Math.max(size * 0.2, 0.8), 0, Math.PI * 2);
          ctx.fillStyle = `hsla(${star.hue}, 100%, 90%, ${depthOpacity})`;
          ctx.fill();
          
          // Add small glow
          ctx.beginPath();
          ctx.arc(x, y, Math.max(size * 0.4, 1.2), 0, Math.PI * 2);
          ctx.fillStyle = `hsla(${star.hue}, 80%, 60%, ${depthOpacity * 0.2})`;
          ctx.fill();
        }
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    window.addEventListener('resize', resize);
    resize();
    initStars();
    animate();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="star-field" style={{ zIndex: -1 }}>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
        style={{ 
          background: 'transparent',
          zIndex: -1,
          position: 'fixed',
          top: 0,
          left: 0
        }}
      />
      
      {/* Ambient glows - positioned absolutely but behind content */}
      <div 
        className="absolute w-[800px] h-[800px] rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(139,92,246,0.04) 0%, transparent 60%)',
          top: '20%',
          left: '50%',
          transform: 'translateX(-50%)',
          animation: 'pulse 12s ease-in-out infinite',
          zIndex: -1
        }}
      />
      <div 
        className="absolute w-[600px] h-[600px] rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(34,211,238,0.03) 0%, transparent 60%)',
          top: '50%',
          left: '30%',
          animation: 'pulse 15s ease-in-out infinite reverse',
          zIndex: -1
        }}
      />
    </div>
  );
}