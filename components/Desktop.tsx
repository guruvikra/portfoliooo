'use client';

import { useEffect } from 'react';
import type { Profile } from '@/data/profile';
import type { GitHubData } from '@/lib/github';
import { boot } from '@/lib/desktop';

let started = false; // the engine owns the page; start it once (React runs effects twice in development)

/** Starts the desktop engine in the browser. It renders nothing itself: the markup comes from lib/shell.ts. */
export default function Desktop({ profile, github }: { profile: Profile; github: GitHubData }) {
  useEffect(() => {
    if (started) return;
    started = true;
    boot(profile, github);
  }, [profile, github]);
  return null;
}
