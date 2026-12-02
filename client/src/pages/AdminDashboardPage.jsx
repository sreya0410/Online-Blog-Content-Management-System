import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import * as adminService from '../services/adminService';
import * as categoryService from '../services/categoryService';
import AdminNav from '../components/AdminNav';
import LoadingSpinner from '../components/LoadingSpinner';
import { getCategoryVisual } from '../utils/media';

const AdminDashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [categoryCounts, setCategoryCounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboard = async () => {
      setLoading(true);
      try {
        const [statsRes, postsRes, catsRes] = await Promise.all([
          adminService.getDashboardStats(),
          adminService.getAllAdminPosts(),
          categoryService.getCategories(),
        ]);

        if (statsRes.success) {
          setStats(statsRes.data);
        }

        if (catsRes.success && postsRes.success) {
          const allPosts = postsRes.data || [];
          const counts = catsRes.data.map((cat) => {
            const count = allPosts.filter(
              (p) => (p.category?._id || p.category) === cat._id
            ).length;
            return {
              _id: cat._id,
              name: cat.name,
              count,
              accent: getCategoryVisual(cat.name).accent,
            };
          });
          setCategoryCounts(counts.sort((a, b) => b.count - a.count));
        }
      } catch (err) {
        setError(err.message || 'Failed to load dashboard analytics');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const totalPosts = stats?.posts?.total || 0;
  const publishedPosts = stats?.posts?.published || 0;
  const draftPosts = stats?.posts?.drafts || 0;
  const publishedPct = totalPosts > 0 ? Math.round((publishedPosts / totalPosts) * 100) : 0;
  const draftPct = totalPosts > 0 ? 100 - publishedPct : 0;

  // SVG Donut ring metrics
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const publishedStroke = totalPosts > 0 ? (publishedPosts / totalPosts) * circumference : 0;

  const maxCategoryCount = Math.max(1, ...categoryCounts.map((c) => c.count));

  return (
    <div className="main-content">
      <div className="page-header">
        <span style={styles.eyebrow}>PLATFORM GOVERNANCE</span>
        <h1 className="page-title">Administrator Dashboard</h1>
        <p className="page-subtitle">Real-time platform analytics, publishing breakdown, and moderation controls.</p>
      </div>

      <AdminNav />

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <LoadingSpinner message="Loading platform analytics..." />
      ) : (
        <>
          {/* Colourful Gradient KPI Cards Grid */}
          <div style={styles.kpiGrid}>
            <div className="card" style={{ ...styles.kpiCard, background: 'linear-gradient(135deg, #6d28d9 0%, #8b5cf6 100%)', color: '#fff' }}>
              <span style={styles.kpiLabelLight}>TOTAL USERS</span>
              <span style={styles.kpiValueLight}>{stats?.totalUsers ?? 0}</span>
              <Link to="/admin/users" style={styles.kpiLinkLight}>Manage Users →</Link>
            </div>

            <div className="card" style={{ ...styles.kpiCard, background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)', color: '#fff' }}>
              <span style={styles.kpiLabelLight}>PUBLISHED STORIES</span>
              <span style={styles.kpiValueLight}>{publishedPosts}</span>
              <Link to="/admin/posts" style={styles.kpiLinkLight}>View Live Stories →</Link>
            </div>

            <div className="card" style={{ ...styles.kpiCard, background: 'linear-gradient(135deg, #ea580c 0%, #f59e0b 100%)', color: '#fff' }}>
              <span style={styles.kpiLabelLight}>DRAFT STORIES</span>
              <span style={styles.kpiValueLight}>{draftPosts}</span>
              <Link to="/admin/posts" style={styles.kpiLinkLight}>Inspect Drafts →</Link>
            </div>

            <div className="card" style={{ ...styles.kpiCard, background: 'linear-gradient(135deg, #e11d48 0%, #ec4899 100%)', color: '#fff' }}>
              <span style={styles.kpiLabelLight}>COMMENTS</span>
              <span style={styles.kpiValueLight}>{stats?.totalComments ?? 0}</span>
              <Link to="/admin/comments" style={styles.kpiLinkLight}>Moderate Queue →</Link>
            </div>
          </div>

          {/* Real-Data Visual Analytics Charts */}
          <div className="admin-charts-grid">
            {/* Chart 1: Publishing Status Breakdown Donut */}
            <div className="card" style={styles.chartCard}>
              <h2 style={styles.chartTitle} className="font-editorial">
                Publishing Status Breakdown
              </h2>
              <p style={styles.chartSub}>Live ratio of published vs. draft articles in MongoDB</p>

              <div style={styles.donutLayout}>
                <svg width="144" height="144" viewBox="0 0 144 144" aria-label="Publishing status chart">
                  <circle
                    cx="72"
                    cy="72"
                    r={radius}
                    fill="none"
                    stroke="#fde68a"
                    strokeWidth="18"
                  />
                  {totalPosts > 0 && (
                    <circle
                      cx="72"
                      cy="72"
                      r={radius}
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="18"
                      strokeDasharray={`${publishedStroke} ${circumference}`}
                      strokeLinecap="round"
                      transform="rotate(-90 72 72)"
                    />
                  )}
                  <text x="72" y="68" textAnchor="middle" fontSize="22" fontWeight="800" fill="#1a102b">
                    {totalPosts}
                  </text>
                  <text x="72" y="88" textAnchor="middle" fontSize="11" fontWeight="700" fill="#6e6280">
                    TOTAL POSTS
                  </text>
                </svg>

                <div style={styles.legend}>
                  <div style={styles.legendRow}>
                    <span style={{ ...styles.legendDot, backgroundColor: '#10b981' }} />
                    <span>Published ({publishedPosts}) — <strong>{publishedPct}%</strong></span>
                  </div>
                  <div style={styles.legendRow}>
                    <span style={{ ...styles.legendDot, backgroundColor: '#f59e0b' }} />
                    <span>Drafts ({draftPosts}) — <strong>{draftPct}%</strong></span>
                  </div>
                  <div style={styles.legendRow}>
                    <span style={{ ...styles.legendDot, backgroundColor: '#6d28d9' }} />
                    <span>Categories ({stats?.totalCategories ?? categoryCounts.length})</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Chart 2: Stories by Category Bar Chart */}
            <div className="card" style={styles.chartCard}>
              <h2 style={styles.chartTitle} className="font-editorial">
                Articles by Category
              </h2>
              <p style={styles.chartSub}>Distribution across active magazine topics</p>

              {categoryCounts.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', paddingTop: '1rem' }}>No categories found.</p>
              ) : (
                <div style={styles.barList}>
                  {categoryCounts.map((item) => {
                    const widthPct = Math.round((item.count / maxCategoryCount) * 100);
                    return (
                      <div key={item._id} style={styles.barRow}>
                        <div style={styles.barLabelRow}>
                          <span style={{ fontWeight: 700, fontSize: '0.88rem' }}>{item.name}</span>
                          <span style={{ fontWeight: 700, fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                            {item.count} {item.count === 1 ? 'post' : 'posts'}
                          </span>
                        </div>
                        <div style={styles.barTrack}>
                          <div
                            style={{
                              ...styles.barFill,
                              width: `${Math.max(item.count > 0 ? 8 : 0, widthPct)}%`,
                              backgroundColor: item.accent,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Quick Control Center Cards */}
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginTop: '2.5rem', marginBottom: '1.25rem' }} className="font-editorial">
            Management &amp; Moderation
          </h2>
          <div style={styles.actionGrid}>
            <div className="card card-hover" style={styles.hubCard}>
              <h3 style={styles.hubTitle} className="font-editorial">User Directory</h3>
              <p style={styles.hubDesc}>View registered authors, promote trusted editors, or remove violating accounts.</p>
              <Link to="/admin/users" className="btn btn-outline btn-sm" style={{ marginTop: 'auto', alignSelf: 'flex-start' }}>
                Manage Users →
              </Link>
            </div>

            <div className="card card-hover" style={styles.hubCard}>
              <h3 style={styles.hubTitle} className="font-editorial">Story Governance</h3>
              <p style={styles.hubDesc}>Inspect all published and draft articles across the platform and moderate content.</p>
              <Link to="/admin/posts" className="btn btn-outline btn-sm" style={{ marginTop: 'auto', alignSelf: 'flex-start' }}>
                Manage Stories →
              </Link>
            </div>

            <div className="card card-hover" style={styles.hubCard}>
              <h3 style={styles.hubTitle} className="font-editorial">Comment Queue</h3>
              <p style={styles.hubDesc}>Review reader comments across every post and delete spam or abusive remarks.</p>
              <Link to="/admin/comments" className="btn btn-outline btn-sm" style={{ marginTop: 'auto', alignSelf: 'flex-start' }}>
                Moderate Comments →
              </Link>
            </div>

            <div className="card card-hover" style={styles.hubCard}>
              <h3 style={styles.hubTitle} className="font-editorial">Category Taxonomy</h3>
              <p style={styles.hubDesc}>Create, rename, and organize magazine categories with integrity protection.</p>
              <Link to="/admin/categories" className="btn btn-outline btn-sm" style={{ marginTop: 'auto', alignSelf: 'flex-start' }}>
                Manage Categories →
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

const styles = {
  eyebrow: {
    display: 'block',
    fontSize: '0.72rem',
    fontWeight: 800,
    letterSpacing: '0.1em',
    color: 'var(--color-coral)',
    marginBottom: '0.2rem',
  },
  kpiGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '1.25rem',
  },
  kpiCard: {
    display: 'flex',
    flexDirection: 'column',
    padding: '1.5rem',
    border: 'none',
    boxShadow: 'var(--shadow-md)',
  },
  kpiLabelLight: {
    fontSize: '0.74rem',
    fontWeight: 800,
    letterSpacing: '0.07em',
    opacity: 0.9,
    marginBottom: '0.4rem',
  },
  kpiValueLight: {
    fontFamily: "'Fraunces', Georgia, serif",
    fontSize: '2.45rem',
    fontWeight: 800,
    lineHeight: 1.05,
    marginBottom: '0.55rem',
  },
  kpiLinkLight: {
    fontSize: '0.84rem',
    fontWeight: 700,
    color: '#ffffff',
    opacity: 0.95,
  },
  chartCard: {
    borderRadius: 'var(--radius-xl)',
    padding: '1.65rem',
  },
  chartTitle: {
    fontSize: '1.25rem',
    fontWeight: 800,
    color: 'var(--text-main)',
  },
  chartSub: {
    fontSize: '0.86rem',
    color: 'var(--text-muted)',
    marginBottom: '1.35rem',
  },
  donutLayout: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.75rem',
    flexWrap: 'wrap',
  },
  legend: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.7rem',
    fontSize: '0.9rem',
  },
  legendRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.6rem',
  },
  legendDot: {
    width: '12px',
    height: '12px',
    borderRadius: '50%',
    flexShrink: 0,
  },
  barList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.95rem',
  },
  barRow: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.35rem',
  },
  barLabelRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  barTrack: {
    width: '100%',
    height: '10px',
    backgroundColor: 'var(--bg-subtle)',
    borderRadius: 'var(--radius-full)',
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 'var(--radius-full)',
    transition: 'width 0.4s ease',
  },
  actionGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '1.25rem',
  },
  hubCard: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    borderRadius: 'var(--radius-xl)',
  },
  hubTitle: {
    fontSize: '1.15rem',
    fontWeight: 800,
    marginBottom: '0.45rem',
  },
  hubDesc: {
    fontSize: '0.88rem',
    color: 'var(--text-muted)',
    lineHeight: 1.55,
    marginBottom: '1.25rem',
  },
};

export default AdminDashboardPage;
