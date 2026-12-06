import React, { useEffect, useRef } from "react";
import { motion } from "framer-motion";

export default function Splash({ onDone, sub = "Pannello Distributore" }) {
  const cb = useRef(onDone);
  cb.current = onDone;
  useEffect(() => {
    const t = setTimeout(() => cb.current(), 2800);
    return () => clearTimeout(t);
  }, []);

  return (
    <motion.div
      className="splash"
      onClick={() => cb.current()}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.06, filter: "blur(6px)" }}
      transition={{ duration: 0.7, ease: [0.4, 0, 0.2, 1] }}
    >
      <motion.div
        className="splash-ring"
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: [0.85, 1.08, 1], opacity: [0, 0.5, 0.25] }}
        transition={{ duration: 2.2, ease: "easeOut" }}
      />
      <div className="splash-in">
        <div className="splash-word">
          {"GHEP".split("").map((c, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, y: 44, rotateX: 45, filter: "blur(12px)" }}
              animate={{ opacity: 1, y: 0, rotateX: 0, filter: "blur(0px)" }}
              transition={{ delay: 0.2 + i * 0.13, duration: 0.85, ease: [0.2, 0.7, 0.2, 1] }}
            >
              {c}
            </motion.span>
          ))}
        </div>
        <motion.div
          className="splash-420"
          initial={{ opacity: 0, scale: 0.65, letterSpacing: "1.2em" }}
          animate={{ opacity: 1, scale: 1, letterSpacing: "0.85em" }}
          transition={{ delay: 0.9, duration: 0.9, ease: [0.2, 0.7, 0.2, 1] }}
        >
          420
        </motion.div>
        <motion.div
          className="splash-line"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 1.35, duration: 0.85, ease: "easeInOut" }}
        />
        <motion.p
          className="splash-sub"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.75, duration: 0.7 }}
        >
          {sub}
        </motion.p>
      </div>
    </motion.div>
  );
}
