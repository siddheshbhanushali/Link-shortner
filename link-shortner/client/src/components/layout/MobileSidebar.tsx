"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  FiMenu,
  FiX,
  FiHome,
  FiLink,
  FiBarChart2,
  FiSettings,
} from "react-icons/fi";

const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: FiHome },
  { label: "Links", href: "/links", icon: FiLink },
  { label: "Analytics", href: "/analytics", icon: FiBarChart2 },
  { label: "Settings", href: "/settings", icon: FiSettings },
];

export default function MobileSidebar() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="lg:hidden p-2 text-zinc-400 hover:text-white cursor-pointer"
      >
        <FiMenu className="w-6 h-6" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-50 bg-black/60 lg:hidden"
            />
            <motion.div
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="fixed left-0 top-0 bottom-0 z-50 w-64 bg-zinc-950 border-r border-zinc-800 lg:hidden"
            >
              <div className="h-16 flex items-center justify-between px-6 border-b border-zinc-800">
                <span className="text-lg font-bold text-white">Sniplink</span>
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-zinc-400 hover:text-white cursor-pointer"
                >
                  <FiX className="w-5 h-5" />
                </button>
              </div>
              <nav className="py-6 px-3">
                <ul className="space-y-1">
                  {navItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={() => setIsOpen(false)}
                          className={cn(
                            "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all",
                            isActive
                              ? "bg-indigo-600/10 text-indigo-400"
                              : "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/50",
                          )}
                        >
                          <item.icon className="w-5 h-5" />
                          {item.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
