"use client";

import { useRouter } from "next/navigation";

export default function ProjectsRoute() {
  const router = useRouter();   
  return (
    <button
      onClick={() => router.push("/projects")}
      className="h-full text-white px-2 hover:bg-linear-to-t from-blur from-5% to-gray-900 to-50%"
    >
      Projects
    </button>
  );
}
