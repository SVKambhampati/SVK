"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";

interface StaggerGroupProps {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
  delay?: number;
  distance?: number;
}

const container = (stagger: number, delay: number) => ({
  hidden: {},
  show: {
    transition: { staggerChildren: stagger, delayChildren: delay },
  },
});

const item = (distance: number) => ({
  hidden: { opacity: 0, y: distance, scale: 0.97 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  },
});

export function StaggerGroup({
  children,
  className = "",
  stagger = 0.09,
  delay = 0,
  distance = 48,
}: StaggerGroupProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-5% 0px -5% 0px" });

  return (
    <motion.div
      ref={ref}
      className={className}
      variants={container(stagger, delay)}
      initial="hidden"
      animate={isInView ? "show" : "hidden"}
    >
      {Array.isArray(children)
        ? children.map((child, i) => (
            <motion.div key={i} variants={item(distance)}>
              {child}
            </motion.div>
          ))
        : <motion.div variants={item(distance)}>{children}</motion.div>}
    </motion.div>
  );
}
