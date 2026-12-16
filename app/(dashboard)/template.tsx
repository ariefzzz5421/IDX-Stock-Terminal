"use client";
import { motion } from "motion/react";
export default function DashboardTemplate({children}:{children:React.ReactNode}){
 return <motion.div className="flex min-h-0 flex-1 flex-col" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{duration:.25,ease:[.22,1,.36,1]}}>{children}</motion.div>;
}
