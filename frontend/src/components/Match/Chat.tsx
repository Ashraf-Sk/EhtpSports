import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { messagesAPI } from '../../services/api';
import { getSocket } from '../../services/socket';
import { Message } from '../../types';
import { format } from 'date-fns';
import './Chat.css';

interface ChatProps {
  matchId: string;
}

export const Chat: React.FC<ChatProps> = ({ matchId }) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const response = await messagesAPI.getByMatchId(matchId);
        setMessages(response.data.messages);
      } catch (error) {
        console.error('Failed to fetch messages:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();

    // Join match room
    const socket = getSocket();
    if (socket) {
      socket.emit('join_match', matchId);

      // Listen for new messages
      socket.on('new_message', (message: Message) => {
        setMessages((prev) => [...prev, message]);
      });

      socket.on('message_error', (error: { error: string }) => {
        console.error('Message error:', error.error);
      });

      return () => {
        socket.emit('leave_match', matchId);
        socket.off('new_message');
        socket.off('message_error');
      };
    }
  }, [matchId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user || sending) return;

    const messageText = newMessage.trim();
    setNewMessage('');
    setSending(true);

    try {
      // Try API first (fallback)
      await messagesAPI.create(matchId, messageText);
      
      // Socket will handle the real-time update via 'new_message' event
    } catch (error) {
      console.error('Failed to send message:', error);
      setNewMessage(messageText); // Restore message on error
    } finally {
      setSending(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  if (loading) {
    return (
      <div className="chat-container">
        <div className="chat-header">
          <h3>Match Chat</h3>
        </div>
        <div className="chat-loading">Loading messages...</div>
      </div>
    );
  }

  return (
    <div className="chat-container">
      <div className="chat-header">
        <h3>Match Chat</h3>
        <span className="chat-subtitle">{messages.length} messages</span>
      </div>
      
      <div className="chat-messages" ref={chatContainerRef}>
        {messages.length === 0 ? (
          <div className="chat-empty">
            <p>No messages yet. Start the conversation!</p>
          </div>
        ) : (
          messages.map((message) => {
            const isOwnMessage = message.user_id === user?.id;
            return (
              <div
                key={message.id}
                className={`chat-message ${isOwnMessage ? 'own' : 'other'}`}
              >
                {!isOwnMessage && (
                  <div className="message-avatar">
                    {message.profile_photo ? (
                      <img src={message.profile_photo} alt={message.name} />
                    ) : (
                      <div className="avatar-placeholder">
                        {message.name?.charAt(0).toUpperCase() || '?'}
                      </div>
                    )}
                  </div>
                )}
                <div className="message-content">
                  {!isOwnMessage && (
                    <div className="message-sender">{message.name || 'Unknown'}</div>
                  )}
                  <div className="message-bubble">
                    <p>{message.message}</p>
                    <span className="message-time">
                      {format(new Date(message.created_at), 'HH:mm')}
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      <form className="chat-input-form" onSubmit={handleSubmit}>
        <textarea
          className="chat-input"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Type a message... (Press Enter to send)"
          rows={2}
          maxLength={1000}
          disabled={sending || !user}
        />
        <button
          type="submit"
          className="chat-send-btn"
          disabled={!newMessage.trim() || sending || !user}
        >
          {sending ? 'Sending...' : 'Send'}
        </button>
      </form>
    </div>
  );
};

