import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { Link } from 'react-router-dom';
import styles from './Leaderboard.module.css'; // Import the new CSS module

const Leaderboard = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      const usersRef = collection(db, 'users');
      const q = query(usersRef, orderBy('credits', 'desc'), limit(10));
      const querySnapshot = await getDocs(q);
      
      const userList = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      setUsers(userList);
      setLoading(false);
    };

    fetchUsers();
  }, []);

  // Helper function to get medal icons for top 3
  const getRankContent = (index) => {
    if (index === 0) return '🥇';
    if (index === 1) return '🥈';
    if (index === 2) return '🥉';
    return `${index + 1}.`;
  };

  if (loading) {
    return <div className={styles.page}>Loading Leaderboard...</div>;
  }

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <h1 className={styles.title}>Top Reporters</h1>
        <ol className={styles.list}>
          {users.map((user, index) => (
            <li key={user.id} className={styles.listItem}>
              <span className={styles.rank}>{getRankContent(index)}</span>
              <span className={styles.name}>{user.userDisplayName || 'Anonymous User'}</span>
              <span className={styles.credits}>{user.credits || 0} Credits</span>
            </li>
          ))}
        </ol>
        <Link to="/dashboard" className={styles.backLink}>Back to Dashboard</Link>
      </div>
    </div>
  );
};

export default Leaderboard;