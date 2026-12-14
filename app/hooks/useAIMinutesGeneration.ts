"use client";

import { useState, useEffect, useRef } from "react";

export const useAIMinutesGeneration = (
  apiKey: string,
  interval: number,
  transcript: string,
  memo: string
) => {
  const [proposedMinutes, setProposedMinutes] = useState("");
  const [isGeneratingMinutes, setIsGeneratingMinutes] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  // 生成を中止する関数
  const cancelGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setIsGeneratingMinutes(false);
    }
  };

  useEffect(() => {
    const generateMinutes = async () => {
      if (!apiKey || (!transcript && !memo)) return;

      try {
        setIsGeneratingMinutes(true);
        abortControllerRef.current = new AbortController();

        const response = await fetch("/api/generate-minutes", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            apiKey,
            transcript,
            memo,
          }),
          signal: abortControllerRef.current.signal,
        });

        if (!response.ok) throw new Error("Failed to generate minutes");

        const data = await response.json();
        setProposedMinutes(data.minutes);
      } catch (error) {
        if (error.name === "AbortError") {
          console.log("Minutes generation was cancelled");
        } else {
          console.error("Error generating minutes:", error);
        }
      } finally {
        setIsGeneratingMinutes(false);
        abortControllerRef.current = null;
      }
    };

    const timer = setInterval(generateMinutes, interval * 1000);
    return () => {
      clearInterval(timer);
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [apiKey, interval, transcript, memo]);

  return { proposedMinutes, isGeneratingMinutes, cancelGeneration };
};
