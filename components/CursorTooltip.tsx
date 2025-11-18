'use client';
import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';

export default function CursorTooltip() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [visible, setVisible] = useState(false);

  return (
    <div
      className="relative h-64 w-full flex items-center justify-center border rounded-md"
      onMouseMove={(e) => setPosition({ x: e.clientX, y: e.clientY })}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}>
      <span className="text-lg font-medium">🖱 Hover around this area</span>

      <AnimatePresence>
        {visible && (
          <motion.div
            key="cursor-tooltip"
            className="fixed z-50 pointer-events-none"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{
              opacity: 1,
              scale: 1,
              x: position.x + 15,
              y: position.y + 15,
              transition: { type: 'spring', stiffness: 300, damping: 20 },
            }}
            exit={{ opacity: 0, scale: 0.9 }}>
            <div className="bg-gray-800 text-white text-sm px-3 py-1 rounded-lg shadow-lg">
              ✨ Smooth pointer tooltip
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
