"use client";
import { motion, useReducedMotion } from "motion/react";
const SIZES={sm:{cell:3,gap:2,wave:18},md:{cell:5,gap:3,wave:30},lg:{cell:8,gap:3,wave:48}} as const;
export function InlineBrandLoader({size="md",accentClassName="bg-amber",label="Memuat"}:{size?:"sm"|"md"|"lg";accentClassName?:string;label?:string}){
 const reduce=useReducedMotion(); const s=SIZES[size];
 return <span role="status" aria-label={label} className="inline-flex flex-col items-center gap-1">
  <span className="grid grid-cols-3" style={{gap:s.gap}} aria-hidden="true">
   {Array.from({length:9},(_,i)=>{const step=(i%3)+Math.floor(i/3);return <motion.span key={i} className={`rounded-[2px] ${accentClassName}`} style={{width:s.cell,height:s.cell}} animate={reduce?{opacity:.7}:{opacity:[.22,1,.22],scale:[.88,1,.88]}} transition={{duration:1.1,repeat:Infinity,delay:step*.11,ease:"easeInOut"}}/>})}
  </span>
  <svg width={s.wave} height={Math.max(4,s.wave/6)} viewBox="0 0 48 8" fill="none" aria-hidden="true">
   <motion.path d="M1 5 C8 1,14 8,22 4 S38 1,47 4" stroke="var(--color-amber)" strokeWidth="2" strokeLinecap="round" animate={reduce?{opacity:.7}:{pathLength:[0,1,1],opacity:[.4,1,.4]}} transition={{duration:1.4,repeat:Infinity,ease:"easeInOut"}}/>
  </svg>
 </span>;
}
