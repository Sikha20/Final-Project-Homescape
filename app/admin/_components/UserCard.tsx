"use client";
import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Email } from '@/lib/types';

interface UserCardProps {
    user: {
        userId: string;
        name: string | null;
        profileUrl: string | null;
        emails: Email[];
        _count: {
            properties: number;
            rental: number;
        };
        createdAt: Date;
    }
}

function UserCard({ user }: UserCardProps) {
    const primaryEmail = user.emails[0]?.email || "No email provided";

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col gap-4 hover:shadow-md transition-shadow">
            <div className="flex items-start gap-4">
                <div className="relative w-16 h-16 rounded-full overflow-hidden flex-shrink-0 border-2 border-gray-50">
                    <Image
                        src={user.profileUrl || '/default-profile.jpg'}
                        alt={user.name || 'User'}
                        fill
                        className="object-cover"
                    />
                </div>
                <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold text-gray-900 truncate">
                        {user.name || 'Anonymous User'}
                    </h3>
                    <p className="text-sm text-gray-500 truncate">{primaryEmail}</p>
                    <p className="text-xs text-gray-400 mt-1" suppressHydrationWarning>
                        Joined {new Date(user.createdAt).toLocaleDateString("en-GB")}
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-2">
                <div className="bg-gray-50 rounded-xl p-3 text-center">
                    <span className="block text-xl font-bold text-[#789274]">{user._count.properties}</span>
                    <span className="text-[10px] uppercase tracking-wider text-gray-500 font-medium">Listings</span>
                </div>
                <div className="bg-gray-50 rounded-xl p-3 text-center">
                    <span className="block text-xl font-bold text-[#789274]">{user._count.rental}</span>
                    <span className="text-[10px] uppercase tracking-wider text-gray-500 font-medium">Rentals</span>
                </div>
            </div>

            <div className="pt-2 flex gap-2">
                 <button className="flex-1 py-2 px-3 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition-colors">
                    View Activity
                </button>
                <Link
                    href={`/admin/messages?userId=${user.userId}&userName=${encodeURIComponent(user.name || "User")}`}
                    className="flex-1 text-center py-2 px-3 rounded-xl bg-[#789274] hover:bg-[#5a6d56] text-xs font-bold text-white transition-colors"
                >
                    Message
                </Link>
            </div>
        </div>
    )
}

export default UserCard
