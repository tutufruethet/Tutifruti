"use client"

import React, {
  useEffect,
  useState,
  type ElementType,
  type ReactNode,
} from "react"

import { cn } from "@/lib/utils"

export interface VideoTextProps {
  /**
   * The video source URL
   */
  src: string
  /**
   * Additional className for the container
   */
  className?: string
  /**
   * Whether to autoplay the video
   */
  autoPlay?: boolean
  /**
   * Whether to mute the video
   */
  muted?: boolean
  /**
   * Whether to loop the video
   */
  loop?: boolean
  /**
   * Whether to preload the video
   */
  preload?: "auto" | "metadata" | "none"
  /**
   * The content to display (will have the video "inside" it)
   */
  children: ReactNode
  /**
   * Font size for the text mask (in viewport width units)
   * @default 10
   */
  fontSize?: string | number
  /**
   * Font weight for the text mask
   * @default "bold"
   */
  fontWeight?: string | number
  /**
   * Text anchor for the text mask
   * @default "middle"
   */
  textAnchor?: string
  /**
   * Dominant baseline for the text mask
   * @default "middle"
   */
  dominantBaseline?: string
  /**
   * Font family for the text mask
   * @default "sans-serif"
   */
  fontFamily?: string
  /**
   * The element type to render for the text
   * @default "div"
   */
  as?: ElementType
}

export function VideoText({
  src,
  children,
  className = "",
  autoPlay = true,
  muted = true,
  loop = true,
  preload = "auto",
  fontSize = 20,
  fontWeight = "bold",
  textAnchor = "middle",
  dominantBaseline = "middle",
  fontFamily = "sans-serif",
  as: Component = "div",
}: VideoTextProps) {
  // NÉVOA: clip-path com <clipPath> inline no lugar da máscara em data-URI.
  // Assim o texto usa as fontes carregadas na página (imagem SVG não enxerga web fonts).
  const content = React.Children.toArray(children).join("")
  const id = React.useId().replace(/:/g, "")
  const box = React.useRef<HTMLDivElement>(null)
  const [tam, setTam] = useState({ w: 0, h: 0 })

  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setTam({ w: e.contentRect.width, h: e.contentRect.height }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const px =
    typeof fontSize === "number" ? (fontSize / 100) * (typeof window !== "undefined" ? window.innerWidth : 1440) : fontSize

  return (
    <Component className={cn(`relative size-full`, className)}>
      <svg width="0" height="0" aria-hidden className="absolute">
        <clipPath id={`vt-${id}`} clipPathUnits="userSpaceOnUse">
          <text
            x={tam.w / 2}
            y={tam.h / 2}
            fontSize={px}
            fontWeight={fontWeight}
            textAnchor={textAnchor as React.SVGAttributes<SVGTextElement>["textAnchor"]}
            dominantBaseline={dominantBaseline as React.SVGAttributes<SVGTextElement>["dominantBaseline"]}
            fontFamily={fontFamily}
          >
            {content}
          </text>
        </clipPath>
      </svg>
      <div ref={box} className="absolute inset-0" style={{ clipPath: `url(#vt-${id})` }}>
        <video className="h-full w-full object-cover" autoPlay={autoPlay} muted={muted} loop={loop} preload={preload} playsInline aria-hidden>
          <source src={src} />
        </video>
      </div>
      <span className="sr-only">{content}</span>
    </Component>
  )
}
