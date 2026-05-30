"use client";

import React, { useState, useEffect, useRef, Suspense, useCallback } from "react";
import { 
  Mail, 
  CheckCircle, 
  XCircle, 
  Search, 
  Clock, 
  User, 
  Inbox, 
  Send,
  ArrowLeft,
  LifeBuoy
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { 
  getInboxMessages, 
  handleMessageAction, 
  sendMessage, 
  getChatMessages, 
  getAdminUser,
  markMessagesAsRead
} from "@/actions/messages";
import { useSearchParams } from "next/navigation";

interface MessageInboxProps {
  currentUserId: string;
}

interface InboxMessage {
  id: string;
  from: string;
  fromUserId: string;
  fromUserRole?: string;
  subject: string;
  body: string;
  status: string;
  createdAt: string;
  studentInfo?: string;
  isTenantMe?: boolean;
}

interface ChatMessage {
  id: string;
  fromUserId: string;
  fromName: string;
  body: string;
  status: string;
  createdAt: string;
}

function MessageInboxContent({ currentUserId }: MessageInboxProps) {
  const [messages, setMessages] = useState<InboxMessage[]>([]);
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>("ALL"); // ALL, PENDING, ACCEPTED
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [supportLoading, setSupportLoading] = useState<boolean>(false);
  
  // Chat state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [newMessageText, setNewMessageText] = useState<string>("");
  const [sending, setSending] = useState<boolean>(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const searchParams = useSearchParams();
  const queryUserId = searchParams.get("userId");
  const queryUserName = searchParams.get("userName");

  // Load Inbox Messages initially and periodically
  const fetchInbox = useCallback(async () => {
    const data = await getInboxMessages();
    
    // Check if there is an active query for a new chat that doesn't exist yet
    if (queryUserId && queryUserName) {
      const existing = data.find(m => m.fromUserId === queryUserId);
      if (!existing) {
        const virtualMsg: InboxMessage = {
          id: "virtual-new-chat",
          from: queryUserName,
          fromUserId: queryUserId,
          fromUserRole: queryUserId.toLowerCase().includes("admin") ? "Admin" : "User",
          subject: "Direct Conversation",
          body: "Type a message below to start chatting instantly...",
          status: "ACCEPTED",
          createdAt: new Date().toISOString(),
          studentInfo: "Direct Chat",
          isTenantMe: true,
        };
        setMessages([virtualMsg, ...data]);
        setSelectedMessageId("virtual-new-chat");
        return;
      }
    }
    
    setMessages(data);
  }, [queryUserId, queryUserName]);

  useEffect(() => {
    fetchInbox();
    const interval = setInterval(fetchInbox, 8000); // Poll inbox every 8 seconds
    return () => clearInterval(interval);
  }, [fetchInbox]);

  // Set selected message from search param if available
  useEffect(() => {
    if (queryUserId && messages.length > 0) {
      const existing = messages.find(m => m.fromUserId === queryUserId);
      if (existing) {
        setSelectedMessageId(existing.id);
      }
    }
  }, [queryUserId, messages]);

  // Filter & Search Logic
  const filteredMessages = messages.filter((msg) => {
    const matchesFilter = filter === "ALL" ? true : (msg.status || "PENDING") === filter;
    const matchesSearch =
      (msg.from || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (msg.subject || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (msg.body || "").toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const selectedMessage = messages.find((m) => m.id === selectedMessageId) || filteredMessages[0];

  const selectedStatus = selectedMessage?.status;

  // Load Chat messages for selected conversation
  useEffect(() => {
    if (!selectedMessage?.id || selectedMessageId === "virtual-new-chat") {
      setChatMessages([]);
      return;
    }

    // Call markMessagesAsRead as a side-effect when opening/viewing the chat
    if (selectedMessage.id) {
      markMessagesAsRead(selectedMessage.id).catch(err => console.error("Error marking messages as read:", err));
    }

    if (selectedStatus !== "ACCEPTED") {
      setChatMessages([]);
      return;
    }

    const fetchChat = async () => {
      const msgs = await getChatMessages(selectedMessage.id);
      setChatMessages(msgs);
    };

    fetchChat();
    const interval = setInterval(fetchChat, 3000); // Poll chat messages every 3 seconds for near real-time
    return () => clearInterval(interval);
  }, [selectedMessage?.id, selectedStatus, selectedMessageId]);

  // Scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  const handleAction = async (msgId: string, action: "ACCEPT" | "REJECT" | "DELETE") => {
    if (msgId === "virtual-new-chat") {
      setSelectedMessageId(null);
      fetchInbox();
      return;
    }
    const res = await handleMessageAction(msgId, action);
    if (res.success) {
      if (action === "DELETE" && selectedMessageId === msgId) {
        setSelectedMessageId(null);
      }
      fetchInbox();
    } else {
      alert(res.error || "Failed to complete action");
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessageText.trim() || !selectedMessage) return;

    setSending(true);
    // Send message thread-bound by providing the conversation id as the 5th parameter
    const res = await sendMessage(
      selectedMessage.fromUserId,
      newMessageText.trim(),
      selectedMessage.subject || "Reply",
      undefined,
      selectedMessage.id !== "virtual-new-chat" ? selectedMessage.id : undefined
    );
    setSending(false);

    if (res.success) {
      setNewMessageText("");
      if (selectedMessageId === "virtual-new-chat") {
        // Force refresh now that we have real messages
        const updatedData = await getInboxMessages();
        const newlyCreated = updatedData.find(m => m.fromUserId === selectedMessage.fromUserId);
        if (newlyCreated) {
          setSelectedMessageId(newlyCreated.id);
        }
        setMessages(updatedData);
      } else {
        const msgs = await getChatMessages(selectedMessage.id);
        setChatMessages(msgs);
      }
    } else {
      alert(res.error || "Failed to send message");
    }
  };

  const handleContactSupport = async () => {
    setSupportLoading(true);
    try {
      const admin = await getAdminUser();
      if (!admin) {
        alert("Support team is currently offline. Please try again later.");
        return;
      }
      
      const messageText = window.prompt("Submit your message or support request to Homescape Admin:");
      if (!messageText || !messageText.trim()) return;

      const res = await sendMessage(admin.userId, messageText.trim(), "Support Inquiry");
      if (res.success) {
        alert("Support request sent successfully! An administrator will reply soon.");
        fetchInbox();
      } else {
        alert(res.error || "Failed to send support request.");
      }
    } catch (e) {
      console.error(e);
      alert("An error occurred while contacting support.");
    } finally {
      setSupportLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PENDING":
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-600 border border-amber-100 uppercase tracking-wide">
            Pending Approval
          </span>
        );
      case "ACCEPTED":
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-100 uppercase tracking-wide">
            Connected
          </span>
        );
      case "REJECTED":
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-50 text-red-600 border border-red-100 uppercase tracking-wide">
            Rejected
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-50 text-slate-500 border border-slate-100 uppercase tracking-wide">
            {status}
          </span>
        );
    }
  };

  const getRoleBadge = (role?: string) => {
    if (!role) return null;
    switch (role.toUpperCase()) {
      case "ADMIN":
        return (
          <span className="px-1.5 py-0.5 rounded text-[8px] font-extrabold bg-[#789274]/10 text-[#789274] border border-[#789274]/20 uppercase tracking-wider ml-1">
            Admin Support
          </span>
        );
      case "LANDLORD":
        return (
          <span className="px-1.5 py-0.5 rounded text-[8px] font-extrabold bg-blue-50 text-blue-600 border border-blue-100 uppercase tracking-wider ml-1">
            Landlord
          </span>
        );
      case "TENANT":
        return (
          <span className="px-1.5 py-0.5 rounded text-[8px] font-extrabold bg-indigo-50 text-indigo-600 border border-indigo-100 uppercase tracking-wider ml-1">
            Tenant
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="h-[80vh] flex flex-col md:flex-row gap-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
      {/* Sidebar / Message List */}
      <div className={`w-full md:w-1/3 flex flex-col gap-4 ${selectedMessageId && "hidden md:flex"}`}>
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Inbox className="text-[#789274]" size={20} />
            Inquiries Inbox
          </h2>
          <span className="px-2.5 py-0.5 rounded-full bg-[#f5f2ed] text-slate-600 text-[10px] font-bold border border-slate-200">
            {filteredMessages.length} Messages
          </span>
        </div>

        <div className="bg-white p-3 rounded-2xl border border-gray-100 shadow-xs space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-3.5 h-3.5" />
            <input
              placeholder="Search conversations..."
              className="w-full pl-9 pr-4 h-9 text-xs font-medium bg-[#fcfaf7] border border-gray-200 rounded-xl focus:outline-none focus:border-[#789274] transition-all placeholder:text-slate-400"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <div className="flex gap-1 p-1 bg-[#f5f2ed] rounded-xl flex-1">
              {["ALL", "PENDING", "ACCEPTED"].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`flex-1 py-1.5 text-[10px] font-bold rounded-lg transition-all ${
                    filter === f
                      ? "bg-white text-slate-800 shadow-xs"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  {f === "ALL" ? "All" : f.charAt(0) + f.slice(1).toLowerCase()}
                </button>
              ))}
            </div>
            
            {/* Contact Support button for tenants/landlords */}
            <button
              onClick={handleContactSupport}
              disabled={supportLoading}
              className="flex items-center justify-center gap-1.5 px-3 py-1.5 text-[10px] font-bold bg-[#789274] hover:bg-[#5a6d56] text-white rounded-xl transition-all shadow-xs disabled:opacity-50"
            >
              <LifeBuoy size={12} />
              <span>Support</span>
            </button>
          </div>
        </div>

        <div className="flex-1 bg-white border border-gray-100 shadow-xs rounded-2xl overflow-hidden overflow-y-auto min-h-[300px]">
          {filteredMessages.length > 0 ? (
            <div className="divide-y divide-gray-100">
              {filteredMessages.map((msg) => (
                <div
                  key={msg.id}
                  onClick={() => setSelectedMessageId(msg.id)}
                  className={`p-4 cursor-pointer transition-all hover:bg-[#fcfaf7] group border-l-4 ${
                    selectedMessage?.id === msg.id
                      ? "bg-[#fcfaf7] border-[#789274]"
                      : "border-transparent hover:border-gray-200"
                  }`}
                >
                  <div className="flex justify-between items-start mb-1">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-2 h-2 rounded-full ${
                          msg.status === "PENDING" ? "bg-amber-500" : "bg-transparent"
                        }`}
                      />
                      <div>
                        <span
                          className={`text-xs font-bold leading-none inline-flex items-center ${
                            selectedMessage?.id === msg.id ? "text-slate-900" : "text-slate-700"
                          }`}
                        >
                          {msg.from}
                          {getRoleBadge(msg.fromUserRole)}
                        </span>
                        {msg.studentInfo && (
                          <span className="text-[9px] text-[#789274] font-semibold block mt-0.5">
                            {msg.studentInfo}
                          </span>
                        )}
                      </div>
                    </div>
                    <span className="text-[10px] text-slate-400 font-medium whitespace-nowrap ml-2">
                      {msg.createdAt
                        ? new Date(msg.createdAt).toLocaleDateString(undefined, {
                            month: "short",
                            day: "numeric",
                          })
                        : "Today"}
                    </span>
                  </div>
                  <p
                    className={`text-[11px] font-semibold truncate mb-1 ${
                      msg.status === "PENDING" ? "text-slate-900" : "text-slate-600"
                    }`}
                  >
                    {msg.subject || "No Subject"}
                  </p>
                  <p className="text-[10px] text-slate-400 line-clamp-1">{msg.body}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 p-8 text-center min-h-[300px]">
              <Inbox size={32} className="mb-2 opacity-20 text-[#789274]" />
              <p className="text-xs font-medium">No messages found</p>
            </div>
          )}
        </div>
      </div>

      {/* Main Message View */}
      <div className={`flex-1 h-full flex flex-col ${!selectedMessageId && "hidden md:flex"}`}>
        {selectedMessage ? (
          <div className="h-full border border-gray-100 shadow-xs rounded-2xl overflow-hidden flex flex-col bg-white">
            {/* Header */}
            <div className="p-4 border-b border-gray-100 bg-[#fcfaf7] relative z-10">
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setSelectedMessageId(null)}
                    className="md:hidden p-1 hover:bg-gray-100 rounded-lg mr-1 text-slate-500"
                  >
                    <ArrowLeft size={18} />
                  </button>
                  <div className="w-9 h-9 rounded-full bg-white border border-gray-200 flex items-center justify-center text-[#789274] font-bold">
                    <User size={16} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-800 leading-tight">
                      {selectedMessage.subject || "No Subject"}
                    </h3>
                    <div className="flex flex-col mt-0.5">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-medium text-slate-500">
                          From: <span className="text-slate-900 font-bold">{selectedMessage.from}</span>
                          {getRoleBadge(selectedMessage.fromUserRole)}
                        </span>
                        <span className="text-[10px] text-slate-300">•</span>
                        <span className="text-[10px] text-slate-400 font-medium">
                          {selectedMessage.createdAt
                            ? new Date(selectedMessage.createdAt).toLocaleString()
                            : "Just now"}
                        </span>
                      </div>
                      {selectedMessage.studentInfo && (
                        <span className="text-[10px] text-[#789274] font-semibold mt-0.5">
                          Inquiry regarding: {selectedMessage.studentInfo}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div>{getStatusBadge(selectedMessage.status)}</div>
              </div>

              {/* Actions Toolbar */}
              <div className="flex items-center gap-3 mt-3 pt-2 border-t border-gray-100/50">
                {selectedMessage.isTenantMe ? (
                  // For the Tenant (inquirer)
                  selectedMessage.status === "PENDING" ? (
                    <span className="text-[10px] text-amber-600 font-bold flex items-center gap-1">
                      <Clock size={12} className="animate-pulse" /> Pending Landlord Approval.
                    </span>
                  ) : selectedMessage.status === "REJECTED" ? (
                    <span className="text-[10px] text-red-600 font-bold flex items-center gap-1">
                      <XCircle size={12} /> Inquiry Rejected.
                    </span>
                  ) : (
                    <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
                      <CheckCircle size={12} /> Inquiry Approved. You can now chat in real-time.
                    </span>
                  )
                ) : (
                  // For the Landlord (recipient)
                  selectedMessage.status === "PENDING" || selectedMessage.status === "REJECTED" ? (
                    <>
                      <Button
                        onClick={() => handleAction(selectedMessage.id, "ACCEPT")}
                        className="bg-[#789274] hover:bg-[#5a6d56] text-white text-[10px] h-7 px-3 font-bold rounded-xl shadow-xs"
                      >
                        {selectedMessage.status === "REJECTED"
                          ? "Re-Accept & Chat"
                          : "Accept Inquiry"}
                      </Button>

                      {selectedMessage.status !== "REJECTED" && (
                        <Button
                          onClick={() => handleAction(selectedMessage.id, "REJECT")}
                          className="bg-white border border-red-200 text-red-600 hover:bg-red-50 text-[10px] h-7 px-3 font-bold rounded-xl"
                        >
                          Reject
                        </Button>
                      )}

                      <Button
                        onClick={() => {
                          if (window.confirm("Are you sure you want to delete this inquiry?")) {
                            handleAction(selectedMessage.id, "DELETE");
                          }
                        }}
                        className="bg-white border border-gray-200 text-slate-500 hover:bg-gray-50 hover:text-red-600 text-[10px] h-7 px-2 font-bold rounded-xl ml-auto"
                        title="Delete Inquiry"
                      >
                        Delete
                      </Button>
                    </>
                  ) : (
                    <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
                      <CheckCircle size={12} /> Approved. You can now chat in real-time.
                    </span>
                  )
                )}
              </div>
            </div>

            {/* Conversation/Body Area */}
            <div className="flex-1 p-6 overflow-y-auto relative bg-[#fcfaf7]/30">
              {selectedMessage.status === "PENDING" && !selectedMessage.isTenantMe ? (
                <div className="flex flex-col items-center justify-center h-48 bg-[#fcfaf7] rounded-2xl border-2 border-dashed border-gray-200 p-6 text-center">
                  <Clock className="text-amber-500 mb-2 animate-pulse" size={24} />
                  <p className="text-xs font-bold text-slate-700">Message content hidden</p>
                  <p className="text-[10px] text-slate-400 mt-1 max-w-[240px]">
                    Accept this message inquiry to reveal the text and start chatting.
                  </p>
                </div>
              ) : selectedMessage.status === "REJECTED" && !selectedMessage.isTenantMe ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/95 backdrop-blur-xs z-10">
                  <XCircle size={32} className="text-red-500 mb-2" />
                  <p className="text-sm font-bold text-slate-800">Inquiry Rejected</p>
                  <p className="text-xs text-slate-400 mt-1">
                    You rejected this inquiry. You can Re-Accept it to start communicating.
                  </p>
                </div>
              ) : (
                /* Interactive Chat stream */
                <div className="flex flex-col gap-3">
                  {/* First original inquiry message */}
                  <div className="flex flex-col gap-1 max-w-[80%] self-start">
                    <div className="bg-white border border-gray-100 rounded-2xl rounded-tl-none p-3 shadow-xs">
                      <p className="text-xs font-semibold text-slate-500 mb-1 border-b border-gray-50 pb-1">
                        Original Message / Inquiry
                      </p>
                      <p className="text-xs text-slate-700 whitespace-pre-wrap">{selectedMessage.body}</p>
                    </div>
                    <span className="text-[8px] text-slate-400 ml-1">
                      {new Date(selectedMessage.createdAt).toLocaleString(undefined, {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>

                  {/* Rest of the messages */}
                  {chatMessages.map((chatMsg) => {
                    const isMe = chatMsg.fromUserId === currentUserId;
                    return (
                      <div
                        key={chatMsg.id}
                        className={`flex flex-col gap-1 max-w-[80%] ${
                          isMe ? "self-end items-end" : "self-start items-start"
                        }`}
                      >
                        <div
                          className={`rounded-2xl p-3 shadow-xs text-xs whitespace-pre-wrap ${
                            isMe
                              ? "bg-[#789274] text-white rounded-tr-none"
                              : "bg-white border border-gray-100 text-slate-700 rounded-tl-none"
                          }`}
                        >
                          {chatMsg.body}
                        </div>
                        <span className="text-[8px] text-slate-400 px-1">
                          {new Date(chatMsg.createdAt).toLocaleString(undefined, {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                    );
                  })}
                  <div ref={chatEndRef} />
                </div>
              )}
            </div>

            {/* Chat Input box at the bottom */}
            {selectedMessage.status === "ACCEPTED" && (
              <form
                onSubmit={handleSend}
                className="p-3 border-t border-gray-100 bg-white flex gap-2 items-center"
              >
                <input
                  type="text"
                  placeholder="Type a reply..."
                  className="flex-1 bg-[#fcfaf7] border border-gray-200 rounded-xl px-4 py-2 text-xs focus:outline-none focus:border-[#789274] transition-all font-medium"
                  value={newMessageText}
                  onChange={(e) => setNewMessageText(e.target.value)}
                  disabled={sending}
                />
                <button
                  type="submit"
                  disabled={sending || !newMessageText.trim()}
                  className="w-8 h-8 rounded-xl bg-[#789274] hover:bg-[#5a6d56] text-white flex items-center justify-center shadow-xs transition-all disabled:opacity-50"
                >
                  <Send size={14} className="ml-[2px] mt-[1px]" />
                </button>
              </form>
            )}
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center bg-[#fcfaf7]/50 rounded-2xl border-2 border-dashed border-gray-200 text-slate-400 p-8">
            <Mail className="w-12 h-12 mb-3 opacity-20 text-[#789274]" />
            <p className="font-semibold text-sm">Select an inquiry from the inbox</p>
            <p className="text-xs mt-1">Manage all landlord, tenant, and support communication here.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function MessageInbox({ currentUserId }: MessageInboxProps) {
  return (
    <Suspense fallback={
      <div className="h-[80vh] flex items-center justify-center text-slate-400 font-semibold text-sm">
        Loading inbox...
      </div>
    }>
      <MessageInboxContent currentUserId={currentUserId} />
    </Suspense>
  );
}
