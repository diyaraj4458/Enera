import { useEffect, useRef, useState } from 'react';
import { Bot, Send, Sparkles, X, RotateCcw, ExternalLink, ShoppingBag } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { AI_QUICK_PROMPTS } from '../features/ai/quickPrompts';
import { useToast } from '../hooks/useToast';
import {
  appendUserMessage,
  closeAiDrawer,
  openAiDrawer,
  resetAiChat,
  sendAiMessage,
} from '../redux/slices/aiSlice';
import { addCartItem } from '../redux/slices/cartSlice';
import { formatCurrency } from '../utils/format';

const AiAssistantDrawer = () => {
  const [input, setInput] = useState('');
  const dispatch = useDispatch();
  const toast = useToast();
  const endRef = useRef(null);

  const { isOpen, messages, loading } = useSelector((state) => state.ai);
  const { isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    if (isOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loading, isOpen]);

  const handleSubmit = (textToSend) => {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed || loading) return;
    if (!textToSend) setInput('');
    dispatch(appendUserMessage(trimmed));
    dispatch(sendAiMessage({ message: trimmed }));
  };

  const handleQuickAdd = async (product) => {
    if (!isAuthenticated) {
      toast.info('Please sign in to add items to your cart.');
      return;
    }
    const res = await dispatch(addCartItem({ productId: product._id, quantity: 1 }));
    if (res.error) {
      toast.error(res.payload || 'Could not add item');
    } else {
      toast.success(`Added "${product.title}" to cart`);
    }
  };

  return (
    <>
      {/* Floating Action Button */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => dispatch(openAiDrawer())}
          className="fixed bottom-6 right-6 z-40 flex items-center gap-2.5 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3.5 text-sm font-semibold text-white shadow-xl shadow-indigo-600/30 transition-all hover:scale-105 hover:shadow-indigo-600/40"
          aria-label="Open Enera AI Assistant"
        >
          <Sparkles className="h-5 w-5" />
          <span>Ask Enera AI</span>
        </button>
      )}

      {/* Slide-over Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/30 backdrop-blur-[2px]">
          <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-4 text-white">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
                  <Bot className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold leading-tight">Enera AI Concierge</h3>
                  <p className="text-xs text-indigo-100">Grounded in live Enera catalog</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => dispatch(resetAiChat())}
                  className="rounded-lg p-2 text-indigo-100 hover:bg-white/15 hover:text-white transition-colors"
                  title="New conversation"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => dispatch(closeAiDrawer())}
                  className="rounded-lg p-2 text-indigo-100 hover:bg-white/15 hover:text-white transition-colors"
                  aria-label="Close AI Assistant"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/70">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                      msg.role === 'user'
                        ? 'bg-indigo-600 text-white rounded-br-sm'
                        : 'border border-slate-200 bg-white text-slate-700 rounded-bl-sm shadow-xs'
                    }`}
                  >
                    {msg.content}
                    {msg.role === 'assistant' && msg.provider === 'catalog-fallback' && (
                      <span className="mt-2 block text-[10px] font-medium text-slate-400">
                        Smart Catalog Mode (Add GEMINI_API_KEY in backend/.env for Gemini LLM)
                      </span>
                    )}
                  </div>

                  {/* Suggested Product Cards */}
                  {msg.suggestedProducts && msg.suggestedProducts.length > 0 && (
                    <div className="mt-2.5 w-full max-w-[92%] space-y-2">
                      {msg.suggestedProducts.map((prod) => (
                        <div
                          key={prod._id}
                          className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-2.5 shadow-xs"
                        >
                          <img
                            src={prod.thumbnail}
                            alt={prod.title}
                            className="h-14 w-14 rounded-lg object-cover bg-slate-100 shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <Link
                              to={`/products/${prod._id}`}
                              onClick={() => dispatch(closeAiDrawer())}
                              className="line-clamp-1 text-xs font-semibold text-slate-900 hover:text-indigo-600"
                            >
                              {prod.title}
                            </Link>
                            <div className="mt-0.5 flex items-center gap-2 text-xs">
                              <span className="font-bold text-indigo-600">
                                {formatCurrency(prod.price)}
                              </span>
                              <span className="text-slate-400">★ {prod.rating}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleQuickAdd(prod)}
                              disabled={prod.stock <= 0}
                              className="rounded-lg bg-slate-900 p-2 text-white hover:bg-indigo-600 disabled:bg-slate-200 transition-colors"
                              title="Add to cart"
                            >
                              <ShoppingBag className="h-3.5 w-3.5" />
                            </button>
                            <Link
                              to={`/products/${prod._id}`}
                              onClick={() => dispatch(closeAiDrawer())}
                              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 transition-colors"
                              title="View product"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs font-medium text-slate-500 w-fit">
                  <Sparkles className="h-4 w-4 animate-pulse text-indigo-600" />
                  <span>Searching Enera catalog & crafting advice...</span>
                </div>
              )}

              <div ref={endRef} />
            </div>

            {/* Quick Prompt Chips */}
            <div className="border-t border-slate-100 bg-white px-4 pt-3 pb-2">
              <div className="flex gap-1.5 overflow-x-auto pb-1.5">
                {AI_QUICK_PROMPTS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    disabled={loading}
                    onClick={() => handleSubmit(q)}
                    className="shrink-0 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-medium text-slate-600 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSubmit();
              }}
              className="border-t border-slate-100 bg-white p-3.5"
            >
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about budgets, specs, or gifts..."
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || loading}
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 transition-colors"
                  aria-label="Send message"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default AiAssistantDrawer;
