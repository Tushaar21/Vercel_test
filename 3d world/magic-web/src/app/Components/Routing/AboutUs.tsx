"use client";

import { useRouter } from "next/navigation";

export default function About() {
  const router = useRouter();   
  return (
    <button
      onClick={() => router.push("/about")}
      className="h-full text-white px-2 hover:bg-linear-to-t from-blur from-5% to-gray-900 to-50%"
    >
      About
    </button>
  );
}