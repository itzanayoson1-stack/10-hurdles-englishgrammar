import { useEffect, useRef, useState } from 'react'
import styles from './Hurdle01Intro.module.css'

export default function Hurdle01Intro() {
  const stageRef = useRef(null)
  const [choice, setChoice] = useState(null)
  const [run, setRun] = useState(0)
  const replay = () => setRun(n => n + 1)
  useEffect(() => {
    if (!('IntersectionObserver' in window)) { replay(); return }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        setRun(n => n || 1)
        observer.disconnect()
      }
    }, { threshold: .25 })
    observer.observe(stageRef.current)
    return () => observer.disconnect()
  }, [])
  const choose = index => {
    if (choice !== 1) setChoice(index)
  }

  return (
    <section className={styles.wrap} aria-label="BE와 일반동사 문장 구조 비교">
      <div className={styles.head}>
        <div>
          <span className={styles.kicker}>문장에서 직접 확인하기</span>
          <h3>무엇이 S를 이어주고, 무엇이 움직이는가?</h3>
        </div>
        <button type="button" className={styles.replay} onClick={replay}>↺ 표시 다시 보기</button>
      </div>

      <div ref={stageRef}><div key={run} className={styles.stage} data-playing={run > 0}>
        <div className={styles.card}>
          <span className={styles.caption}>S를 설명한다</span>
          <p className={styles.sentence}>
            <span>The door</span>{' '}
            <span>is</span>{' '}
            <span>open.</span>
          </p>
          <p className={styles.meaning}>문이 열려 있다.</p>
          <p className={styles.note}><strong>S = C</strong></p>
        </div>
        <div className={styles.card}>
          <span className={styles.caption}>행위가 대상으로 이어진다</span>
          <p className={styles.sentence}>
            <span>The guard</span>{' '}
            <span>opens</span>{' '}
            <span>the door.</span>
          </p>
          <p className={styles.meaning}>경비원이 문을 연다.</p>
          <p className={styles.note}><strong>S → O</strong></p>
        </div>
      </div></div>

      <div className={styles.tryArea}>
        <span className={styles.kicker}>이제 직접 찾아보세요</span>
        <p className={styles.question}>다음 문장의 중심 동사는 무엇인가요?</p>
        <div className={styles.choices} role="group" aria-label="The manager approved the plan의 중심 동사 선택">
          {['The manager', 'approved', 'the plan.'].map((part, i) => (
            <button key={part} type="button"
              className={choice === i ? styles.chosen : ''}
              aria-pressed={choice === i} onClick={() => choose(i)}>{part}</button>
          ))}
        </div>
        <p className={styles.feedback} role="status">
          {choice === 1 ? '맞습니다. approved가 중심 동사이고, the plan은 승인의 대상입니다.'
            : choice === null ? '단어를 눌러 확인해 보세요.'
              : '누가 무엇을 했는지 알려주는 말을 찾아보세요.'}
        </p>
      </div>
      <p className={styles.scope}>BE / DO는 문장을 처음 읽을 때 쓰는 출발점입니다.</p>
    </section>
  )
}
