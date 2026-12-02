import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import * as postService from '../services/postService';
import * as categoryService from '../services/categoryService';
import { useAuth } from '../context/AuthContext';
import BlogCard from '../components/BlogCard';
import SearchBar from '../components/SearchBar';
import CategoryList from '../components/CategoryList';
import LoadingSpinner from '../components/LoadingSpinner';
import { HERO_EDITORIAL_IMAGE, getCategoryVisual } from '../utils/media';
import { getAvatarUrl, getFallbackCoverUrl } from '../utils/avatar';

const HomePage = () => {
  const { isAuthenticated } = useAuth();
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, pages: 1 });

  // Newsletter state
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterMsg, setNewsletterMsg] = useState('');
  const [newsletterErr, setNewsletterErr] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError('');
      try {
        const [postsRes, catRes] = await Promise.all([
          postService.getPosts({ page, limit: 9 }),
          categoryService.getCategories(),
        ]);
        if (postsRes.success) {
          setPosts(postsRes.data);
          setPagination(postsRes.pagination);
        }
        if (catRes.success) {
          setCategories(catRes.data);
        }
      } catch (err) {
        setError(err.message || 'Unable to connect to the server. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [page]);

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    setNewsletterMsg('');
    setNewsletterErr('');

    const trimmed = newsletterEmail.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
      setNewsletterErr('Please enter a valid email address.');
      return;
    }

    setNewsletterMsg(`Thank you for subscribing (${trimmed})! Look out for our weekly editorial digest.`);
    setNewsletterEmail('');
  };

  // Derive Trending Stories (top 3 on page 1) & Latest Articles
  const trendingPosts = page === 1 ? posts.slice(0, 3) : [];
  const leadTrending = trendingPosts[0] || null;
  const sideTrending = trendingPosts.slice(1, 3);
  const latestPosts = page === 1 && posts.length > 3 ? posts.slice(3) : posts;

  // Derive unique Featured Authors from real MongoDB posts
  const authorsMap = new Map();
  posts.forEach((p) => {
    if (p.author && p.author._id) {
      const existing = authorsMap.get(p.author._id);
      if (existing) {
        existing.postCount += 1;
      } else {
        authorsMap.set(p.author._id, {
          ...p.author,
          postCount: 1,
        });
      }
    }
  });
  const featuredAuthors = Array.from(authorsMap.values()).slice(0, 4);

  const spotlightPost = posts[0] || null;

  return (
    <div>
      {/* 1. Vibrant Editorial Hero Section */}
      <section style={styles.hero}>
        <div className="hero-grid">
          <div style={styles.heroLeft}>
            <div style={styles.heroBadge}>
              <span style={styles.badgeDot} />
              <span>Digital Magazine &amp; Independent Publishing</span>
            </div>

            <h1 style={styles.heroTitle} className="font-editorial">
              Stories, Ideas &amp; <span style={styles.heroHighlight}>Vibrant Perspectives</span> Worth Reading.
            </h1>

            <p style={styles.heroSubtitle}>
              Discover thoughtful essays on technology, food, travel, lifestyle, and education—written by curious creators and curated in one colourful space.
            </p>

            {/* Hero Search Bar */}
            <div style={styles.searchWrapper}>
              <SearchBar placeholder="Search stories, topics, or keywords..." />
            </div>

            {/* Primary Call-To-Action Buttons */}
            <div style={styles.heroCtas}>
              <Link
                to={isAuthenticated ? '/create-post' : '/register'}
                className="btn btn-gradient"
              >
                {isAuthenticated ? 'Write a Story' : 'Start Writing Free'}
              </Link>
              <a href="#latest-stories" className="btn btn-outline">
                Browse Latest Articles ↓
              </a>
            </div>
          </div>

          {/* Right Editorial Photograph & Spotlight Card */}
          <div style={styles.heroRight}>
            <div style={styles.heroImageFrame}>
              <img
                src={HERO_EDITORIAL_IMAGE}
                alt="Editorial workspace with coffee and notebook"
                style={styles.heroPhoto}
              />
              <div style={styles.heroPhotoScrim} />

              {spotlightPost && (
                <Link to={`/posts/${spotlightPost._id}`} style={styles.spotlightCard}>
                  <span className="badge badge-coral" style={{ marginBottom: '0.4rem' }}>
                    Editor&apos;s Pick • {spotlightPost.category?.name || 'Featured'}
                  </span>
                  <h3 style={styles.spotlightTitle} className="font-editorial">
                    {spotlightPost.title}
                  </h3>
                  <span style={styles.spotlightMeta}>
                    By {spotlightPost.author?.name || 'Staff Writer'} →
                  </span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {error && (
        <div className="main-content" style={{ paddingBottom: 0 }}>
          <div className="alert alert-error">{error}</div>
        </div>
      )}

      {loading ? (
        <div className="main-content">
          <LoadingSpinner message="Curating the latest editorial stories..." />
        </div>
      ) : (
        <>
          {/* 2. Trending Stories (Asymmetric Magazine Feature Grid) */}
          {trendingPosts.length > 0 && (
            <section className="main-content" style={{ paddingBottom: '2.5rem' }}>
              <div style={styles.sectionHeader}>
                <div>
                  <span style={styles.eyebrow}>TRENDING NOW</span>
                  <h2 style={styles.sectionTitle} className="font-editorial">
                    Trending Stories
                  </h2>
                </div>
                <Link to="/search" style={styles.seeAllLink}>
                  Explore archive →
                </Link>
              </div>

              <div className="trending-grid">
                {/* Lead Feature Story */}
                {leadTrending && (
                  <Link
                    to={`/posts/${leadTrending._id}`}
                    className="blog-card"
                    style={styles.leadCard}
                  >
                    <img
                      src={leadTrending.coverImageUrl || getCategoryVisual(leadTrending.category?.name).image}
                      alt={leadTrending.title}
                      className="blog-card-img"
                      style={styles.leadImg}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = getFallbackCoverUrl(leadTrending.category?.name);
                      }}
                    />
                    <div style={styles.leadScrim} />
                    <div style={styles.leadBody}>
                      {leadTrending.category && (
                        <span className="badge badge-coral" style={{ marginBottom: '0.75rem' }}>
                          {leadTrending.category.name}
                        </span>
                      )}
                      <h3 style={styles.leadTitle} className="font-editorial">
                        {leadTrending.title}
                      </h3>
                      <p style={styles.leadSnippet}>
                        {leadTrending.content
                          ? `${leadTrending.content.substring(0, 140)}...`
                          : ''}
                      </p>
                      <div style={styles.leadAuthorRow}>
                        <img
                          src={getAvatarUrl(leadTrending.author?.profile?.avatarUrl, leadTrending.author?.name)}
                          alt={leadTrending.author?.name || 'Author'}
                          style={styles.leadAvatar}
                        />
                        <span>{leadTrending.author?.name || 'Author'}</span>
                        <span>•</span>
                        <span>
                          {new Date(leadTrending.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
                    </div>
                  </Link>
                )}

                {/* Side Compact Stacked Stories */}
                <div style={styles.sideStack}>
                  {sideTrending.map((story) => {
                    const catTheme = getCategoryVisual(story.category?.name);
                    return (
                      <Link
                        key={story._id}
                        to={`/posts/${story._id}`}
                        className="card card-hover blog-card side-trending-card"
                        style={styles.sideCard}
                      >
                        <div className="side-trending-thumb" style={styles.sideThumbWrap}>
                          <img
                            src={story.coverImageUrl || catTheme.image}
                            alt={story.title}
                            className="blog-card-img"
                            style={styles.sideThumb}
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = getFallbackCoverUrl(story.category?.name);
                            }}
                          />
                        </div>
                        <div style={styles.sideContent}>
                          {story.category && (
                            <span
                              className="badge"
                              style={{
                                backgroundColor: catTheme.softBg,
                                color: catTheme.accent,
                                alignSelf: 'flex-start',
                                marginBottom: '0.45rem',
                              }}
                            >
                              {story.category.name}
                            </span>
                          )}
                          <h4 style={styles.sideTitle} className="font-editorial blog-card-title">
                            {story.title}
                          </h4>
                          <p style={styles.sideSnippet}>
                            {story.content ? `${story.content.substring(0, 82)}...` : ''}
                          </p>
                          <div style={styles.sideMeta}>
                            <span>{story.author?.name || 'Author'}</span>
                            <span>•</span>
                            <span>
                              {new Date(story.createdAt).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                              })}
                            </span>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {/* 3. Explore Categories (Colourful Visual Cards) */}
          {categories.length > 0 && (
            <section className="section-band section-band-lavender">
              <div className="section-inner">
                <div style={styles.sectionHeader}>
                  <div>
                    <span style={styles.eyebrow}>CURATED TOPICS</span>
                    <h2 style={styles.sectionTitle} className="font-editorial">
                      Explore Categories
                    </h2>
                  </div>
                </div>

                <div className="category-cards-grid">
                  {categories.map((cat) => {
                    const visual = getCategoryVisual(cat.name);
                    return (
                      <Link
                        key={cat._id}
                        to={`/category/${cat._id}`}
                        className="category-visual-card"
                      >
                        <img
                          src={visual.image}
                          alt={cat.name}
                          className="category-visual-img"
                          style={styles.catBgImg}
                        />
                        <div style={{ ...styles.catOverlay, background: visual.gradient }} />
                        <div style={styles.catTextWrap}>
                          <h3 style={styles.catTitle} className="font-editorial">
                            {cat.name}
                          </h3>
                          <p style={styles.catDesc}>
                            {cat.description
                              ? cat.description.length > 56
                                ? `${cat.description.slice(0, 56)}...`
                                : cat.description
                              : 'Browse curated stories'}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {/* 4. Latest Articles Grid (Full Real MongoDB Feed) */}
          <section id="latest-stories" className="main-content">
            <div style={styles.sectionHeader}>
              <div>
                <span style={styles.eyebrow}>FRESH FROM THE PRESS</span>
                <h2 style={styles.sectionTitle} className="font-editorial">
                  Latest Articles
                </h2>
              </div>
              <span style={styles.postCount}>{pagination.total} published stories</span>
            </div>

            <div style={{ marginBottom: '1.75rem' }}>
              <CategoryList categories={categories} />
            </div>

            {posts.length === 0 ? (
              <div className="empty-state">
                <h3>No Published Stories Yet</h3>
                <p>Be the pioneer! Share your thoughts and publish the first story for the community.</p>
                <Link
                  to={isAuthenticated ? '/create-post' : '/register'}
                  className="btn btn-gradient"
                  style={{ marginTop: '1.25rem' }}
                >
                  {isAuthenticated ? 'Write Your First Story' : 'Get Started & Write'}
                </Link>
              </div>
            ) : (
              <>
                <div className="grid-cards">
                  {latestPosts.map((post) => (
                    <BlogCard key={post._id} post={post} />
                  ))}
                </div>

                {/* Pagination Controls */}
                {pagination.pages > 1 && (
                  <div style={styles.pagination}>
                    <button
                      disabled={page <= 1}
                      onClick={() => setPage(page - 1)}
                      className="btn btn-outline btn-sm"
                    >
                      ← Previous
                    </button>
                    <span style={styles.pageInfo}>
                      Page {page} of {pagination.pages}
                    </span>
                    <button
                      disabled={page >= pagination.pages}
                      onClick={() => setPage(page + 1)}
                      className="btn btn-outline btn-sm"
                    >
                      Next →
                    </button>
                  </div>
                )}
              </>
            )}
          </section>

          {/* 5. Featured Authors Section */}
          {featuredAuthors.length > 0 && (
            <section className="section-band section-band-peach">
              <div className="section-inner">
                <div style={styles.sectionHeader}>
                  <div>
                    <span style={styles.eyebrow}>MEET THE VOICES</span>
                    <h2 style={styles.sectionTitle} className="font-editorial">
                      Featured Authors
                    </h2>
                  </div>
                </div>

                <div className="authors-grid">
                  {featuredAuthors.map((author) => (
                    <Link
                      key={author._id}
                      to={`/author/${author._id}`}
                      className="card card-hover"
                      style={styles.authorCard}
                    >
                      <div style={styles.authorCardTop}>
                        <img
                          src={getAvatarUrl(author.profile?.avatarUrl, author.name)}
                          alt={author.name}
                          style={styles.authorPortrait}
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = getAvatarUrl('', author.name);
                          }}
                        />
                        <div>
                          <h3 style={styles.authorCardName} className="font-editorial">
                            {author.name}
                          </h3>
                          <span className="badge badge-primary">
                            {author.postCount} {author.postCount === 1 ? 'Article' : 'Articles'}
                          </span>
                        </div>
                      </div>
                      <p style={styles.authorBio}>
                        {author.profile?.bio || 'Contributing author sharing thoughtful stories and tutorials.'}
                      </p>
                      <span style={styles.authorLink}>View Stories →</span>
                    </Link>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* 6. Vibrant Newsletter Subscription Band */}
          <section className="main-content" style={{ paddingTop: '3rem', paddingBottom: '3.5rem' }}>
            <div style={styles.newsletterBox}>
              <div style={styles.newsletterContent}>
                <span style={styles.newsletterEyebrow}>WEEKLY EDITORIAL DIGEST</span>
                <h2 style={styles.newsletterTitle} className="font-editorial">
                  Never Miss a Brilliant Story.
                </h2>
                <p style={styles.newsletterDesc}>
                  Get our weekly roundup of standout essays in technology, travel, food, and creative living delivered straight to your inbox.
                </p>
              </div>

              <div style={styles.newsletterFormWrap}>
                <form onSubmit={handleNewsletterSubmit} style={styles.newsletterForm} noValidate>
                  <input
                    type="email"
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="newsletter-input"
                    style={styles.newsletterInput}
                  />
                  <button type="submit" className="btn btn-coral" style={{ borderRadius: 'var(--radius-full)' }}>
                    Subscribe
                  </button>
                </form>
                {newsletterMsg && (
                  <p style={{ color: '#bbf7d0', fontSize: '0.88rem', fontWeight: 600, marginTop: '0.65rem' }}>
                    {newsletterMsg}
                  </p>
                )}
                {newsletterErr && (
                  <p style={{ color: '#fecdd3', fontSize: '0.88rem', fontWeight: 600, marginTop: '0.65rem' }}>
                    {newsletterErr}
                  </p>
                )}
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
};

const styles = {
  hero: {
    background: 'var(--gradient-hero)',
    borderBottom: '1px solid var(--border-color)',
    padding: '4rem 1.5rem 4.25rem',
  },
  heroLeft: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  heroBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.5rem',
    backgroundColor: '#ffffff',
    color: 'var(--color-primary)',
    border: '1px solid var(--color-primary-border)',
    padding: '0.42rem 1rem',
    borderRadius: 'var(--radius-full)',
    fontSize: '0.82rem',
    fontWeight: 700,
    marginBottom: '1.25rem',
    boxShadow: 'var(--shadow-sm)',
  },
  badgeDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    background: 'var(--gradient-violet-coral)',
  },
  heroTitle: {
    fontSize: 'clamp(2.2rem, 4.4vw, 3.5rem)',
    fontWeight: 800,
    lineHeight: 1.12,
    letterSpacing: '-0.025em',
    color: 'var(--text-main)',
    marginBottom: '1.1rem',
  },
  heroHighlight: {
    background: 'var(--gradient-brand)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  heroSubtitle: {
    fontSize: '1.08rem',
    color: 'var(--text-secondary)',
    maxWidth: '560px',
    marginBottom: '1.75rem',
    lineHeight: 1.65,
  },
  searchWrapper: {
    width: '100%',
    marginBottom: '1.5rem',
  },
  heroCtas: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.9rem',
    flexWrap: 'wrap',
  },
  heroRight: {
    display: 'flex',
    justifyContent: 'center',
  },
  heroImageFrame: {
    position: 'relative',
    width: '100%',
    height: '420px',
    borderRadius: 'var(--radius-xl)',
    overflow: 'hidden',
    boxShadow: 'var(--shadow-lg)',
    border: '4px solid #ffffff',
  },
  heroPhoto: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  heroPhotoScrim: {
    position: 'absolute',
    inset: 0,
    background: 'linear-gradient(180deg, rgba(26,16,43,0.05) 20%, rgba(26,16,43,0.78) 100%)',
  },
  spotlightCard: {
    position: 'absolute',
    left: '1.25rem',
    right: '1.25rem',
    bottom: '1.25rem',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(10px)',
    borderRadius: 'var(--radius-lg)',
    padding: '1rem 1.15rem',
    boxShadow: 'var(--shadow-md)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  spotlightTitle: {
    fontSize: '1.05rem',
    fontWeight: 700,
    color: 'var(--text-main)',
    lineHeight: 1.35,
    marginBottom: '0.35rem',
  },
  spotlightMeta: {
    fontSize: '0.82rem',
    fontWeight: 700,
    color: 'var(--color-primary)',
  },
  sectionHeader: {
    display: 'flex',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '0.75rem',
    marginBottom: '1.5rem',
  },
  eyebrow: {
    display: 'block',
    fontSize: '0.75rem',
    fontWeight: 800,
    letterSpacing: '0.1em',
    color: 'var(--color-coral)',
    marginBottom: '0.25rem',
  },
  sectionTitle: {
    fontSize: 'clamp(1.6rem, 3vw, 2.05rem)',
    fontWeight: 800,
    color: 'var(--text-main)',
    lineHeight: 1.2,
  },
  seeAllLink: {
    fontSize: '0.92rem',
    fontWeight: 700,
    color: 'var(--color-primary)',
  },
  postCount: {
    fontSize: '0.88rem',
    color: 'var(--text-muted)',
    fontWeight: 700,
  },
  leadCard: {
    position: 'relative',
    borderRadius: 'var(--radius-xl)',
    overflow: 'hidden',
    minHeight: '420px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'flex-end',
    boxShadow: 'var(--shadow-lg)',
  },
  leadImg: {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    transition: 'transform 0.4s ease',
  },
  leadScrim: {
    position: 'absolute',
    inset: 0,
    background: 'linear-gradient(180deg, rgba(26,16,43,0.12) 15%, rgba(26,16,43,0.88) 100%)',
  },
  leadBody: {
    position: 'relative',
    zIndex: 2,
    padding: '2rem',
    color: '#ffffff',
  },
  leadTitle: {
    fontSize: 'clamp(1.4rem, 2.5vw, 1.9rem)',
    fontWeight: 800,
    lineHeight: 1.25,
    marginBottom: '0.6rem',
    color: '#ffffff',
  },
  leadSnippet: {
    fontSize: '0.95rem',
    color: 'rgba(255, 255, 255, 0.85)',
    marginBottom: '1rem',
    lineHeight: 1.55,
  },
  leadAuthorRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.6rem',
    fontSize: '0.85rem',
    fontWeight: 600,
    color: 'rgba(255, 255, 255, 0.92)',
  },
  leadAvatar: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    objectFit: 'cover',
    border: '2px solid rgba(255,255,255,0.7)',
  },
  sideStack: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  sideCard: {
    padding: '0.9rem',
    display: 'flex',
    gap: '1rem',
    alignItems: 'center',
    flex: 1,
    borderRadius: 'var(--radius-xl)',
  },
  sideThumbWrap: {
    width: '140px',
    minWidth: '140px',
    height: '150px',
    borderRadius: 'var(--radius-md)',
    overflow: 'hidden',
  },
  sideThumb: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    transition: 'transform 0.35s ease',
  },
  sideContent: {
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
  },
  sideTitle: {
    fontSize: '1.1rem',
    fontWeight: 700,
    lineHeight: 1.35,
    color: 'var(--text-main)',
    marginBottom: '0.4rem',
  },
  sideSnippet: {
    fontSize: '0.86rem',
    color: 'var(--text-muted)',
    lineHeight: 1.5,
    marginBottom: '0.6rem',
  },
  sideMeta: {
    fontSize: '0.78rem',
    fontWeight: 600,
    color: 'var(--text-light)',
    display: 'flex',
    gap: '0.4rem',
  },
  catBgImg: {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    transition: 'transform 0.35s ease',
  },
  catOverlay: {
    position: 'absolute',
    inset: 0,
  },
  catTextWrap: {
    position: 'relative',
    zIndex: 2,
  },
  catTitle: {
    fontSize: '1.2rem',
    fontWeight: 800,
    color: '#ffffff',
    marginBottom: '0.2rem',
  },
  catDesc: {
    fontSize: '0.78rem',
    color: 'rgba(255, 255, 255, 0.9)',
    lineHeight: 1.35,
  },
  authorCard: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.9rem',
    borderRadius: 'var(--radius-xl)',
  },
  authorCardTop: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.9rem',
  },
  authorPortrait: {
    width: '58px',
    height: '58px',
    borderRadius: '50%',
    objectFit: 'cover',
    border: '3px solid var(--color-primary-border)',
  },
  authorCardName: {
    fontSize: '1.15rem',
    fontWeight: 700,
    color: 'var(--text-main)',
    marginBottom: '0.25rem',
  },
  authorBio: {
    fontSize: '0.88rem',
    color: 'var(--text-muted)',
    lineHeight: 1.55,
    flex: 1,
  },
  authorLink: {
    fontSize: '0.86rem',
    fontWeight: 700,
    color: 'var(--color-primary)',
  },
  newsletterBox: {
    background: 'linear-gradient(135deg, #4c1d95 0%, #9d174d 55%, #ea580c 100%)',
    borderRadius: 'var(--radius-xl)',
    padding: '2.75rem 2.5rem',
    color: '#ffffff',
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '2rem',
    alignItems: 'center',
    boxShadow: 'var(--shadow-lg)',
  },
  newsletterContent: {
    maxWidth: '520px',
  },
  newsletterEyebrow: {
    display: 'inline-block',
    fontSize: '0.72rem',
    fontWeight: 800,
    letterSpacing: '0.1em',
    color: '#fde68a',
    marginBottom: '0.45rem',
  },
  newsletterTitle: {
    fontSize: 'clamp(1.6rem, 3vw, 2.2rem)',
    fontWeight: 800,
    marginBottom: '0.5rem',
  },
  newsletterDesc: {
    fontSize: '0.96rem',
    color: 'rgba(255, 255, 255, 0.88)',
    lineHeight: 1.6,
  },
  newsletterFormWrap: {
    width: '100%',
  },
  newsletterForm: {
    display: 'flex',
    gap: '0.6rem',
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    padding: '0.4rem',
    borderRadius: 'var(--radius-full)',
    border: '1px solid rgba(255, 255, 255, 0.25)',
    flexWrap: 'wrap',
  },
  newsletterInput: {
    flex: 1,
    minWidth: '180px',
    border: 'none',
    outline: 'none',
    backgroundColor: 'transparent',
    color: '#ffffff',
    padding: '0.6rem 1rem',
    fontSize: '0.95rem',
  },
  pagination: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '1.25rem',
    marginTop: '3rem',
  },
  pageInfo: {
    fontSize: '0.9rem',
    fontWeight: 700,
    color: 'var(--text-secondary)',
  },
};

export default HomePage;
