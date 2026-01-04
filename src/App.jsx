import { useState, useEffect } from 'react';
import { 
  Plus, 
  Trash2, 
  ExternalLink, 
  Copy, 
  Search, 
  Youtube, 
  MessageSquare, 
  Github, 
  Globe, 
  Link as LinkIcon,
  Sun,
  Moon,
  Check,
  X
} from 'lucide-react';
import './App.css';

function App() {
  // --- State Management ---
  const [links, setLinks] = useState(() => {
    const saved = localStorage.getItem('my_links');
    return saved ? JSON.parse(saved) : [];
  });

  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('app_theme');
    return saved || 'dark';
  });

  const [formData, setFormData] = useState({
    url: '',
    platform: 'Other',
    description: ''
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [filterPlatform, setFilterPlatform] = useState('All');
  const [toast, setToast] = useState(null); // { message, type }

  // --- Effects ---
  useEffect(() => {
    localStorage.setItem('my_links', JSON.stringify(links));
  }, [links]);

  useEffect(() => {
    localStorage.setItem('app_theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // --- Helpers ---
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const getYoutubeThumbnail = (url) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) 
      ? `https://img.youtube.com/vi/${match[2]}/mqdefault.jpg` 
      : null;
  };

  const getPlatformIcon = (platform) => {
    switch (platform.toLowerCase()) {
      case 'youtube': return <Youtube size={20} />;
      case 'chatgpt': return <MessageSquare size={20} />;
      case 'github': return <Github size={20} />;
      default: return <Globe size={20} />;
    }
  };

  const getPlatformColor = (platform) => {
    switch (platform.toLowerCase()) {
      case 'youtube': return 'var(--color-youtube)';
      case 'chatgpt': return 'var(--color-chatgpt)';
      case 'github': return 'var(--color-github)';
      default: return 'var(--color-primary)';
    }
  };

  // --- Handlers ---
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.url) return;

    let platform = formData.platform;
    // Auto-detect logic
    if (platform === 'Other') {
      const lowerUrl = formData.url.toLowerCase();
      if (lowerUrl.includes('youtube.com') || lowerUrl.includes('youtu.be')) platform = 'YouTube';
      else if (lowerUrl.includes('openai.com') || lowerUrl.includes('chatgpt')) platform = 'ChatGPT';
      else if (lowerUrl.includes('github.com')) platform = 'GitHub';
    }

    const newLink = {
      id: Date.now(),
      url: formData.url,
      platform,
      description: formData.description,
      createdAt: new Date().toLocaleDateString()
    };

    setLinks([newLink, ...links]);
    setFormData({ url: '', platform: 'Other', description: '' });
    showToast('Link added successfully!');
  };

  const deleteLink = (id) => {
    setLinks(links.filter(link => link.id !== id));
    showToast('Link removed', 'neutral');
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    showToast('Copied to clipboard!');
  };

  // --- Filtering ---
  const filteredLinks = links.filter(link => {
    const matchesSearch = (link.description || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
                          link.url.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPlatform = filterPlatform === 'All' || link.platform === filterPlatform;
    return matchesSearch && matchesPlatform;
  });

  const platforms = ['ChatGPT', 'YouTube', 'GitHub', 'Other'];

  return (
    <div className="app-container">
      {/* Toast Notification */}
      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.type === 'success' ? <Check size={16} /> : <X size={16} />}
          {toast.message}
        </div>
      )}

      {/* Header */}
      <header className="app-header">
        <div className="logo-section">
          <div className="logo-icon-wrapper">
            <LinkIcon size={28} />
          </div>
          <h1>LinkStream</h1>
        </div>
        
        <div className="header-actions">
          <button onClick={toggleTheme} className="theme-toggle" aria-label="Toggle theme">
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </header>

      <main className="main-content">
        {/* Input Section */}
        <section className="input-card">
          <form onSubmit={handleSubmit} className="link-form">
            <div className="input-group main-input">
              <input
                type="url"
                name="url"
                placeholder="Paste your URL here..."
                value={formData.url}
                onChange={handleInputChange}
                required
                className="input-field"
                autoComplete="off"
              />
            </div>
            
            <div className="form-row">
              <div className="select-wrapper">
                <select 
                  name="platform" 
                  value={formData.platform} 
                  onChange={handleInputChange}
                  className="select-field"
                >
                  {platforms.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              
              <input
                type="text"
                name="description"
                placeholder="Link Title / Description"
                value={formData.description}
                onChange={handleInputChange}
                className="input-field"
              />
              
              <button type="submit" className="submit-btn">
                <Plus size={20} />
                <span>Add</span>
              </button>
            </div>
          </form>
        </section>

        {/* Filter Section */}
        <section className="controls-section">
          <div className="filter-tabs">
            <button 
              className={`filter-chip ${filterPlatform === 'All' ? 'active' : ''}`}
              onClick={() => setFilterPlatform('All')}
            >
              All
            </button>
            {platforms.map(p => (
              <button 
                key={p}
                className={`filter-chip ${filterPlatform === p ? 'active' : ''}`}
                onClick={() => setFilterPlatform(p)}
              >
                {p}
              </button>
            ))}
          </div>

          <div className="search-wrapper">
            <Search size={18} className="search-icon" />
            <input 
              type="text" 
              placeholder="Search your links..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
        </section>

        {/* Links Grid */}
        <div className="links-grid">
          {filteredLinks.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <Search size={48} />
              </div>
              <h3>No links found</h3>
              <p>Try adjusting your search or add a new link above.</p>
            </div>
          ) : (
            filteredLinks.map(link => {
              const thumbnail = link.platform === 'YouTube' ? getYoutubeThumbnail(link.url) : null;
              const platformColor = getPlatformColor(link.platform);

              return (
                <div 
                  key={link.id} 
                  className={`link-card ${thumbnail ? 'has-thumbnail' : ''}`}
                  style={{ '--accent-color': platformColor }}
                >
                  {thumbnail && (
                    <div className="card-thumbnail">
                      <img src={thumbnail} alt="Video thumbnail" loading="lazy" />
                      <div className="play-overlay">
                        <Youtube size={32} />
                      </div>
                    </div>
                  )}

                  <div className="card-content">
                    <div className="card-header">
                      <div className="platform-badge" style={{ color: platformColor }}>
                        {getPlatformIcon(link.platform)}
                        <span>{link.platform}</span>
                      </div>
                      <div className="card-actions">
                        <button onClick={() => copyToClipboard(link.url)} title="Copy URL" className="icon-btn">
                          <Copy size={16} />
                        </button>
                        <button onClick={() => deleteLink(link.id)} title="Delete" className="icon-btn delete">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>

                    <div className="card-body">
                      <h3 className="link-title" title={link.description}>
                        {link.description || link.url}
                      </h3>
                      <a 
                        href={link.url} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="link-url-preview"
                      >
                        {link.url.replace(/(^\w+:|^)\/\//, '')} <ExternalLink size={12} />
                      </a>
                    </div>
                    
                    <div className="card-footer">
                      <span className="date">{link.createdAt}</span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </main>
    </div>
  );
}

export default App;