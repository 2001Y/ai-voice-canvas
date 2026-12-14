"use client";

import "regenerator-runtime/runtime";
import React, { useState, useCallback, useEffect, useRef } from "react";
import SpeechRecognition, {
  useSpeechRecognition,
} from "react-speech-recognition";
import { Toaster, toast } from "sonner";
import MemoArea from "./MemoArea";
import MinutesProposal from "./MinutesProposal";
import Settings from "./Settings";
import TranscriptArea from "./TranscriptArea";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { useAIMinutesGeneration } from "../hooks/useAIMinutesGeneration";

const VoiceCanvas: React.FC = () => {
  const {
    transcript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition,
  } = useSpeechRecognition();
  const [apiKey, setApiKey] = useLocalStorage<string>("openai_api_key", "");

  // memoGenerationIntervalを削除
  const [minutesGenerationInterval, setMinutesGenerationInterval] =
    useLocalStorage<number>("minutes_generation_interval", 30);

  // メモをuseStateで管理
  const [memo, setMemo] = useState("");

  const { proposedMinutes, isGeneratingMinutes, cancelGeneration } =
    useAIMinutesGeneration(apiKey, minutesGenerationInterval, transcript, memo);

  // メモと議事録のローカルストレージ管理を追加
  const [savedMemo, setSavedMemo] = useLocalStorage<string>("memo", "");
  const [savedTranscript, setSavedTranscript] = useLocalStorage<string>(
    "transcript",
    ""
  );
  const [savedMinutes, setSavedMinutes] = useLocalStorage<string>(
    "minutes",
    ""
  );

  // 初期値を設定
  useEffect(() => {
    setMemo(savedMemo);
  }, []);

  // メモの自動保存（30秒ごと）
  useEffect(() => {
    const saveInterval = setInterval(() => {
      setSavedMemo(memo);
    }, 30000);

    return () => clearInterval(saveInterval);
  }, [memo, setSavedMemo]);

  // 音声入力結果の自動保存（30秒ごと）
  useEffect(() => {
    const saveInterval = setInterval(() => {
      setSavedTranscript(transcript);
    }, 30000);

    return () => clearInterval(saveInterval);
  }, [transcript, setSavedTranscript]);

  // 議事録が生成されたときに保存
  useEffect(() => {
    if (proposedMinutes) {
      setSavedMinutes(proposedMinutes);
    }
  }, [proposedMinutes, setSavedMinutes]);

  const toggleListening = useCallback(() => {
    if (listening) {
      SpeechRecognition.stopListening();
    } else {
      SpeechRecognition.startListening({ continuous: true, language: "ja-JP" });
    }
  }, [listening]);

  const handleAcceptProposal = useCallback(() => {
    setMemo("");
    resetTranscript();
    setSavedMemo("");
    setSavedTranscript("");
    toast.info("議事録を採用しました");
  }, [resetTranscript, setMemo, setSavedMemo, setSavedTranscript]);

  const handleClearAll = useCallback(() => {
    setMemo("");
    resetTranscript();
    setSavedMemo("");
    setSavedTranscript("");
    setSavedMinutes("");
    toast.warning("全てのデータをクリアしました");
  }, [
    resetTranscript,
    setMemo,
    setSavedMemo,
    setSavedTranscript,
    setSavedMinutes,
  ]);

  // lodashを使用せずに、前回の保存時間を記録する方法で実装
  const lastMemoSaveTimeRef = useRef<number>(0);

  const saveMemoToLocalStorage = useCallback(
    (memoToSave: string) => {
      const now = Date.now();
      if (now - lastMemoSaveTimeRef.current > 1000) {
        setSavedMemo(memoToSave);
        lastMemoSaveTimeRef.current = now;
      }
    },
    [setSavedMemo]
  );

  const handleMemoChange = useCallback(
    (newMemo: string) => {
      setMemo(newMemo);
      // 保存を1秒に1回に制限
      saveMemoToLocalStorage(newMemo);
    },
    [setMemo, saveMemoToLocalStorage]
  );

  if (!browserSupportsSpeechRecognition) {
    return (
      <div className="error">ブラウザが音声認識をサポートしていません。</div>
    );
  }

  return (
    <div className="voice-canvas">
      <Toaster position="bottom-right" />
      <header className="header">
        <h1>AI Voice Canvas</h1>
        <div className="button-group">
          <button
            onClick={toggleListening}
            className={`button ${listening ? "primary" : "secondary"}`}
          >
            {listening ? "STOP" : "START"}
          </button>
          <button onClick={handleClearAll} className="button warning">
            全てクリア
          </button>
        </div>
      </header>
      <div className="content">
        <div className="left-column">
          <MemoArea
            memo={memo}
            onUpdateMemo={handleMemoChange}
            onBlur={() => saveMemoToLocalStorage(memo)}
          />
          <TranscriptArea transcript={transcript} />
        </div>
        <div className="right-column">
          <MinutesProposal
            proposedMinutes={proposedMinutes}
            savedMinutes={savedMinutes}
            isGenerating={isGeneratingMinutes}
            onCancel={cancelGeneration}
          />
        </div>
      </div>
      <Settings
        apiKey={apiKey}
        onApiKeyChange={setApiKey}
        minutesGenerationInterval={minutesGenerationInterval}
        onMinutesGenerationIntervalChange={setMinutesGenerationInterval}
      />
    </div>
  );
};

export default VoiceCanvas;
