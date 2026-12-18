import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  ExternalLink,
  HelpCircle,
  MessageSquareHeart,
  Music,
  PartyPopper,
  RotateCcw,
  Trash2,
  Utensils,
} from 'lucide-react';
import Button from '../components/Button';
import { ChristmasTreeArt, ReindeerArt } from '../components/FestiveArt';
import { useAuth } from '../context/AuthContext';
import {
  addAnonymousMessage,
  addPhotoChallengeEntry,
  addPotluckItem,
  addSharedMediaLink,
  getPartyHubData,
  getQuizQuestions,
  removePotluckItem,
} from '../services/partyHubService';

const TABS = [
  { id: 'potluck', label: 'Potluck Planner', icon: Utensils },
  { id: 'quiz', label: 'Christmas Quiz', icon: HelpCircle },
  { id: 'photos', label: 'Photo Challenge', icon: Camera },
  { id: 'media', label: 'Shared Media Room', icon: Music },
  { id: 'messages', label: 'Anonymous Wall', icon: MessageSquareHeart },
];

const PHOTO_PROMPTS = [
  'Coziest Mug & Holiday Sweater',
  'Twinkle Lights Corner',
  'Holiday Baking Creation',
  'Snowy Window View',
];

export default function PartyHub() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('potluck');
  const [hub, setHub] = useState({
    potluck: [],
    photos: [],
    mediaLinks: [],
    anonymousMessages: [],
  });
  const [status, setStatus] = useState({ type: '', message: '' });

  // Potluck state
  const [potItem, setPotItem] = useState('');
  const [potCat, setPotCat] = useState('Appetizer');

  // Quiz state
  const questions = getQuizQuestions();
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  // Photo state
  const [photoChallenge, setPhotoChallenge] = useState(PHOTO_PROMPTS[0]);
  const [photoCaption, setPhotoCaption] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');

  // Media state
  const [mediaType, setMediaType] = useState('Music Playlist');
  const [mediaTitle, setMediaTitle] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');

  // Anonymous wall state
  const [anonText, setAnonText] = useState('');
  const [anonTag, setAnonTag] = useState('Festive Cheer');

  useEffect(() => {
    getPartyHubData().then(setHub);
  }, []);

  function switchTab(id) {
    setStatus({ type: '', message: '' });
    setActiveTab(id);
  }

  async function handlePotluckSubmit(e) {
    e.preventDefault();
    setStatus({ type: '', message: '' });
    try {
      const potluck = await addPotluckItem({
        item: potItem,
        category: potCat,
        userId: user.id,
        userName: user.name,
      });
      setHub((prev) => ({ ...prev, potluck }));
      setPotItem('');
      setStatus({ type: 'success', message: 'Added to the virtual potluck table!' });
    } catch (err) {
      setStatus({ type: 'error', message: err.message });
    }
  }

  async function handleRemovePotluck(itemId) {
    const potluck = await removePotluckItem(itemId, user.id);
    setHub((prev) => ({ ...prev, potluck }));
  }

  function handleAnswerQuiz(optionIndex) {
    if (selectedOption !== null) return;
    setSelectedOption(optionIndex);
    if (optionIndex === questions[quizIndex].correctIndex) {
      setScore((prev) => prev + 1);
    }
  }

  function handleNextQuestion() {
    if (quizIndex + 1 < questions.length) {
      setQuizIndex((prev) => prev + 1);
      setSelectedOption(null);
    } else {
      setQuizFinished(true);
    }
  }

  function handleRestartQuiz() {
    setQuizIndex(0);
    setSelectedOption(null);
    setScore(0);
    setQuizFinished(false);
  }

  function handleLocalImageUpload(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  async function handlePhotoSubmit(e) {
    e.preventDefault();
    setStatus({ type: '', message: '' });
    try {
      const photos = await addPhotoChallengeEntry({
        challenge: photoChallenge,
        caption: photoCaption,
        imageUrl: photoUrl,
        submittedBy: user.name,
      });
      setHub((prev) => ({ ...prev, photos }));
      setPhotoCaption('');
      setPhotoUrl('');
      setStatus({ type: 'success', message: 'Photo added to the holiday gallery!' });
    } catch (err) {
      setStatus({ type: 'error', message: err.message });
    }
  }

  async function handleMediaSubmit(e) {
    e.preventDefault();
    setStatus({ type: '', message: '' });
    try {
      const mediaLinks = await addSharedMediaLink({
        type: mediaType,
        title: mediaTitle,
        url: mediaUrl,
        sharedBy: user.name,
      });
      setHub((prev) => ({ ...prev, mediaLinks }));
      setMediaTitle('');
      setMediaUrl('');
      setStatus({ type: 'success', message: 'Shared link posted to the Media Room!' });
    } catch (err) {
      setStatus({ type: 'error', message: err.message });
    }
  }

  async function handleAnonSubmit(e) {
    e.preventDefault();
    setStatus({ type: '', message: '' });
    try {
      const anonymousMessages = await addAnonymousMessage({
        text: anonText,
        tag: anonTag,
      });
      setHub((prev) => ({ ...prev, anonymousMessages }));
      setAnonText('');
      setStatus({ type: 'success', message: 'Anonymous message pinned to the Christmas wall!' });
    } catch (err) {
      setStatus({ type: 'error', message: err.message });
    }
  }

  const currentQuestion = questions[quizIndex];

  return (
    <section className="page-section">
      <div className="container">
        <div className="page-header-row">
          <div>
            <span className="pill pill-red">
              <PartyPopper size={14} />
              Virtual Celebration
            </span>
            <h1 style={{ marginTop: '0.5rem', marginBottom: '0.35rem' }}>Christmas Party Hub</h1>
            <p className="muted-copy">
              Plan your virtual feast, test your holiday trivia, share festive photos, and leave
              anonymous notes across distances.
            </p>
          </div>
          <div className="hub-festive-duo" aria-hidden="true">
            <ChristmasTreeArt size={64} />
            <ReindeerArt size={64} />
          </div>
        </div>

        <div className="hub-tabs" role="tablist" aria-label="Party Hub activities">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                className={`hub-tab-btn ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => switchTab(tab.id)}
              >
                <Icon size={16} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {status.message && (
          <div
            className={`alert ${status.type === 'error' ? 'alert-error' : 'alert-success'}`}
            role="status"
          >
            {status.type === 'error' ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
            <span>{status.message}</span>
          </div>
        )}

        {/* A. Potluck Planner */}
        {activeTab === 'potluck' && (
          <div className="two-col-grid">
            <div className="card">
              <h2 style={{ fontSize: '1.25rem', marginBottom: '0.4rem' }}>Bring a Dish or Drink</h2>
              <p className="muted-copy" style={{ fontSize: '0.9rem', marginBottom: '1rem' }}>
                Duplicate items are automatically prevented so everyone brings something unique!
              </p>

              <form onSubmit={handlePotluckSubmit} className="form-stack">
                <div className="form-field">
                  <label htmlFor="pot-item">Food or drink item</label>
                  <input
                    id="pot-item"
                    type="text"
                    placeholder="e.g., Peppermint Hot Chocolate"
                    value={potItem}
                    onChange={(e) => setPotItem(e.target.value)}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="pot-cat">Category</label>
                  <select
                    id="pot-cat"
                    value={potCat}
                    onChange={(e) => setPotCat(e.target.value)}
                  >
                    <option value="Appetizer">Appetizer</option>
                    <option value="Main Dish">Main Dish</option>
                    <option value="Dessert">Dessert</option>
                    <option value="Drinks">Drinks</option>
                    <option value="Snacks">Snacks</option>
                  </select>
                </div>

                <Button type="submit" variant="primary">
                  Add to Potluck
                </Button>
              </form>
            </div>

            <div className="card">
              <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>
                Potluck Menu ({hub.potluck.length})
              </h2>
              <div className="participant-list">
                {hub.potluck.map((entry) => (
                  <div key={entry.id} className="participant-row">
                    <div style={{ flex: 1 }}>
                      <strong>{entry.item}</strong>
                      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginTop: '0.2rem' }}>
                        <span className="pill pill-gold" style={{ fontSize: '0.72rem', padding: '0.15rem 0.5rem' }}>
                          {entry.category}
                        </span>
                        <small style={{ color: 'var(--color-text-muted)' }}>
                          Brought by {entry.broughtByName}
                        </small>
                      </div>
                    </div>
                    {entry.broughtById === user.id && (
                      <button
                        type="button"
                        className="icon-copy-btn"
                        onClick={() => handleRemovePotluck(entry.id)}
                        aria-label={`Remove ${entry.item}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* B. Christmas Quiz */}
        {activeTab === 'quiz' && (
          <div className="card" style={{ maxWidth: '680px', margin: '0 auto' }}>
            {quizFinished ? (
              <div style={{ textAlign: 'center', padding: '1rem 0' }}>
                <span className="pill pill-gold" style={{ marginBottom: '0.75rem' }}>
                  Quiz Complete
                </span>
                <h2>
                  You scored {score} out of {questions.length}!
                </h2>
                <p className="muted-copy" style={{ marginBottom: '1.5rem' }}>
                  {score >= 4
                    ? 'Certified North Pole Trivia Champion!'
                    : 'Great holiday spirit—play again anytime!'}
                </p>
                <Button type="button" variant="primary" onClick={handleRestartQuiz}>
                  <RotateCcw size={16} />
                  Restart Quiz
                </Button>
              </div>
            ) : (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <span className="pill pill-forest">
                    Question {quizIndex + 1} of {questions.length}
                  </span>
                  <span className="pill pill-gold">Score: {score}</span>
                </div>

                <h2 style={{ fontSize: '1.3rem', marginBottom: '1.25rem' }}>
                  {currentQuestion.question}
                </h2>

                <div className="quiz-options">
                  {currentQuestion.options.map((opt, idx) => {
                    const isPicked = selectedOption === idx;
                    const isCorrect = idx === currentQuestion.correctIndex;
                    let stateClass = '';
                    if (selectedOption !== null) {
                      if (isCorrect) stateClass = 'correct';
                      else if (isPicked) stateClass = 'wrong';
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        className={`quiz-option-btn ${stateClass}`}
                        onClick={() => handleAnswerQuiz(idx)}
                        disabled={selectedOption !== null}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {selectedOption !== null && (
                  <div style={{ marginTop: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                    <strong
                      style={{
                        color:
                          selectedOption === currentQuestion.correctIndex
                            ? 'var(--color-forest)'
                            : 'var(--color-red)',
                      }}
                    >
                      {selectedOption === currentQuestion.correctIndex
                        ? 'Correct! +1 festive point!'
                        : `Not quite — the answer is "${currentQuestion.options[currentQuestion.correctIndex]}".`}
                    </strong>
                    <Button type="button" variant="primary" onClick={handleNextQuestion}>
                      {quizIndex + 1 < questions.length ? 'Next Question' : 'See Final Score'}
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* C. Photo Challenge */}
        {activeTab === 'photos' && (
          <div className="wishlist-layout">
            <div className="card">
              <h2 style={{ fontSize: '1.25rem', marginBottom: '0.4rem' }}>
                Submit a Festive Photo
              </h2>
              <p className="muted-copy" style={{ fontSize: '0.88rem', marginBottom: '1rem' }}>
                Use an image URL or upload a local preview (S3 storage can be wired later).
              </p>

              <form onSubmit={handlePhotoSubmit} className="form-stack">
                <div className="form-field">
                  <label htmlFor="ph-prompt">Photo Challenge</label>
                  <select
                    id="ph-prompt"
                    value={photoChallenge}
                    onChange={(e) => setPhotoChallenge(e.target.value)}
                  >
                    {PHOTO_PROMPTS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label htmlFor="ph-caption">Caption</label>
                  <input
                    id="ph-caption"
                    type="text"
                    placeholder="Hot cocoa ready in Chicago!"
                    value={photoCaption}
                    onChange={(e) => setPhotoCaption(e.target.value)}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="ph-url">Image URL</label>
                  <input
                    id="ph-url"
                    type="url"
                    placeholder="https://images.unsplash.com/..."
                    value={photoUrl}
                    onChange={(e) => setPhotoUrl(e.target.value)}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="ph-file">Or choose local image preview</label>
                  <input
                    id="ph-file"
                    type="file"
                    accept="image/*"
                    onChange={handleLocalImageUpload}
                  />
                </div>

                <Button type="submit" variant="primary">
                  Post to Gallery
                </Button>
              </form>
            </div>

            <div className="photo-gallery-grid">
              {hub.photos.map((photo) => (
                <article key={photo.id} className="card photo-card">
                  <img src={photo.imageUrl} alt={photo.caption} className="photo-thumb" />
                  <div style={{ padding: '1rem' }}>
                    <span className="pill pill-gold" style={{ fontSize: '0.72rem', marginBottom: '0.45rem' }}>
                      {photo.challenge}
                    </span>
                    <p style={{ margin: '0.25rem 0', fontWeight: 600 }}>{photo.caption}</p>
                    <small className="muted-copy">Shared by {photo.submittedBy}</small>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* D. Shared Media Room */}
        {activeTab === 'media' && (
          <div className="two-col-grid">
            <div className="card">
              <h2 style={{ fontSize: '1.25rem', marginBottom: '0.4rem' }}>
                Share a Song, Playlist, or Movie
              </h2>
              <p className="muted-copy" style={{ fontSize: '0.88rem', marginBottom: '1rem' }}>
                A shared collection of holiday music &amp; movie links for everyone in the group to
                enjoy.
              </p>

              <form onSubmit={handleMediaSubmit} className="form-stack">
                <div className="form-field">
                  <label htmlFor="med-type">Media type</label>
                  <select
                    id="med-type"
                    value={mediaType}
                    onChange={(e) => setMediaType(e.target.value)}
                  >
                    <option value="Music Playlist">Music Playlist</option>
                    <option value="Movie Pick">Movie Pick</option>
                    <option value="Video Clip">Video Clip</option>
                  </select>
                </div>

                <div className="form-field">
                  <label htmlFor="med-title">Title</label>
                  <input
                    id="med-title"
                    type="text"
                    placeholder="e.g., Lo-Fi Christmas Fireplace Beats"
                    value={mediaTitle}
                    onChange={(e) => setMediaTitle(e.target.value)}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="med-url">Link (https://...)</label>
                  <input
                    id="med-url"
                    type="url"
                    placeholder="https://open.spotify.com/..."
                    value={mediaUrl}
                    onChange={(e) => setMediaUrl(e.target.value)}
                  />
                </div>

                <Button type="submit" variant="primary">
                  Share Link
                </Button>
              </form>
            </div>

            <div className="card">
              <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>
                Shared Collection ({hub.mediaLinks.length})
              </h2>
              <div className="participant-list">
                {hub.mediaLinks.map((item) => (
                  <div key={item.id} className="participant-row">
                    <div style={{ flex: 1 }}>
                      <span className="pill pill-forest" style={{ fontSize: '0.72rem', marginBottom: '0.25rem' }}>
                        {item.type}
                      </span>
                      <strong style={{ display: 'block' }}>{item.title}</strong>
                      <small className="muted-copy">Shared by {item.sharedBy}</small>
                    </div>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="wishlist-ext-link"
                    >
                      <ExternalLink size={15} />
                      Open
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* E. Anonymous Messages */}
        {activeTab === 'messages' && (
          <div className="two-col-grid">
            <div className="card">
              <h2 style={{ fontSize: '1.25rem', marginBottom: '0.4rem' }}>
                Post an Anonymous Note
              </h2>
              <p className="muted-copy" style={{ fontSize: '0.88rem', marginBottom: '1rem' }}>
                Leave holiday cheer, a funny clue, or a warm note—your name is kept hidden on the
                message wall.
              </p>

              <form onSubmit={handleAnonSubmit} className="form-stack">
                <div className="form-field">
                  <label htmlFor="anon-tag">Note tag</label>
                  <select
                    id="anon-tag"
                    value={anonTag}
                    onChange={(e) => setAnonTag(e.target.value)}
                  >
                    <option value="Festive Cheer">Festive Cheer</option>
                    <option value="Secret Hint">Secret Hint</option>
                    <option value="Thank You">Thank You</option>
                  </select>
                </div>

                <div className="form-field">
                  <label htmlFor="anon-text">Your anonymous message</label>
                  <textarea
                    id="anon-text"
                    rows={3}
                    placeholder="Wishing everyone warm cocoa and cozy sweaters!"
                    value={anonText}
                    onChange={(e) => setAnonText(e.target.value)}
                  />
                </div>

                <Button type="submit" variant="accent">
                  Pin Anonymous Note
                </Button>
              </form>
            </div>

            <div className="anon-wall-grid">
              {hub.anonymousMessages.map((msg) => (
                <article key={msg.id} className="card anon-note-card">
                  <span className="pill pill-red" style={{ fontSize: '0.72rem', marginBottom: '0.6rem' }}>
                    {msg.tag}
                  </span>
                  <p style={{ margin: '0 0 0.65rem', fontWeight: 500 }}>&ldquo;{msg.text}&rdquo;</p>
                  <small className="muted-copy">— Anonymous Elf</small>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
