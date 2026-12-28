import styles from './Hero.module.css'

export default function Hero({ totalCleared, totalAvailable, onStart }) {
  const pct = (totalCleared / totalAvailable) * 100

  return (
    <section className={styles.hero}>
      <div className={styles.copy}>
      <span className={styles.tag}>UK TIGER × tenhurdles.com</span>
      <h1 className={styles.title}>
        <span className={styles.kicker}>GRAMMAR, ONE HURDLE AT A TIME</span>
        10 hurdles<span className={styles.accent}>.</span>
      </h1>
      <p className={styles.brand}>by UK TIGER 영어코치</p>
      <p className={styles.tagline}>암기가 아니다. 넘어라.</p>
      <p className={styles.desc}>
        영어 문법은 외우는 지식이 아닙니다.<br />
        문장을 작동시키는 매뉴얼입니다.<br />
        10개의 허들을 넘으면 문장이 보이기 시작합니다.
      </p>
      <div className={styles.progressWrap}>
        <div className={styles.progressLabel}>
          <span>공개된 허들 진행률</span>
          <span>{totalCleared} / {totalAvailable} 완료</span>
        </div>
        <div className={styles.progressBg}>
          <div className={styles.progressFill} style={{ width: pct + '%' }} />
        </div>
      </div>
      <button className={styles.startBtn} onClick={onStart}>
        {totalCleared === totalAvailable ? '허들 01 복습하기 →' : totalCleared === 0 ? '첫 번째 허들 넘기 →' : '이어서 넘기 →'}
      </button>
      </div>
      <div className={styles.tilePanel} aria-hidden="true">
        <div className={styles.panelTop}><span>UK TIGER</span><span>GRAMMAR / 01—10</span></div>
        <div className={styles.tileWord}>문장은 딱 두 종류다</div>
        <div className={styles.formulas}>
          <div><b>BE 동사</b> ~이다<strong>S = C</strong></div>
          <div><b>DO 동사</b> ~하다<strong>S → O</strong></div>
        </div>
      </div>
    </section>
  )
}
