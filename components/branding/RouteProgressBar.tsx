"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
export function RouteProgressBar(){
 const pathname=usePathname(); const params=useSearchParams(); const [active,setActive]=useState(false); const first=useRef(true);
 useEffect(()=>{ if(first.current){first.current=false;return;} setActive(true); const t=setTimeout(()=>setActive(false),650); return ()=>clearTimeout(t); },[pathname,params]);
 useEffect(()=>{ const onClick=(e:MouseEvent)=>{ const a=(e.target as HTMLElement).closest?.("a[href]") as HTMLAnchorElement|null; if(a&&a.origin===location.origin&&a.pathname!==location.pathname) setActive(true); }; document.addEventListener("click",onClick); return ()=>document.removeEventListener("click",onClick); },[]);
 return <AnimatePresence>{active&&<motion.div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-amber" initial={{scaleX:0,opacity:1}} animate={{scaleX:.85}} exit={{scaleX:1,opacity:0}} transition={{duration:.28,ease:[.22,1,.36,1]}}/>}</AnimatePresence>;
}
