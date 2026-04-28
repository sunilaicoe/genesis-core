"use client";

import React, { useState, useRef, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import { MessageSquare, Send, X, MoreHorizontal, Check, Trash2, Edit2, Reply } from "lucide-react";
import { cn } from "@/lib/utils";

interface CommentSidebarProps {
  artifactId: Id<"artifacts">;
  currentUser: { userId: string; name: string } | null;
  onLoginRequest: () => void;
  isOpen: boolean;
  onClose: () => void;
}

export default function CommentSidebar({ 
  artifactId, 
  currentUser, 
  onLoginRequest, 
  isOpen, 
  onClose 
}: CommentSidebarProps) {
  const comments = useQuery(api.comments.listComments, { artifactId });
  const addComment = useMutation(api.comments.addComment);
  const updateComment = useMutation(api.comments.updateComment);
  const deleteComment = useMutation(api.comments.deleteComment);

  const [newComment, setNewComment] = useState("");
  const [replyTo, setReplyTo] = useState<Id<"comments"> | null>(null);
  const [editingId, setEditingId] = useState<Id<"comments"> | null>(null);
  const [editText, setEditText] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      onLoginRequest();
      return;
    }
    if (!newComment.trim()) return;

    try {
      await addComment({
        artifactId,
        userId: currentUser.userId as Id<"users">,
        content: newComment,
        parentId: replyTo || undefined,
      });
      setNewComment("");
      setReplyTo(null);
    } catch (error) {
      console.error("Failed to add comment:", error);
    }
  };

  const handleUpdate = async (commentId: Id<"comments">) => {
    if (!editText.trim()) return;
    try {
      await updateComment({ commentId, content: editText });
      setEditingId(null);
    } catch (error) {
      console.error("Failed to update comment:", error);
    }
  };

  const handleDelete = async (commentId: Id<"comments">) => {
    if (confirm("Are you sure you want to delete this comment?")) {
      await deleteComment({ commentId });
    }
  };

  // Group comments into threads (top-level + replies)
  const threads = React.useMemo(() => {
    if (!comments) return [];
    // eslint-disable-next-line
    const topLevel = comments.filter((c: any) => !c.parentId);
    // eslint-disable-next-line
    return topLevel.map((parent: any) => ({
      ...parent,
      // eslint-disable-next-line
      replies: comments.filter((c: any) => c.parentId === parent._id)
    }));
  }, [comments]);

  if (!isOpen) return null;

  return (
    <div className="fixed right-0 top-0 bottom-0 w-80 bg-white border-l border-gray-200 shadow-xl z-40 flex flex-col animate-in slide-in-from-right duration-300">
      {/* Header */}
      <div className="h-16 px-6 border-b border-gray-200 flex items-center justify-between bg-gray-50/50">
        <div className="flex items-center gap-2 font-semibold text-sm uppercase tracking-wider text-gray-700">
          <MessageSquare className="w-4 h-4" />
          Comments ({comments?.length || 0})
        </div>
        <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Comment List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {threads.length === 0 ? (
          <div className="text-center py-10 text-gray-400 text-sm">
            No comments yet.<br/>Be the first to start a discussion!
          </div>
        ) : (
          threads.map((thread: any) => (
            <div key={thread._id} className="space-y-3">
              {/* Parent Comment */}
              <CommentItem 
                comment={thread} 
                currentUser={currentUser}
                onReply={() => setReplyTo(thread._id)}
                onEdit={() => { setEditingId(thread._id); setEditText(thread.content); }}
                onDelete={() => handleDelete(thread._id)}
                isEditing={editingId === thread._id}
                editText={editText}
                setEditText={setEditText}
                onSaveEdit={() => handleUpdate(thread._id)}
                onCancelEdit={() => setEditingId(null)}
              />

              {/* Replies */}
              {thread.replies.length > 0 && (
                <div className="pl-6 space-y-3 border-l-2 border-gray-100 ml-2">
                  {/* eslint-disable-next-line */}
                  {thread.replies.map((reply: any) => (
                    <CommentItem 
                      key={reply._id}
                      comment={reply}
                      currentUser={currentUser}
                      onReply={() => setReplyTo(thread._id)} // Reply to thread parent
                      onEdit={() => { setEditingId(reply._id); setEditText(reply.content); }}
                      onDelete={() => handleDelete(reply._id)}
                      isEditing={editingId === reply._id}
                      editText={editText}
                      setEditText={setEditText}
                      onSaveEdit={() => handleUpdate(reply._id)}
                      onCancelEdit={() => setEditingId(null)}
                    />
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 border-t border-gray-200 bg-white">
        {replyTo && (
          <div className="flex items-center justify-between text-xs text-blue-500 mb-2 px-2">
            <span>Replying to thread...</span>
            <button onClick={() => setReplyTo(null)}><X className="w-3 h-3" /></button>
          </div>
        )}
        
        {currentUser ? (
          <form onSubmit={handleSubmit} className="relative">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Write a comment..."
              className="w-full min-h-[80px] p-3 pr-10 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-black resize-none"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
            />
            <button 
              type="submit"
              disabled={!newComment.trim()}
              className="absolute right-2 bottom-2 p-2 bg-black text-white rounded-lg hover:opacity-80 disabled:opacity-30 transition-all"
            >
              <Send className="w-3 h-3" />
            </button>
          </form>
        ) : (
          <button 
            onClick={onLoginRequest}
            className="w-full py-3 bg-gray-100 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-200 transition-colors"
          >
            Log in to comment
          </button>
        )}
      </div>
    </div>
  );
}

function CommentItem({ 
  comment, currentUser, onReply, onEdit, onDelete, 
  isEditing, editText, setEditText, onSaveEdit, onCancelEdit 
}: any) {
  const isAuthor = currentUser?.userId === comment.userId;
  const date = new Date(comment.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

  return (
    <div className="group relative bg-gray-50/50 p-3 rounded-xl hover:bg-gray-100 transition-colors">
      <div className="flex items-start justify-between mb-1.5">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-[10px] text-white font-bold uppercase">
            {comment.author.name[0]}
          </div>
          <span className="text-xs font-semibold text-gray-900">{comment.author.name}</span>
          <span className="text-[10px] text-gray-400">{date}</span>
        </div>
        
        {isAuthor && !isEditing && (
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button onClick={onEdit} className="p-1 hover:bg-gray-200 rounded"><Edit2 className="w-3 h-3 text-gray-500" /></button>
            <button onClick={onDelete} className="p-1 hover:bg-red-100 rounded"><Trash2 className="w-3 h-3 text-red-500" /></button>
          </div>
        )}
      </div>

      {isEditing ? (
        <div className="mt-2">
          <textarea 
            value={editText} 
            onChange={(e) => setEditText(e.target.value)}
            className="w-full p-2 text-xs bg-white border border-gray-200 rounded-md focus:outline-none"
            autoFocus
          />
          <div className="flex justify-end gap-2 mt-2">
            <button onClick={onCancelEdit} className="text-xs text-gray-500 hover:text-black">Cancel</button>
            <button onClick={onSaveEdit} className="text-xs bg-black text-white px-2 py-1 rounded">Save</button>
          </div>
        </div>
      ) : (
        <>
          <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{comment.content}</p>
          {comment.highlight && (
            <div className="mt-2 p-2 bg-yellow-50 border-l-2 border-yellow-400 text-xs text-gray-600 italic">
              &quot;{comment.highlight.text}&quot;
            </div>
          )}
          <button 
            onClick={onReply}
            className="mt-2 flex items-center gap-1 text-[10px] font-medium text-gray-400 hover:text-black transition-colors"
          >
            <Reply className="w-3 h-3" /> Reply
          </button>
        </>
      )}
    </div>
  );
}
