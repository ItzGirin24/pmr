import React, { useState, useEffect } from 'react';
import { BarChart3, Users, Vote, LogOut, RefreshCw, Download, Eye, EyeOff, Loader } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../hooks/useToast';
import { collection, getDocs, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';

function AdminDashboard() {
  const { currentUser, logout } = useAuth();
  const { showToast } = useToast();
  const [votes, setVotes] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showVoterDetails, setShowVoterDetails] = useState(false);

  useEffect(() => {
    fetchData();
    setupRealTimeListeners();
  }, []);

  async function fetchData() {
    try {
      setLoading(true);
      
      // Fetch votes
      const votesQuery = query(collection(db, 'votes'), orderBy('timestamp', 'desc'));
      const votesSnapshot = await getDocs(votesQuery);
      const votesData = votesSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setVotes(votesData);

      // Fetch users
      const usersSnapshot = await getDocs(collection(db, 'users'));
      const usersData = usersSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setUsers(usersData);

    } catch (error) {
      console.error('Error fetching data:', error);
      showToast('Gagal memuat data', 'error');
    } finally {
      setLoading(false);
    }
  }

  function setupRealTimeListeners() {
    // Real-time votes listener
    const votesQuery = query(collection(db, 'votes'), orderBy('timestamp', 'desc'));
    const unsubscribeVotes = onSnapshot(votesQuery, (snapshot) => {
      const votesData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setVotes(votesData);
    });

    // Real-time users listener
    const unsubscribeUsers = onSnapshot(collection(db, 'users'), (snapshot) => {
      const usersData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setUsers(usersData);
    });

    return () => {
      unsubscribeVotes();
      unsubscribeUsers();
    };
  }

  function getVotingStats() {
    const rangga = votes.filter(vote => vote.candidateId === 'rangga').length;
    const ghazi = votes.filter(vote => vote.candidateId === 'ghazi').length;
    const total = votes.length;
    const registeredUsers = users.length;
    const votedUsers = users.filter(user => user.hasVoted).length;

    return {
      rangga,
      ghazi,
      total,
      registeredUsers,
      votedUsers,
      turnout: registeredUsers > 0 ? ((votedUsers / registeredUsers) * 100).toFixed(1) : 0,
      ranggaPercentage: total > 0 ? ((rangga / total) * 100).toFixed(1) : 0,
      ghaziPercentage: total > 0 ? ((ghazi / total) * 100).toFixed(1) : 0
    };
  }

  function exportResults() {
    const stats = getVotingStats();
    const data = [
      ['HASIL PEMILIHAN KETUA PMR'],
      ['SMA IT Abu Bakar Boarding School Kulon Progo'],
      [''],
      ['Ringkasan Hasil:'],
      [`Rangga: ${stats.rangga} suara (${stats.ranggaPercentage}%)`],
      [`Ghazi: ${stats.ghazi} suara (${stats.ghaziPercentage}%)`],
      [`Total Suara: ${stats.total}`],
      [`Tingkat Partisipasi: ${stats.turnout}%`],
      [''],
      ['Detail Pemilih:'],
      ['Nama', 'Email', 'Pilihan', 'Waktu']
    ];

    votes.forEach(vote => {
      data.push([
        vote.userName || 'N/A',
        vote.userEmail || 'N/A',
        vote.candidateId === 'rangga' ? 'Rangga' : 'Ghazi',
        vote.timestamp ? new Date(vote.timestamp.seconds * 1000).toLocaleString('id-ID') : 'N/A'
      ]);
    });

    const csvContent = data.map(row => row.join(',')).join('\
');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `hasil-pemilihan-pmr-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showToast('Hasil berhasil diunduh', 'success');
  }

  const stats = getVotingStats();

  if (loading) {
    return (
      <div className="admin-page">
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          height: '100vh',
          flexDirection: 'column',
          gap: '16px'
        }}>
          <Loader size={48} className="animate-spin" style={{ color: '#3b82f6' }} />
          <p style={{ color: '#6b7280' }}>Memuat dashboard admin...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      {/* Header */}
      <div className="admin-header">
        <div className="admin-title">
          <h1>Dashboard Admin</h1>
          <p>Pemilihan Ketua PMR - SMA IT Abu Bakar Boarding School</p>
        </div>
        <div className="admin-actions">
          <button onClick={fetchData} className="refresh-button">
            <RefreshCw size={20} />
            Refresh
          </button>
          <button onClick={logout} className="logout-button">
            <LogOut size={20} />
            Keluar
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue">
            <Vote size={24} />
          </div>
          <div className="stat-info">
            <h3>{stats.total}</h3>
            <p>Total Suara</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">
            <Users size={24} />
          </div>
          <div className="stat-info">
            <h3>{stats.registeredUsers}</h3>
            <p>Pengguna Terdaftar</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon yellow">
            <BarChart3 size={24} />
          </div>
          <div className="stat-info">
            <h3>{stats.turnout}%</h3>
            <p>Tingkat Partisipasi</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon purple">
            <Vote size={24} />
          </div>
          <div className="stat-info">
            <h3>{stats.votedUsers}</h3>
            <p>Sudah Memilih</p>
          </div>
        </div>
      </div>

      {/* Voting Results */}
      <div className="results-grid">
        {/* Rangga */}
        <div className="result-card">
          <div className="result-header">
            <div className="candidate-avatar">👨\u200d⚕️</div>
            <h3>Rangga</h3>
          </div>
          <div className="result-stats">
            <div className="vote-count">
              <span>Jumlah Suara:</span>
              <strong>{stats.rangga}</strong>
            </div>
            <div className="progress-bar">
              <div 
                className="progress-fill blue"
                style={{ width: `${stats.ranggaPercentage}%` }}
              ></div>
            </div>
            <div className="percentage">
              <span>{stats.ranggaPercentage}%</span>
            </div>
          </div>
        </div>

        {/* Ghazi */}
        <div className="result-card">
          <div className="result-header">
            <div className="candidate-avatar">👨\u200d🎓</div>
            <h3>Ghazi</h3>
          </div>
          <div className="result-stats">
            <div className="vote-count">
              <span>Jumlah Suara:</span>
              <strong>{stats.ghazi}</strong>
            </div>
            <div className="progress-bar">
              <div 
                className="progress-fill red"
                style={{ width: `${stats.ghaziPercentage}%` }}
              ></div>
            </div>
            <div className="percentage">
              <span>{stats.ghaziPercentage}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="admin-tools">
        <h3>Aksi Admin</h3>
        <div className="tools-actions">
          <button
            onClick={() => setShowVoterDetails(!showVoterDetails)}
            className="tool-button"
          >
            {showVoterDetails ? <EyeOff size={20} /> : <Eye size={20} />}
            <span>{showVoterDetails ? 'Sembunyikan' : 'Tampilkan'} Detail</span>
          </button>
          <button onClick={exportResults} className="tool-button green">
            <Download size={20} />
            Export Hasil
          </button>
        </div>
      </div>

      {/* Voter Details */}
      {showVoterDetails && (
        <div className="voter-details">
          <h3>Detail Pemilih ({votes.length})</h3>
          <div className="table-container">
            {votes.length > 0 ? (
              <table>
                <thead>
                  <tr>
                    <th>Nama</th>
                    <th>Email</th>
                    <th>Pilihan</th>
                    <th>Waktu</th>
                  </tr>
                </thead>
                <tbody>
                  {votes.map((vote) => (
                    <tr key={vote.id}>
                      <td>{vote.userName || 'N/A'}</td>
                      <td>{vote.userEmail || 'N/A'}</td>
                      <td>
                        <span className={`candidate-badge ${vote.candidateId}`}>
                          {vote.candidateId === 'rangga' ? 'Rangga' : 'Ghazi'}
                        </span>
                      </td>
                      <td>
                        {vote.timestamp 
                          ? new Date(vote.timestamp.seconds * 1000).toLocaleString('id-ID')
                          : 'N/A'
                        }
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="no-votes">
                <Vote size={48} />
                <p>Belum ada suara yang masuk</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;