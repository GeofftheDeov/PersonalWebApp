"use client";

import { useSearchParams } from "next/navigation";
import PrototypeSwitcher from "@/components/PrototypeSwitcher";
import VariantA from "./VariantA";
import VariantB from "./VariantB";
import VariantC from "./VariantC";

const VARIANTS = [
  { key: "A", name: "Cinematic trailer hero" },
  { key: "B", name: "Portfolio project page" },
  { key: "C", name: "The Descent (scroll story)" },
];

export default function Prototype() {
  const variant = useSearchParams().get("variant")?.toUpperCase() ?? "A";
  return (
    <>
      {variant === "A" && <VariantA />}
      {variant === "B" && <VariantB />}
      {variant === "C" && <VariantC />}
      <PrototypeSwitcher variants={VARIANTS} current={variant} />
    </>
  );
}
