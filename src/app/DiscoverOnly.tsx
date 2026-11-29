"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useTransform } from "motion/react";
import { Heart, House, Sparkles, UserRound, X, Plus } from "lucide-react";
import type { Profile } from "@/lib/data";

type Tab = "home" | "discover" | "matches";

export default function DiscoverOnly() {
  const [tab, setTab] = useState<Tab>("discover");
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [matches, setMatches] = useState<Profile[]>([]);
  const [matchedProfile, setMatchedProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [exit, setExit] = useState<"left" | "right" | null>(null);

  async function loadFeed() {
    try {
      const response = await fetch("/api/feed", { cache: "no-store" });
      if (!response.ok) throw new Error("Could not load profiles");
      setProfiles(await response.json());
    } catch {
      setProfiles([]);
    } finally {
      setLoading(false);
    }
  }

  async function loadMatches() {
    try {
      const response = await fetch("/api/matches", { cache: "no-store" });
      if (!response.ok) throw new Error("Could not load matches");
      setMatches(await response.json());
    } catch {
      setMatches([]);
    }
  }

  useEffect(() => {
    loadFeed();
    loadMatches();
  }, []);

  async function swipe(direction: "like" | "pass") {
    const profile = profiles[0];
    if (!profile || exit) return;

    setExit(direction === "like" ? "right" : "left");
    let result: { matched?: boolean } = {};
    try {
      const response = await fetch("/api/swipe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profileId: profile.id, direction }),
      });
      if (!response.ok) throw new Error("Could not save swipe");
      result = await response.json();
    } catch {
      result = {};
    }

    window.setTimeout(() => {
      setProfiles((current) => current.slice(1));
      setExit(null);
      if (result.matched) {
        setMatchedProfile(profile);
        loadMatches();
      }
    }, 300);
  }

  const profile = profiles[0];

  return (
    <main className="app-shell coy-app">
      <header className="coy-header">
        <button className="coy-logo" onClick={() => setTab("home")}>coy<span /></button>
      </header>

      {tab === "home" && (
        <section className="screen coy-static-home" aria-label="Home">
          <div className="crush-list-placeholder">
            <button className="crush-row add-row" onClick={() => setTab("discover")}>
              <span className="pink-plus"><Heart size={20} fill="currentColor" /></span>
              <span className="crush-copy"><strong>Add a crush</strong><small>Discover someone new to add</small></span>
              <i />
            </button>
            {[0, 1].map((slot) => (
              <div className="crush-row" key={slot}>
                <span className="empty-avatar"><Plus /></span>
                <span className="crush-copy"><strong>Free slot</strong><small>Available</small></span>
              </div>
            ))}
          </div>
        </section>
      )}

      {tab === "discover" && (
        <section className="discover-screen coy-discover-screen">
          {loading ? (
            <div className="loading-card" />
          ) : profile ? (
            <SwipeCard key={profile.id} profile={profile} exit={exit} onSwipe={swipe} />
          ) : (
            <div className="coy-empty">
              <div className="empty-icon"><Sparkles size={24} /></div>
              <h2>You&apos;re all caught up</h2>
              <p>Come back later for more people.</p>
            </div>
          )}

          {profile && !loading && (
            <div className="action-row">
              <button className="action-button pass" onClick={() => swipe("pass")} aria-label="Pass"><X size={26} /></button>
              <button className="action-button like" onClick={() => swipe("like")} aria-label="Like"><Heart size={28} fill="currentColor" /></button>
            </div>
          )}
        </section>
      )}

      {tab === "matches" && (
        <section className="screen matches-screen-coy">
          <div className="page-heading"><h1>Matches</h1><span className="count-pill">{matches.length}</span></div>
          {matches.length === 0 ? (
            <div className="coy-empty"><div className="empty-icon"><Heart size={24} /></div><h2>No matches yet</h2><p>Mutual likes will appear here.</p></div>
          ) : (
            <div className="matches-grid">
              {matches.map((match) => (
                <article className="match-card" key={match.id}>
                  <img src={match.photo} alt={match.name} />
                  <div><strong>{match.name}, {match.age}</strong><span>{match.city}</span></div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      <nav className="bottom-nav" aria-label="Primary navigation">
        <button className={tab === "home" ? "active" : ""} onClick={() => setTab("home")}><House size={21} /><span>Home</span></button>
        <button className={tab === "discover" ? "active" : ""} onClick={() => setTab("discover")}><Sparkles size={21} /><span>Discover</span></button>
        <button className={tab === "matches" ? "active" : ""} onClick={() => { setTab("matches"); loadMatches(); }}><UserRound size={21} /><span>Matches</span></button>
      </nav>

      {matchedProfile && (
        <div className="match-overlay" role="dialog" aria-modal="true">
          <motion.div className="match-modal" initial={{ scale: 0.88, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
            <div className="match-hearts"><Heart fill="currentColor" /><Sparkles /></div>
            <p>NEW CONNECTION</p>
            <h2>It&apos;s a match!</h2>
            <div className="match-person"><img src={matchedProfile.photo} alt={matchedProfile.name} /><strong>{matchedProfile.name}</strong></div>
            <button onClick={() => setMatchedProfile(null)}>Keep discovering</button>
          </motion.div>
        </div>
      )}
    </main>
  );
}

function SwipeCard({ profile, exit, onSwipe }: { profile: Profile; exit: "left" | "right" | null; onSwipe: (direction: "like" | "pass") => void }) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-220, 220], [-12, 12]);
  const likeOpacity = useTransform(x, [20, 100], [0, 1]);
  const passOpacity = useTransform(x, [-100, -20], [1, 0]);

  return (
    <motion.article
      className="profile-card"
      style={{ x, rotate }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.85}
      animate={exit === "left" ? { x: -500, rotate: -18, opacity: 0 } : exit === "right" ? { x: 500, rotate: 18, opacity: 0 } : { x: 0, rotate: 0, opacity: 1 }}
      transition={{ duration: 0.3 }}
      onDragEnd={(_, info) => {
        if (info.offset.x > 90) onSwipe("like");
        else if (info.offset.x < -90) onSwipe("pass");
      }}
    >
      <motion.div className="swipe-label like-label" style={{ opacity: likeOpacity }}>LIKE</motion.div>
      <motion.div className="swipe-label pass-label" style={{ opacity: passOpacity }}>PASS</motion.div>
      <img className="profile-photo" src={profile.photo} alt={profile.name} draggable={false} />
      <div className="profile-shade" />
      <div className="profile-info">
        <h2>{profile.name}, {profile.age}</h2>
        <p className="location">{profile.city}</p>
        <p className="bio">{profile.bio}</p>
        <div className="interest-row">{profile.interests.map((interest) => <span key={interest}>{interest}</span>)}</div>
      </div>
    </motion.article>
  );
}
