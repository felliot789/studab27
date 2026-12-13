import Image from "next/image";
import logo from "@/assets/studab27-logo.svg";

export function BrandLogo({ alt = "StudAb27", className = "" }: { alt?: string; className?: string }) {
  return <Image src={logo} alt={alt} width={720} height={248} className={`brand-logo ${className}`.trim()} loading="eager" unoptimized />;
}
