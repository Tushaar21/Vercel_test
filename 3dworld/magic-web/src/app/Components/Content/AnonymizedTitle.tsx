"use client";

import { useState, useEffect } from "react";
import DecryptedText from "@/component/DecryptedText";

export default function AnonymizedTitle() {
  const [key, setKey] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      // This forces the DecryptedText component to restart
      setKey(prev => prev + 1);
    }, 12000);

    return () => clearInterval(interval);
  }, []);

  return (
    <DecryptedText
      key={key}
      text="Magic Data Anonymizer"
      animateOn="view"       // or "hover", or "both"
      speed={100}
      maxIterations={10}
      revealDirection="center"
      className="text-green-300 text-5xl md:text-8xl font-bold"
      encryptedClassName="opacity-80"
    />
  );
}
