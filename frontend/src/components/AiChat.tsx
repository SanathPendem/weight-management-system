import React, { useState } from 'react';
import { useAiChat } from '../hooks/useWeightManager';

export const AiChat: React.FC = () => {
  const { sendMessage, isPending } = useAiChat();
  const [messages, setMessages] = useState<any[]>([
    { role: 'coach', text: "Hello! I'm your weight management coach. Ask me questions about workout advice, healthy foods, calorie tracking, or hydration tips!" }
  ]);
  const [input, setInput] = useState('');

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isPending) return;

    const userText = input.trim();
    setMessages((prev) => [...prev, { role: 'user', text: userText }]);
    setInput('');

    try {
      const res = await sendMessage(userText);
      setMessages((prev) => [...prev, { role: 'coach', text: res.reply }]);
    } catch (e: any) {
      setMessages((prev) => [...prev, { role: 'coach', text: `Sorry, I encountered an error: ${e.message}` }]);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 120px)', gap: '20px' }}>
      <div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 700, marginBottom: '6px' }}>AI Fitness Coach</h1>
        <p style={{ color: 'var(--text-sub)', fontSize: '0.95rem' }}>Chat with our GPT-4o-powered coach for health advice, diets, and workout tips.</p>
      </div>

      {/* Chat messages area */}
      <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '16px', overflow: 'hidden' }}>
        
        {/* Messages display */}
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '14px', paddingBottom: '16px' }}>
          {messages.map((m, idx) => {
            const isUser = m.role === 'user';
            return (
              <div
                key={idx}
                style={{
                  alignSelf: isUser ? 'flex-end' : 'flex-start',
                  maxWidth: '75%',
                  padding: '12px 16px',
                  borderRadius: '12px',
                  borderTopRightRadius: isUser ? '2px' : '12px',
                  borderTopLeftRadius: isUser ? '12px' : '2px',
                  backgroundColor: isUser ? 'var(--primary)' : 'var(--bg-app)',
                  color: isUser ? 'white' : 'var(--text-main)',
                  border: isUser ? 'none' : '0.5px solid var(--border)',
                  lineHeight: '1.45',
                  fontSize: '0.9rem'
                }}
              >
                {m.text}
              </div>
            );
          })}
          
          {isPending && (
            <div style={{
              alignSelf: 'flex-start',
              padding: '12px 16px',
              borderRadius: '12px',
              borderTopLeftRadius: '2px',
              backgroundColor: 'var(--bg-app)',
              border: '0.5px solid var(--border)',
              display: 'flex', gap: '4px', alignItems: 'center'
            }}>
              <span className="skeleton" style={{ width: '8px', height: '8px', borderRadius: '50%' }} />
              <span className="skeleton" style={{ width: '8px', height: '8px', borderRadius: '50%', animationDelay: '0.2s' }} />
              <span className="skeleton" style={{ width: '8px', height: '8px', borderRadius: '50%', animationDelay: '0.4s' }} />
            </div>
          )}
        </div>

        {/* Input box form */}
        <form onSubmit={handleSend} style={{ display: 'flex', gap: '10px', borderTop: '0.5px solid var(--border)', paddingTop: '14px' }}>
          <input
            type="text"
            placeholder="Type your health question here..."
            className="form-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            style={{ flex: 1 }}
            disabled={isPending}
            required
          />
          <button type="submit" className="btn btn-primary" disabled={isPending}>
            Send
          </button>
        </form>
      </div>
    </div>
  );
};
