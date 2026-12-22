"use client";
import Image from "next/image";
import { useState } from "react";
import type { Project } from "@/lib/github";
export default function Preview({ project }: { project: Project }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="preview">
      <strong>{project.repo}</strong>
      {!failed && (
        <Image
          src={"/api/preview/" + project.repo}
          alt={project.title + " project preview"}
          fill
          unoptimized
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}
