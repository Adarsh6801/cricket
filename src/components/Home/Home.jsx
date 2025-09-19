import styles from './Home.module.css';

function Home({ goToGame }) {
  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h1 className={styles.title}>⚡ CLASSIC GAMES ARENA ⚡</h1>
        <p className={styles.subtitle}>Choose your battle and prove your skills!</p>
        <div className={styles.gameOptions}>
          <div className={styles.gameCard} onClick={() => goToGame('cricket')}>
            <h2 className={styles.gameIcon}>🏏</h2>
            <h3 className={styles.gameTitle}>HAND CRICKET</h3>
            <p className={styles.gameDescription}>
              Classic hand cricket with intelligent AI opponent. Choose your overs and dominate the pitch!
            </p>
            <button className={styles.primaryButton} onClick={() => goToGame('cricket')}>
              Play Cricket
            </button>
          </div>
          <div className={styles.gameCard} onClick={() => goToGame('sps')}>
            <h2 className={styles.gameIcon}>✂️</h2>
            <h3 className={styles.gameTitle}>STONE PAPER SCISSORS</h3>
            <p className={styles.gameDescription}>
              The timeless classic with pattern-learning AI. Best of 5 rounds wins!
            </p>
            <button className={styles.primaryButton} onClick={() => goToGame('sps')}>
              Play SPS
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;