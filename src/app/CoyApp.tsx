"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useTransform } from "motion/react";
import { Bell, ChevronRight, Gift, Heart, House, MessageCircle, Play, Plus, Sparkles, UserRound, X } from "lucide-react";
import type { Profile } from "@/lib/data";

type Tab = "home" | "chats" | "profile" | "discover";

function CoyLogo({ onClick }: { onClick?: () => void }) {
  return <button className="coy-logo" onClick={onClick} aria-label="Coy home">coy<span /></button>;
}

export default function CoyApp() {
  const [tab, setTab] = useState<Tab>("home");
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [matches, setMatches] = useState<Profile[]>([]);
  const [matchedProfile, setMatchedProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [exit, setExit] = useState<"left" | "right" | null>(null);
  const [alerts, setAlerts] = useState(true);
  const [crushes, setCrushes] = useState<string[]>([]);
  const [addCrushOpen, setAddCrushOpen] = useState(false);
  const [chatFilter, setChatFilter] = useState("All");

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
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ profileId: profile.id, direction }),
    });
    const result = await response.json();
    window.setTimeout(() => {
      setProfiles((current) => current.slice(1));
      setExit(null);
      if (result.matched) { setMatchedProfile(profile); loadMatches(); }
    }, 300);
  }

  const profile = profiles[0];

  return (
    <main className="app-shell">
      {tab !== "discover" && (
        <header className="coy-header">
          <CoyLogo onClick={() => setTab("home")} />
          <button className="notification-button" onClick={() => setTab("discover")} aria-label="Open Discover">
            <Bell size={19} strokeWidth={2.2} />
          </button>
        </header>
      )}

      {tab === "home" && (
        <section className="screen home-screen">
          <div className="page-heading">
            <h1>Your crushes</h1>
            <span className="count-pill">{crushes.length}/3</span>
          </div>

          <button className="crush-row add-row" onClick={() => setAddCrushOpen(true)}>
            <span className="pink-plus"><Plus size={20}/></span>
            <span className="crush-copy"><strong>Add a crush</strong><small>By phone number or email</small></span>
            <i />
          </button>

          {[0, 1].map((slot) => crushes[slot] ? (
            <div className="crush-row" key={slot}>
              <span className="crush-avatar">{crushes[slot][0].toUpperCase()}</span>
              <span className="crush-copy"><strong>{crushes[slot]}</strong><small>Crush added</small></span>
              <Heart size={16} fill="#ef6688" color="#ef6688" />
            </div>
          ) : (
            <div className="crush-row" key={slot}><span className="empty-avatar"><Plus size={18}/></span><span className="crush-copy"><strong>Free slot</strong></span></div>
          ))}

          <button className="crush-row get-row"><span className="pink-square"><Plus size={17}/></span><span className="crush-copy"><strong>Get more slots</strong><small>Add more people to your list</small></span></button>

          <button className="feature-card how-card" onClick={() => setTab("discover")}>
            <div className="mini-cards"><span /><span /><span><Heart size={15} fill="#ff6a8f" /></span></div>
            <div><strong>How Coy works</strong><small>Follow one crush from add to match, in<br/>6 quick taps.</small></div>
            <span className="play-button"><Play size={16} fill="currentColor"/></span>
          </button>

          <button className="feature-card reward-card">
            <span className="gift-box"><Gift size={20}/></span>
            <div><strong>Get a slot free</strong><small><b>○ ○ ○ ○</b> 0 of 3 joined</small></div>
            <ChevronRight size={19}/>
          </button>
        </section>
      )}

      {tab === "profile" && <ProfileScreen alerts={alerts} setAlerts={setAlerts} />}

      {tab === "chats" && (
        <section className="screen chats-screen">
          <h1 className="large-title">Chats</h1>
          <div className="chat-tabs">{["All","Matches","Admirers","Crushes"].map((item) => <button key={item} className={chatFilter === item ? "active" : ""} onClick={() => setChatFilter(item)}>{item}</button>)}</div>
          <div className="chat-empty"><h3>No chats yet</h3><p>{chatFilter === "All" ? "When someone adds you, or it's a match, you can talk here." : `No ${chatFilter.toLowerCase()} conversations yet.`}</p><button onClick={() => setTab("home")}>Go to Home</button></div>
        </section>
      )}

      {tab === "discover" && (
        <section className="discover-screen">
          <header className="discover-header"><CoyLogo onClick={() => setTab("home")}/><button onClick={() => setTab("home")}>Close</button></header>
          <div className="discover-title"><p>DISCOVER</p><h1>Find your people</h1></div>
          {loading ? <div className="loading-card"/> : profile ? (
            <SwipeCard key={profile.id} profile={profile} exit={exit} onSwipe={swipe}/>
          ) : <div className="chat-empty"><h3>You're all caught up</h3><p>Come back later for more people.</p><button onClick={() => setTab("home")}>Back to Home</button></div>}
          {profile && !loading && <div className="action-row"><button className="action-button pass" onClick={() => swipe("pass")}><X size={26}/></button><button className="action-button like" onClick={() => swipe("like")}><Heart size={28} fill="currentColor"/></button></div>}
        </section>
      )}

      {tab !== "discover" && (
        <nav className="bottom-nav">
          <button className={tab === "home" ? "active" : ""} onClick={() => setTab("home")}><House size={21}/><span>Home</span></button>
          <button className={tab === "chats" ? "active" : ""} onClick={() => setTab("chats")}><MessageCircle size={22}/><span>Chats</span></button>
          <button className={tab === "profile" ? "active" : ""} onClick={() => setTab("profile")}><UserRound size={22}/><span>Profile</span></button>
        </nav>
      )}

      {addCrushOpen && <AddCrushModal close={() => setAddCrushOpen(false)} submit={(value) => { setCrushes((c) => c.length < 3 ? [...c, value] : c); setAddCrushOpen(false); }}/>
      }

      {matchedProfile && (
        <div className="match-overlay"><motion.div className="match-modal" initial={{scale:.88,opacity:0}} animate={{scale:1,opacity:1}}><div className="match-hearts"><Heart fill="currentColor"/><Sparkles/></div><p>NEW CONNECTION</p><h2>It's a match!</h2><div className="match-person"><img src={matchedProfile.photo} alt={matchedProfile.name}/><strong>{matchedProfile.name}</strong></div><button onClick={() => setMatchedProfile(null)}>Keep discovering</button></motion.div></div>
      )}
    </main>
  );
}

