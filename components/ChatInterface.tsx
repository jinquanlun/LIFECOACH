'use client';

import { useState, useEffect, useCallback } from 'react';
import { Message, ScenarioType, SCENARIOS, Conversation } from '@/types';
import { generateId } from '@/lib/utils';
import {
  saveConversation,
  createNewConversation,
  getCurrentConversation,
  getLastScenario,
  saveMoodAnalysis
} from '@/lib/storage';
import ScenarioSelector from './ScenarioSelector';
import MessageList from './MessageList';
import MessageInput from './MessageInput';
import MoodSidebar from './MoodSidebar';

export default function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentScenario, setCurrentScenario] = useState<ScenarioType>('general');
  const [isLoading, setIsLoading] = useState(false);
  const [currentConversation, setCurrentConversation] = useState<Conversation | null>(null);
  const [streamingMessageId, setStreamingMessageId] = useState<string | undefined>();
  const [isMoodSidebarOpen, setIsMoodSidebarOpen] = useState(false);

  // 初始化：加载最后的场景和对话
  useEffect(() => {
    const lastScenario = getLastScenario();
    setCurrentScenario(lastScenario);

    const existingConversation = getCurrentConversation();
    if (existingConversation && existingConversation.scenario === lastScenario) {
      setCurrentConversation(existingConversation);
      setMessages(existingConversation.messages);
    } else {
      // 创建新对话
      const newConversation = createNewConversation(lastScenario);
      setCurrentConversation(newConversation);
      setMessages([]);
    }
  }, []);

  // 分析用户情绪
  const analyzeMood = useCallback(async (userMessage: Message) => {
    try {
      if (!currentConversation) return;

      const response = await fetch('/api/mood-analysis', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userMessage.content,
          scenario: currentScenario,
          sessionId: currentConversation.id,
          messageId: userMessage.id
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const moodAnalysis = data.analysis;

        // 保存情绪分析到localStorage
        saveMoodAnalysis(moodAnalysis);

        // 更新消息中的情绪分析数据
        setMessages(prev => prev.map(msg =>
          msg.id === userMessage.id
            ? { ...msg, moodAnalysis }
            : msg
        ));

        console.log('情绪分析完成:', moodAnalysis.dominantMood, moodAnalysis.summary);
      }
    } catch (error) {
      console.error('情绪分析失败:', error);
      // 静默失败，不影响正常对话流程
    }
  }, [currentScenario, currentConversation]);

  // 场景切换处理（开始新会话）
  const handleScenarioChange = useCallback((newScenario: ScenarioType) => {
    setCurrentScenario(newScenario);

    // 创建新对话
    const newConversation = createNewConversation(newScenario);
    setCurrentConversation(newConversation);
    setMessages([]);
    setIsLoading(false);
    setStreamingMessageId(undefined);
  }, []);

  // 发送消息处理
  const handleSendMessage = useCallback(async (messageText: string) => {
    if (!messageText.trim() || isLoading || !currentConversation) return;

    const userMessage: Message = {
      id: generateId(),
      role: 'user',
      content: messageText,
      timestamp: new Date()
    };

    // 添加用户消息并保存
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setIsLoading(true);

    // 保存到localStorage
    const updatedConversation: Conversation = {
      ...currentConversation,
      messages: updatedMessages,
      updatedAt: new Date()
    };
    saveConversation(updatedConversation);
    setCurrentConversation(updatedConversation);

    // 异步进行情绪分析（不阻塞对话流程）
    setTimeout(() => {
      analyzeMood(userMessage);
    }, 1000);

    try {
      // 调用API
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: messageText,
          scenario: currentScenario,
          sessionId: currentConversation.id
        }),
      });

      if (!response.ok) {
        throw new Error('API请求失败');
      }

      // 创建AI消息
      const aiMessageId = generateId();
      const aiMessage: Message = {
        id: aiMessageId,
        role: 'assistant',
        content: '',
        timestamp: new Date()
      };

      const messagesWithAI = [...updatedMessages, aiMessage];
      setMessages(messagesWithAI);
      setStreamingMessageId(aiMessageId);
      setIsLoading(false);

      // 处理流式响应
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        throw new Error('无法读取响应流');
      }

      let accumulatedContent = '';

      while (true) {
        const { done, value } = await reader.read();

        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));

              if (data.type === 'content') {
                accumulatedContent += data.content;
                setMessages(prev => prev.map(msg =>
                  msg.id === aiMessageId
                    ? { ...msg, content: accumulatedContent }
                    : msg
                ));
              } else if (data.type === 'done') {
                setStreamingMessageId(undefined);

                // 保存完成的对话到localStorage
                setMessages(prev => {
                  const finalMessages = prev.map(msg =>
                    msg.id === aiMessageId
                      ? { ...msg, content: accumulatedContent }
                      : msg
                  );

                  const finalConversation: Conversation = {
                    ...currentConversation,
                    messages: finalMessages,
                    updatedAt: new Date()
                  };
                  saveConversation(finalConversation);
                  setCurrentConversation(finalConversation);

                  return finalMessages;
                });

                break;
              } else if (data.type === 'error') {
                throw new Error(data.error);
              }
            } catch (parseError) {
              // 忽略解析错误，继续处理下一行
              continue;
            }
          }
        }
      }

    } catch (error: any) {
      console.error('发送消息失败:', error);

      // 显示错误消息
      const errorMessage: Message = {
        id: generateId(),
        role: 'assistant',
        content: `抱歉，发生了错误：${error.message || '网络连接异常，请重试'}`,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, errorMessage]);
      setIsLoading(false);
      setStreamingMessageId(undefined);
    }
  }, [currentScenario, messages, currentConversation, isLoading, analyzeMood]);

  // 获取当前场景信息
  const currentScenarioInfo = SCENARIOS.find(s => s.id === currentScenario);

  return (
    <div className="flex h-screen">
      {/* 主对话区域 */}
      <div className="flex-1 max-w-4xl mx-auto flex flex-col bg-white shadow-xl">
        {/* 头部 */}
        <div className="border-b border-gray-200 p-4 bg-white">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">AI生活教练</h1>
              <p className="text-gray-600 text-sm">
                当前场景：{currentScenarioInfo?.icon} {currentScenarioInfo?.name} - {currentScenarioInfo?.description}
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setIsMoodSidebarOpen(!isMoodSidebarOpen)}
                className={`p-2 rounded-lg transition-colors ${
                  isMoodSidebarOpen
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                title="情绪分析"
              >
                🧠
              </button>
              <div className="text-right">
                <div className="text-sm text-gray-500">会话ID</div>
                <div className="text-xs text-gray-400 font-mono">
                  {currentConversation?.id.slice(0, 8) || '...'}...
                </div>
              </div>
            </div>
          </div>

          {/* 场景选择器 */}
          <ScenarioSelector
            currentScenario={currentScenario}
            onScenarioChange={handleScenarioChange}
          />
        </div>

        {/* 消息列表 */}
        <MessageList
          messages={messages}
          isLoading={isLoading}
          streamingMessageId={streamingMessageId}
        />

        {/* 输入区域 */}
        <MessageInput
          onSendMessage={handleSendMessage}
          disabled={isLoading}
        />
      </div>

      {/* 情绪分析侧边栏 */}
      <MoodSidebar
        isOpen={isMoodSidebarOpen}
        onClose={() => setIsMoodSidebarOpen(false)}
      />
    </div>
  );
}