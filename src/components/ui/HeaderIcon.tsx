"use client";
import Link from "next/link";
import React from "react";

interface HeaderIconProps {
  icon: React.ReactNode;
  label: string;
  href?: string;
  onClick?: () => void;
}

export default function HeaderIcon({ icon, label, href, onClick }: HeaderIconProps) {
  const content = (
    <div className="flex flex-col items-center justify-center cursor-pointer">
      <div className="text-gray-700 hover:text-black">
        {icon}
      </div>
      <span className="text-xs mt-1 text-gray-600">{label}</span>
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="block">
        {content}
      </Link>
    );
  }

  return (
    <button onClick={onClick} className="block">
      {content}
    </button>
  );
}
