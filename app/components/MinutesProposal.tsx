"use client";

import React from "react";

interface MinutesProposalProps {
  proposedMinutes: string;
  savedMinutes: string;
  isGenerating: boolean;
  onCancel?: () => void;
}

const MinutesProposal: React.FC<MinutesProposalProps> = ({
  proposedMinutes,
  savedMinutes,
  isGenerating,
  onCancel,
}) => {
  const displayMinutes = proposedMinutes || savedMinutes;

  return (
    <div className="minutes-proposal">
      <div className="minutes-header">
        <h2>
          AI議事録提案
          {isGenerating && (
            <span className="generating-status">
              <span className="generating-text">生成中...</span>
              <button onClick={onCancel} className="cancel-button">
                生成を中止
              </button>
            </span>
          )}
        </h2>
      </div>
      <div className="minutes-content">
        {displayMinutes && <pre>{displayMinutes}</pre>}
      </div>

      <style jsx>{`
        .minutes-header h2 {
          display: flex;
          align-items: center;
          gap: 1rem;
        }
        .generating-status {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.9rem;
          font-weight: normal;
        }
        .generating-text {
          color: #666;
        }
        .cancel-button {
          padding: 0.25rem 0.5rem;
          font-size: 0.8rem;
          background-color: #ff4444;
          color: white;
          border: none;
          border-radius: 4px;
          cursor: pointer;
        }
        .cancel-button:hover {
          background-color: #ff0000;
        }
      `}</style>
    </div>
  );
};

export default MinutesProposal;
