import { useState, useEffect } from 'react';
import { speakCommentary } from '../../utils/commentary';
import { formatRelativeTime } from '../../utils/timeFormatter';
import styles from './Toast.module.css';

function Toast({ latestCommentary, log, toggleLog }) {
  const [showToast, setShowToast] = useState(false);

  useEffect(() => {
    if (latestCommentary) {
      setShowToast(true);
      const timer = setTimeout(() => {
        setShowToast(false);
      }, 3000); // Toast disappears after 3 seconds
      return () => clearTimeout(timer);
    }
  }, [latestCommentary]);

  const handleToastClick = () => {
    if (latestCommentary) {
      speakCommentary(latestCommentary.text);
      toggleLog();
    }
  };

  return (
    <div className={styles.toastContainer}>
      {showToast && latestCommentary && (
        <div className={styles.toast} onClick={handleToastClick}>
          <p>{latestCommentary.text}</p>
          <span className={styles.time}>{formatRelativeTime(latestCommentary.timestamp)}</span>
        </div>
      )}
    </div>
  );
}

export default Toast;