"use client";
// Aceternity StickyScroll, adaptado para a NÉVOA:
// - rolagem da página (target) em vez de caixa com overflow próprio;
// - sem cores fixas (herda o tema);
// - painel fixo também no celular, abaixo dos textos.
import React, { useRef } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { cn } from "@/lib/utils";

export const StickyScroll = ({
  content,
  contentClassName,
  titleClassName,
}: {
  content: {
    title: string;
    description: string;
    eyebrow?: string;
    content?: React.ReactNode;
  }[];
  contentClassName?: string;
  titleClassName?: string;
}) => {
  const [activeCard, setActiveCard] = React.useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start center", "end center"],
  });
  const cardLength = content.length;
  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const i = Math.min(cardLength - 1, Math.max(0, Math.floor(latest * cardLength)));
    if (i !== activeCard) setActiveCard(i);
  });

  return (
    <div ref={ref} className="relative grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-5">
      <div className="lg:col-span-6">
        {content.map((item, index) => (
          <div key={item.title + index} className="flex min-h-[70svh] flex-col justify-center py-10">
            {item.eyebrow && (
              <motion.p animate={{ opacity: activeCard === index ? 1 : 0.35 }} className="rotulo mb-4">
                {item.eyebrow}
              </motion.p>
            )}
            <motion.h3
              animate={{ opacity: activeCard === index ? 1 : 0.25 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className={cn("titulo", titleClassName)}
            >
              {item.title}
            </motion.h3>
            <motion.p
              animate={{ opacity: activeCard === index ? 0.8 : 0.2 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 max-w-sm text-base leading-relaxed"
            >
              {item.description}
            </motion.p>
            {/* no celular o conteúdo aparece junto do texto */}
            <div className="mt-8 lg:hidden">{item.content ?? null}</div>
          </div>
        ))}
      </div>
      <div className="hidden lg:col-span-5 lg:col-start-8 lg:block">
        <div className={cn("sticky top-[15svh] h-[70svh] overflow-hidden", contentClassName)}>
          <AnimatePresence mode="wait">
            <motion.div
              key={activeCard}
              initial={{ opacity: 0, y: 24, filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -16, filter: "blur(6px)" }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="h-full"
            >
              {content[activeCard].content ?? null}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
