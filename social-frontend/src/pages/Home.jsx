import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Home as HomeIcon, Search, Compass, Clapperboard, Send, Bell,
  PlusSquare, UserRound, Menu, PanelLeftClose, LogOut,
  Heart, MessageCircle, Bookmark, MoreHorizontal,
  Plus, X
} from "lucide-react";
import "./Home.css";
import { fetchWithAuth, API_BASE_URL } from "../api/client";

const navigation = [
  { label: "Home", icon: HomeIcon, active: true },
  { label: "Search", icon: Search },
  { label: "Explore", icon: Compass },
  { label: "Reels", icon: Clapperboard },
  { label: "Messages", icon: Send },
  { label: "Notifications", icon: Bell },
  { label: "Create", icon: PlusSquare },
  { label: "Profile", icon: UserRound },
];

const stories = [
  { id: 1, name: "SOCIAL", color: "pink", img: "https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=600&q=80" },
  { id: 2, name: "Explore", color: "purple", img: "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=600&q=80" },
  { id: 3, name: "Music", color: "orange", img: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&q=80" },
  { id: 4, name: "Culture", color: "gold", img: "https://images.unsplash.com/photo-1523731407965-2430cd12f5e4?w=600&q=80" },
  { id: 5, name: "Travel", color: "blue", img: "https://images.unsplash.com/photo-1506744626753-1fa44df31c4b?w=600&q=80" },
];

const posts = [
  {
    id: 1,
    source: "SOCIAL Official",
    category: "Community",
    location: "The SOCIAL community",
    caption: "Every moment has a story. Here's to the little things that make life special. ✨",
    likes: "2.4k",
    comments: "128",
    theme: "post-sunset",
    visual: "A little more color. A little more life.",
  },
  {
    id: 2,
    source: "Explore",
    category: "Discover",
    location: "Somewhere beautiful",
    caption: "Take a moment. Slow down. Enjoy where you are. 🌿",
    likes: "1.8k",
    comments: "86",
    theme: "post-nature",
    visual: "Find your own kind of beautiful.",
  },
  {
    id: 3,
    source: "Music",
    category: "Culture",
    location: "On repeat",
    caption: "Some feelings are better expressed through music. 🎧",
    likes: "986",
    comments: "54",
    theme: "post-music",
    visual: "Let the music speak.",
  },
];

function Home() {
  const [collapsed, setCollapsed] = useState(false);
  const [storiesEnabled, setStoriesEnabled] = useState(false);
  const [activeStory, setActiveStory] = useState(null);
  const navigate = useNavigate();

  const userName = localStorage.getItem("username") || "User";
  

  
  // Flag check
    useEffect(() => {
    const checkFlag = async () => {
      try {
        const response = await fetchWithAuth(
          "/api/flags/evaluate?flagKey=stories_enabled"
        );
        const data = await response.json();
        setStoriesEnabled(data.enabled);
      } catch (error) {
        console.error("Failed to evaluate flag", error);
        setStoriesEnabled(false);
      }
    };
    checkFlag();
  }, []);

  // 5 Second Auto-Close Timer
  useEffect(() => {
    if (!activeStory) return;
    const timer = setTimeout(() => setActiveStory(null), 5000);
    return () => clearTimeout(timer);
  }, [activeStory]);

  const handleLogout = async () => {
    try {
      const refreshToken = localStorage.getItem("refreshToken");
      if (refreshToken) {
        await fetchWithAuth("/api/auth/logout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refreshToken: refreshToken })
        });
      }
    } catch (error) {
      console.error("Failed to logout on backend", error);
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("username");
      navigate("/");
    }
  };

  return (
    <div className={`social-home ${collapsed ? "sidebar-collapsed" : ""}`}>

      {/* FULL SCREEN STORY VIEWER */}
      {activeStory && (
        <div className="story-overlay" onClick={() => setActiveStory(null)}>
          <div className="story-overlay-content" onClick={(e) => e.stopPropagation()}>
            <div className="story-progress-bar">
              <div className="story-progress-fill" />
            </div>
            <div className="story-overlay-header">
              <span>{activeStory.name}</span>
              <button onClick={() => setActiveStory(null)}><X size={24} /></button>
            </div>
            <img src={activeStory.img} alt={activeStory.name} className="story-image" />
          </div>
        </div>
      )}

      <aside className="social-sidebar">
        <div className="sidebar-brand">
          <div className="sidebar-logo">
            <span className="sidebar-logo-symbol">S</span>
            {!collapsed && (
              <span>SOCIAL<span className="brand-dot">.</span></span>
            )}
          </div>

          <button
            className="sidebar-toggle"
            onClick={() => setCollapsed(!collapsed)}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <Menu size={21} /> : <PanelLeftClose size={21} />}
          </button>
        </div>

        <nav className="sidebar-navigation">
          {navigation.map(({ label, icon: Icon, active }) => (
            <button
              key={label}
              className={`nav-item ${active ? "active" : ""}`}
              title={collapsed ? label : ""}
              type="button"
            >
              <Icon size={22} strokeWidth={active ? 2.3 : 1.8} />
              {!collapsed && <span>{label}</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <button className="nav-item" type="button" title="More">
            <MoreHorizontal size={22} />
            {!collapsed && <span>More</span>}
          </button>

          <button className="nav-item" type="button" title="Log out" onClick={handleLogout}>
            <LogOut size={22} />
            {!collapsed && <span>Log out</span>}
          </button>
        </div>
      </aside>

      <main className="social-main">
        <header className="home-topbar">
          <div className="mobile-logo">
            <span className="sidebar-logo-symbol">S</span>
            <strong>SOCIAL<span className="brand-dot">.</span></strong>
          </div>

          <div className="topbar-user">
            <div className="user-avatar">{userName.charAt(0).toUpperCase()}</div>
            <span>{userName}</span>
          </div>

          <div className="topbar-actions">
            <button type="button" title="Search"><Search /></button>
            <button type="button" title="Notifications"><Heart /></button>
            <button type="button" title="Messages"><Send /></button>
          </div>
        </header>

        <div className="home-content">
          <section className="feed-column">

            {/* Stories Row */}
            {storiesEnabled && (
              <section className="stories-section">
                <div className="section-heading">
                  <h2>Stories</h2>
                  <span>See what's happening</span>
                </div>

                <div className="stories-list">
                  <button className="story-item your-story" type="button">
                    <div className="story-ring">
                      <div className="your-story-avatar">
                        <UserRound size={27} />
                      </div>
                      <span className="story-add"><Plus size={15} /></span>
                    </div>
                    <span>Your story</span>
                  </button>

                  {stories.map((story) => (
                    <button
                      className="story-item"
                      key={story.id}
                      type="button"
                      onClick={() => setActiveStory(story)}
                    >
                      <div className={`story-ring ${story.color}`}>
                        <div className="story-avatar">
                          {story.name.charAt(0)}
                        </div>
                      </div>
                      <span>{story.name}</span>
                    </button>
                  ))}
                </div>
              </section>
            )}

            <section className="feed-section">
              <div className="section-heading feed-heading">
                <div>
                  <h2>Your feed</h2>
                  <span>A little inspiration for your day</span>
                </div>
                <span className="feed-label">LATEST POSTS</span>
              </div>

              <div className="posts-list">
                {posts.map((post) => (
                  <article className="post-card" key={post.id}>
                    <div className="post-header">
                      <div className="post-source-avatar">
                        {post.source.charAt(0)}
                      </div>

                      <div className="post-source-details">
                        <strong>{post.source}</strong>
                        <span>{post.location}</span>
                      </div>

                      <button className="post-more" type="button" title="More">
                        <MoreHorizontal size={21} />
                      </button>
                    </div>

                    <div className={`post-visual ${post.theme}`}>
                      <div className="post-visual-content">
                        <span>{post.category}</span>
                        <h3>{post.visual}</h3>
                      </div>
                    </div>

                    <div className="post-actions">
                      <div>
                        <button type="button" title="Like"><Heart /></button>
                        <button type="button" title="Comment"><MessageCircle /></button>
                        <button type="button" title="Share"><Send /></button>
                      </div>
                      <button type="button" title="Save"><Bookmark /></button>
                    </div>

                    <div className="post-information">
                      <strong>{post.likes} likes</strong>
                      <p>{post.source} <span>{post.caption}</span></p>
                      <span className="post-comments">
                        View all {post.comments} comments
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </section>

          <aside className="right-panel">
            <div className="profile-summary">
              <div className="profile-avatar">{userName.charAt(0).toUpperCase()}</div>
              <div>
                <strong>{userName}</strong>
                <span>Your SOCIAL account</span>
              </div>
            </div>

            <div className="suggestions-heading">
              <strong>Discover SOCIAL</strong>
              <span>OFFICIAL PAGES</span>
            </div>

            {stories.map((story) => (
              <div className="suggestion-item" key={story.id}>
                <div className={`suggestion-avatar ${story.color}`}>
                  {story.name.charAt(0)}
                </div>
                <div className="suggestion-details">
                  <strong>{story.name}</strong>
                  <span>Official page</span>
                </div>
                <span className="official-label">Official</span>
              </div>
            ))}

            <div className="right-panel-footer">
              <p>About · Help · Privacy · Terms</p>
              <span>© 2026 SOCIAL</span>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default Home;