function AddCrushModal({ close, submit }: { close: () => void; submit: (value: string) => void }) {
  const [value, setValue] = useState("");
  return <div className="modal-backdrop"><motion.div className="add-modal" initial={{y:30,opacity:0}} animate={{y:0,opacity:1}}><button className="modal-close" onClick={close}><X size={20}/></button><h2>Add a crush</h2><p>Enter a phone number or email address.</p><input value={value} onChange={(e) => setValue(e.target.value)} placeholder="Phone number or email"/><button className="submit-crush" disabled={!value.trim()} onClick={() => submit(value.trim())}>Add crush</button></motion.div></div>;
}

function ProfileScreen({ alerts, setAlerts }: { alerts: boolean; setAlerts: (v: boolean) => void }) {
  return <section className="screen profile-screen"><h1 className="large-title">You</h1><div className="profile-list"><div className="profile-row"><div><strong>First name</strong><small>Amey</small></div><button>Change</button></div><div className="profile-row"><div><strong>Your number</strong><small>+91 85306 26210</small></div></div><div className="profile-row"><div><strong>Email</strong><small>Add it so people who only have your email can find you.</small></div><button>Add</button></div><div className="profile-row alerts-row"><div><strong>Alerts</strong><small>When someone new adds you, it's a match, or someone writes to you.</small></div><button className={`toggle ${alerts ? "on" : ""}`} onClick={() => setAlerts(!alerts)}><span /></button></div><div className="profile-row"><div><strong>Invite link</strong><small>https://app.getcoy.com/i/5cbhw25</small></div><button>Copy</button></div><div className="profile-row"><div><strong>Blocked</strong><small>Nobody</small></div><ChevronRight size={18}/></div></div></section>;
}

function SwipeCard({ profile, exit, onSwipe }: { profile: Profile; exit: "left"|"right"|null; onSwipe: (d:"like"|"pass")=>void }) {
  const x = useMotionValue(0); const rotate = useTransform(x,[-220,220],[-12,12]);
  const likeOpacity = useTransform(x,[20,100],[0,1]); const passOpacity = useTransform(x,[-100,-20],[1,0]);
  return <motion.article className="profile-card" style={{x,rotate}} drag="x" dragConstraints={{left:0,right:0}} dragElastic={.85} animate={exit === "left" ? {x:-500,rotate:-18,opacity:0}:exit === "right" ? {x:500,rotate:18,opacity:0}:{x:0,rotate:0,opacity:1}} transition={{duration:.3}} onDragEnd={(_,info)=>{if(info.offset.x>90)onSwipe("like");else if(info.offset.x< -90)onSwipe("pass")}}><motion.div className="swipe-label like-label" style={{opacity:likeOpacity}}>LIKE</motion.div><motion.div className="swipe-label pass-label" style={{opacity:passOpacity}}>PASS</motion.div><img className="profile-photo" src={profile.photo} alt={profile.name} draggable={false}/><div className="profile-shade"/><div className="profile-info"><h2>{profile.name}, {profile.age}</h2><p className="location">{profile.city}</p><p className="bio">{profile.bio}</p><div className="interest-row">{profile.interests.map((interest)=><span key={interest}>{interest}</span>)}</div></div></motion.article>;
}
