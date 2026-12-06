import React, { useEffect, useRef } from "react";
import { motion } from "framer-motion";

// Animazione di entrata: GHEP si compone lettera per lettera, poi 420 e la linea dorata
export default function Splash({ onDone, sub }) {
  const cb = useRef(onDone);
  cb.current = onDone;
  useEffect(() => {
    const t = setTimeout(() => cb.current(), 3400);
    return () => clearTimeout(t);
  }, []);

  return (
    <motion.div
      className="splash"
      onClick={() => cb.current()}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      transition={{ duration: 0.85, ease: [0.4, 0, 0.2, 1] }}
    >
      <div className="splash-in">
        <div className="splash-word">
          {"GHEP".split("").map((c, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, y: 40, filter: "blur(14px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ delay: 0.3 + i * 0.15, duration: 0.95, ease: [0.2, 0.7, 0.2, 1] }}
            >
              {c}
            </motion.span>
          ))}
        </div>
        <motion.div
          className="splash-420"
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1.15, duration: 1, ease: [0.2, 0.7, 0.2, 1] }}
        >
          420
        </motion.div>
        <motion.div
          className="splash-line"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 1.7, duration: 1, ease: "easeInOut" }}
        />
        <motion.p className="splash-sub" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2.2, duration: 0.8 }}>
          {sub}
        </motion.p>
      </div>
    </motion.div>
  );
}
