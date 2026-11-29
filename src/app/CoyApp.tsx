"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useTransform } from "motion/react";
import { Heart, House, RotateCcw, Sparkles, X } from "lucide-react";
import type { Profile } from "@/lib/data";

export default function CoyApp() {
  const [tab, setTab] = useState<"home" | "discover" | "matches">("discover");
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [matches, setMatches] = useState<Profile[]>([]);
  const [matchedProfile, setMatchedProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [exit, setExit] = useState<"left" | "right" | null>(null);

  async function loadFeed() {
    const response = await fetch("/api/feed", { cache: "no-store" });
    setProfiles(await response.json());
    setLoading(false);
  }

  async function loadMatches() {
    const response = await fetch("/api/matches", { cache: "no-store" });
    setMatches(await response.json());
  }

  useEffect(() => { loadFeed(); loadMatches(); }, []);

  async function swipe(direction: "like" | "pass") {
    const profile = profiles[0];
    if (!profile || exit) return;
    setExit(direction === "like" ? "right" : "left");

    const response = await fetch("/api/swipe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ profileId: profile.id, direction }),
    });
    const result = await response.json();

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
    <main className="app-shell">
      <header className="brand-header">
        <button className="brand-mark" aria-label="Coy home">C</button>
        <span className="brand-name">coy</span>
        {tab === "matches" && <span className="header-count">{matches.length}</span>}
      </header>

      {tab === "home" && (
        <section className="empty-screen"><div className="empty-orb"><House size={28}/></div><h1>Home</h1><p>Nothing here yet.</p></section>
      )}

      {tab === "discover" && (
        <section className="discover-screen">
          <div className="screen-heading"><div><p>DISCOVER</p><h1>Find your people</h1></div><span className="available-dot" /></div>

          {loading ? <div className="loading-card" /> : profile ? (
            <SwipeCard key={profile.id} profile={profile} exit={exit} onSwipe={swipe} />
          ) : (
            <div className="empty-screen compact"><div className="empty-orb"><Sparkles size={28}/></div><h1>You&apos;re all caught up</h1><p>Come back later for more people.</p></div>
          )}

          {profile && !loading && (
            <div className="action-row">
              <button className="action-button pass" onClick={() => swipe("pass")} aria-label="Pass"><X size={26} strokeWidth={2.4}/></button>
              <button className="action-button like" onClick={() => swipe("like")} aria-label="Like"><Heart size={28} fill="currentColor"/></button>
            </div>
          )}
        </section>
      )}

      {tab === "matches" && (
        <section className="matches-screen">
          <div className="screen-heading"><div><p>MATCHES</p><h1>Your connections</h1></div></div>
          {matches.length === 0 ? (
            <div className="empty-screen compact"><div className="empty-orb"><Heart size={28}/></div><h1>No matches yet</h1><p>Mutual likes will appear here.</p></div>
          ) : (
            <div className="matches-grid">
              {matches.map((match) => (
                <article className="match-card" key={match.id}><img src={match.photo} alt={match.name}/><div><strong>{match.name}, {match.age}</strong><span>{match.city}</span></div></article>
              ))}
            </div>
          )}
        </section>
      )}

      <nav className="tab-bar" aria-label="Primary navigation">
        <button className={tab === "home" ? "active" : ""} onClick={() => setTab("home")}><House size={21}/><span>Home</span></button>
        <button className={tab === "discover" ? "active" : ""} onClick={() => setTab("discover")}><Sparkles size={21}/><span>Discover</span></button>
        <button className={tab === "matches" ? "active" : ""} onClick={() => {setTab("matches"); loadMatches();}}><Heart size={21}/><span>Matches</span></button>
      </nav>

      {matchedProfile && (
        <div className="match-overlay" role="dialog" aria-modal="true">
          <motion.div className="match-modal" initial={{ scale: .88, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
            <div className="match-hearts"><Heart fill="currentColor"/><Sparkles/></div>
            <p>NEW CONNECTION</p><h2>It&apos;s a match!</h2>
            <div className="match-person"><img src={matchedProfile.photo} alt={matchedProfile.name}/><strong>{matchedProfile.name}</strong></div>
            <button onClick={() => setMatchedProfile(null)}>Keep discovering</button>
          </motion.div>
        </div>
      )}
    </main>
  );
}

function SwipeCard({ profile, exit, onSwipe }: { profile: Profile; exit: "left" | "right" | null; onSwipe: (d: "like" | "pass") => void }) {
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
      dragElastic={.85}
      animate={exit === "left" ? { x: -500, rotate: -18, opacity: 0 } : exit === "right" ? { x: 500, rotate: 18, opacity: 0 } : { x: 0, rotate: 0, opacity: 1 }}
      transition={{ duration: .3 }}
      onDragEnd={(_, info) => {
        if (info.offset.x > 90) onSwipe("like");
        else if (info.offset.x < -90) onSwipe("pass");
      }}
    >
      <motion.div className="swipe-label like-label" style={{ opacity: likeOpacity }}>LIKE</motion.div>
      <motion.div className="swipe-label pass-label" style={{ opacity: passOpacity }}>PASS</motion.div>
      <img className="profile-photo" src={profile.photo} alt={profile.name} draggable={false}/>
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
