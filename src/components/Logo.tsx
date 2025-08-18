"use client";
import Link from "next/link";
import Image from "next/image";

type Props = {
  src?: string;
  width?: number;
  height?: number;
  alt?: string;
  className?: string;
};

export default function Logo({
  src = "/logo.png", // public/logo.png içine görselinizi koyun
  width = 400,
  height = 150,
  alt = "DNCharme",
  className = "h-20 w-auto md:h-24 lg:h-32", // büyütüldü
}: Props) {
  return (
    <Link href="/" aria-label="Home" className="flex items-center">
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        priority
        className={className}
      />
    </Link>
  );
}