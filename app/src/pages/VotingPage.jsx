import React, { useState, useEffect } from 'react';
import { User, Vote, LogOut, CheckCircle, Clock, Loader } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../hooks/useToast';
import { doc, getDoc, updateDoc, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';

const candidates = [
  {
    id: 'rangga',
    name: 'Rangga',
    slogan: 'Bersama Membangun PMR yang Lebih Baik',
    vision: 'Menjadikan PMR sebagai organisasi yang solid, profesional, dan bermanfaat bagi sekolah',
    mission: [
      'Meningkatkan kualitas pelatihan anggota PMR',
      'Mengadakan kegiatan sosial secara rutin',
      'Mempererat hubungan antar anggota PMR',
      'Meningkatkan partisipasi dalam kegiatan sekolah'
    ],
    avatar: '👨\u200d⚕️'
  },
  {
    id: 'ghazi',
    name: 'Ghazi',
    slogan: 'Inovasi dan Dedikasi untuk PMR Masa Depan',
    vision: 'Menciptakan PMR yang inovatif, aktif, dan memberikan dampak positif bagi lingkungan sekolah',
    mission: [
      'Mengembangkan program pelatihan modern',
      'Menjalin kerjasama dengan instansi kesehatan',
      'Meningkatkan awareness kesehatan di sekolah',
      'Membangun sistem organisasi yang efektif'
    ],
    avatar: '👨\u200d🎓'
  }
];

function VotingPage() {
  const { currentUser, logout } = useAuth();
  const { showToast } = useToast();
  const [hasVoted, setHasVoted] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [userVote, setUserVote] = useState(null);

  useEffect(() => {
    checkVotingStatus();
  }, [currentUser]);

  async function checkVotingStatus() {
    try {
      if (currentUser) {
        const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
        if (userDoc.exists()) {
          const userData = userDoc.data();
          setHasVoted(userData.hasVoted || false);
          setUserVote(userData.votedFor || null);
        }
      }
    } catch (error) {
      console.error('Error checking voting status:', error);
      showToast('Gagal memeriksa status voting', 'error');
    } finally {
      setLoading(false);
    }
  }

  async function handleVote() {
    if (!selectedCandidate) {
      showToast('Silakan pilih kandidat terlebih dahulu', 'error');
      return;
    }

    try {
      setSubmitting(true);

      // Update user document
      await updateDoc(doc(db, 'users', currentUser.uid), {
        hasVoted: true,
        votedFor: selectedCandidate,
        votedAt: serverTimestamp()
      });

      // Add vote to votes collection
      await addDoc(collection(db, 'votes'), {
        userId: currentUser.uid,
        userEmail: currentUser.email,
        userName: currentUser.displayName || 'Unknown',
        candidateId: selectedCandidate,
        timestamp: serverTimestamp()
      });

      setHasVoted(true);
      setUserVote(selectedCandidate);
      showToast('Suara Anda berhasil disimpan!', 'success');
    } catch (error) {
      console.error('Error submitting vote:', error);
      showToast('Terjadi kesalahan saat menyimpan suara', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="voting-page">
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          height: '100vh',
          flexDirection: 'column',
          gap: '16px'
        }}>
          <Loader size={48} className="animate-spin" style={{ color: '#dc2626' }} />
          <p style={{ color: '#6b7280' }}>Memuat halaman voting...</p>
        </div>
      </div>
    );
  }

  if (hasVoted) {
    const votedCandidate = candidates.find(c => c.id === userVote);
    
    return (
      <div className="voting-page">
        {/* Header */}
        <div className="page-header">
          <div className="user-info">
            <div className="user-avatar">
              <User size={24} />
            </div>
            <div className="user-details">
              <h2>{currentUser.displayName || currentUser.email}</h2>
              <p>{currentUser.email}</p>
            </div>
          </div>
          <button onClick={logout} className="logout-button">
            <LogOut size={20} />
            Keluar
          </button>
        </div>

        {/* Thank You Content */}
        <div className="thank-you-content">
          <div className="thank-you-card">
            <div className="success-icon">
              <CheckCircle size={40} />
            </div>
            <h1>Terima Kasih!</h1>
            <p>Suara Anda telah berhasil disimpan untuk pemilihan Ketua PMR</p>
            
            {votedCandidate && (
              <div className="voted-for-card">
                <h3>Pilihan Anda:</h3>
                <div className="voted-candidate">
                  <div className="voted-avatar">{votedCandidate.avatar}</div>
                  <div className="voted-details">
                    <h4>{votedCandidate.name}</h4>
                    <p>{votedCandidate.slogan}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="results-notice">
              <Clock size={20} />
              <span>Hasil pemilihan akan diumumkan setelah periode voting berakhir</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="voting-page">
      {/* Header */}
      <div className="page-header">
        <div className="user-info">
          <div className="user-avatar">
            <User size={24} />
          </div>
          <div className="user-details">
            <h2>{currentUser.displayName || currentUser.email}</h2>
            <p>{currentUser.email}</p>
          </div>
        </div>
        <button onClick={logout} className="logout-button">
          <LogOut size={20} />
          Keluar
        </button>
      </div>

      {/* Title */}
      <div className="voting-title">
        <h1>Pemilihan Ketua PMR</h1>
        <p>SMA IT Abu Bakar Boarding School Kulon Progo</p>
        <div className="voting-notice">
          <Vote size={20} />
          <span>Pilih salah satu kandidat di bawah ini</span>
        </div>
      </div>

      {/* Candidates */}
      <div className="candidates-grid">
        {candidates.map((candidate) => (
          <div
            key={candidate.id}
            className={`candidate-card ${selectedCandidate === candidate.id ? 'selected' : ''}`}
            onClick={() => setSelectedCandidate(candidate.id)}
          >
            <div className={`candidate-header ${candidate.id}`}>
              <div className="candidate-avatar">{candidate.avatar}</div>
              <h3>{candidate.name}</h3>
              <p className="candidate-slogan">{candidate.slogan}</p>
            </div>
            
            <div className="candidate-body">
              <div className="candidate-vision">
                <h4>Visi:</h4>
                <p>{candidate.vision}</p>
              </div>
              
              <div className="candidate-mission">
                <h4>Misi:</h4>
                <ul>
                  {candidate.mission.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>

            {selectedCandidate === candidate.id && (
              <div className="candidate-footer">
                <div className="selection-indicator">
                  <CheckCircle size={20} />
                  <span>Kandidat Terpilih</span>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Vote Button */}
      <div className="vote-section">
        <button
          onClick={handleVote}
          disabled={!selectedCandidate || submitting}
          className="vote-button"
        >
          {submitting ? (
            <>
              <Loader size={20} className="animate-spin" />
              Menyimpan Suara...
            </>
          ) : (
            <>
              <Vote size={20} />
              Kirim Suara
            </>
          )}
        </button>
        
        {!selectedCandidate && (
          <p className="vote-hint">Pilih kandidat untuk mengaktifkan tombol vote</p>
        )}
      </div>
    </div>
  );
}

export default VotingPage;