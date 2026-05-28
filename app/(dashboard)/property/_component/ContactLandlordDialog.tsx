"use client";

import { Button } from "@/components/ui/button";
import { DialogHeader } from "@/components/ui/dialog";
import {
    Dialog,
    DialogContent,
    DialogTitle,
    DialogOverlay,
    DialogPortal,
} from "@radix-ui/react-dialog";
import { useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { sendMessage } from "@/actions/messages";
import { MessageSquare } from "lucide-react";

interface ContactLandlordDialogProps {
    landlordId: string;
    landlordName: string;
    propertyId: string;
    propertyTitle: string;
}

export function ContactLandlordDialog({
    landlordId,
    landlordName,
    propertyId,
    propertyTitle,
}: ContactLandlordDialogProps) {
    const { isSignedIn } = useAuth();
    const router = useRouter();
    const [isOpen, setIsOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    // Form State
    const [subject, setSubject] = useState(`Inquiry regarding ${propertyTitle}`);
    const [body, setBody] = useState("");

    const handleOpenDialog = () => {
        if (!isSignedIn) {
            toast.error("Please login to message the owner");
            router.push("/sign-in");
            return;
        }
        setIsOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!body.trim()) {
            toast.error("Please write a message");
            return;
        }

        setIsLoading(true);
        try {
            const res = await sendMessage(landlordId, body.trim(), subject.trim(), propertyId);
            if (res.success) {
                toast.success("Your message has been sent successfully!");
                setIsOpen(false);
                setBody("");
                // Redirect to messages page so they can view it
                router.push("/messages");
            } else {
                toast.error(res.error || "Failed to send message");
            }
        } catch (error) {
            console.error(error);
            toast.error("An error occurred while sending the message");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            <Button
                onClick={handleOpenDialog}
                variant="outline"
                className="w-full border-2 border-slate-200 text-slate-700 hover:bg-slate-50 py-4 rounded-xl text-lg font-semibold transition-all duration-300 shadow-sm flex items-center justify-center gap-2"
            >
                <MessageSquare className="h-5 w-5 text-[#789274]" />
                Message Owner
            </Button>
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogPortal>
                    <DialogOverlay className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-all z-50" />
                    <DialogContent className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white rounded-2xl shadow-2xl max-w-md w-[90vw] p-8 transition-all z-50 border border-gray-100">
                        <DialogHeader>
                            <DialogTitle className="text-xl font-bold text-gray-800 mb-2 flex items-center gap-2">
                                <MessageSquare className="text-[#789274]" size={20} />
                                Message {landlordName}
                            </DialogTitle>
                            <p className="text-xs text-gray-400 mb-4 font-semibold">
                                Send a message request regarding {propertyTitle}.
                            </p>
                        </DialogHeader>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">Subject</label>
                                <input
                                    type="text"
                                    value={subject}
                                    onChange={(e) => setSubject(e.target.value)}
                                    className="w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:border-[#789274] transition-colors bg-gray-50 focus:bg-white text-xs font-semibold text-gray-700"
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">Message</label>
                                <textarea
                                    value={body}
                                    onChange={(e) => setBody(e.target.value)}
                                    placeholder="Ask about availability, features, or scheduling a visit..."
                                    rows={4}
                                    className="w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:border-[#789274] transition-colors bg-gray-50 focus:bg-white text-xs font-semibold text-gray-700 resize-none leading-relaxed"
                                    required
                                />
                            </div>

                            <div className="flex flex-col gap-2 pt-4">
                                <Button
                                    type="submit"
                                    disabled={isLoading}
                                    className="w-full bg-[#789274] hover:bg-[#5a6d56] text-white py-5 text-sm font-bold disabled:opacity-50 transition-all shadow-sm rounded-xl"
                                >
                                    {isLoading ? "Sending Inquiry..." : "Send Message Request"}
                                </Button>
                                <Button
                                    type="button"
                                    onClick={() => setIsOpen(false)}
                                    variant="outline"
                                    className="w-full py-5 text-sm font-bold border-2 rounded-xl"
                                >
                                    Cancel
                                </Button>
                            </div>
                        </form>
                    </DialogContent>
                </DialogPortal>
            </Dialog>
        </>
    );
}
