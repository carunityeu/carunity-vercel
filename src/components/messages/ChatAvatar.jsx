import React from 'react';
import { cn } from '@/lib/utils';
import { initials } from '@/components/messages/chatUtils';

/** Car photo (the chat is about a car) with the person's avatar / initials in the corner. */
export default function ChatAvatar({ car, name, avatar, size = 'md' }) {
  const box = size === 'sm' ? 'h-10 w-10' : 'h-12 w-12';
  const photo = car?.images?.[0];
  const badge = (
    <span className={cn('flex items-center justify-center overflow-hidden rounded-full bg-brand/15 font-semibold text-brand-text',
      photo ? 'absolute -bottom-1 -right-1 h-5 w-5 text-[9px] ring-2 ring-surface' : cn(box, size === 'sm' ? 'text-sm' : 'text-base'))}>
      {avatar ? <img src={avatar} alt="" className="h-full w-full object-cover" /> : initials(name)}
    </span>
  );
  if (!photo) return <span className="relative flex-shrink-0">{badge}</span>;
  return (
    <span className={cn('relative flex-shrink-0', box)}>
      <img src={photo} alt="" className="h-full w-full rounded-xl object-cover" />
      {badge}
    </span>
  );
}
