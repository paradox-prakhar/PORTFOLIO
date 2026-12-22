"use client";
import Image from "next/image";
import { useState } from "react";
import type { Project } from "@/lib/github";
export default function Preview({ project }: { project: Project }) {
  const [source, setSource] = useState<"local" | "fallback" | "failed">(
    "local",
  );
  return (
    <div className="preview">
      <strong>{project.repo}</strong>
      {source !== "failed" && (
        <Image
          src={
            source === "local" ? project.image : "/api/preview/" + project.repo
          }
          alt={project.title + " application screenshot"}
          fill
          sizes={
            project.repo === "vitalEdge"
              ? "195px"
              : "(max-width: 960px) 80vw, 510px"
          }
          unoptimized={source === "fallback"}
          onError={() => setSource(source === "local" ? "fallback" : "failed")}
        />
      )}
    </div>
  );
}
