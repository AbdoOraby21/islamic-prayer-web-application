import { useState } from 'react'
import { lessons, prayerRakaatTable, quizQuestions } from '../../../core/content/index.ts'
import { toArabicDigits } from '../../../core/prayer.ts'
import { Chevron } from '../components/Icons.tsx'

type Lesson = {
  id: string
  title: string
  description?: string
  steps?: { title: string; desc: string; detail?: string }[]
}

export function LearnScreen() {
  const [open, setOpen] = useState<string | null>((lessons as Lesson[])[1]?.id ?? null)

  return (
    <div className="screen">
      <div className="screen__head">
        <h1 className="screen__title">تعلّم الصلاة</h1>
        <p className="screen__note">الركعات، والوضوء، وأركان الصلاة خطوة بخطوة</p>
      </div>

      <div className="bands">
        <div className="band">
          <div className="band__head">
            <h2 className="band__title">عدد الركعات</h2>
            <span className="band__meta">فرض وسنة</span>
          </div>
          <table className="rakaat">
            <thead>
              <tr>
                <th>الصلاة</th>
                <th>الفرض</th>
                <th>السنة قبل</th>
                <th>السنة بعد</th>
              </tr>
            </thead>
            <tbody>
              {prayerRakaatTable.map(r => (
                <tr key={r.name}>
                  <td>{r.name}</td>
                  <td>{toArabicDigits(r.fard)}</td>
                  <td>{toArabicDigits(r.sunnaBefore)}</td>
                  <td>{toArabicDigits(r.sunnaAfter)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="notice" style={{ marginTop: 18 }}>
            السنن الرواتب اثنتا عشرة ركعة: أربع قبل الظهر، وركعتان بعده، وركعتان بعد المغرب، وركعتان
            بعد العشاء، وركعتان قبل الفجر.
          </div>
        </div>

        <div className="band">
          <div className="band__head">
            <h2 className="band__title">الخطوات</h2>
            <span className="band__meta">{toArabicDigits((lessons as Lesson[]).length)} دروس</span>
          </div>

          {(lessons as Lesson[]).map(lesson => {
            const isOpen = open === lesson.id
            return (
              <div key={lesson.id} className="lesson">
                <button className="lesson__head" onClick={() => setOpen(isOpen ? null : lesson.id)}>
                  <span style={{ display: 'flex', flexDirection: 'column', gap: 2, textAlign: 'start' }}>
                    <span className="lesson__title">{lesson.title}</span>
                    {lesson.description && <span className="muted" style={{ fontSize: 11.5 }}>{lesson.description}</span>}
                  </span>
                  <Chevron size={16} style={{ transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform .2s' }} />
                </button>
                {isOpen && (
                  <div className="lesson__body">
                    {lesson.steps && lesson.steps.length > 0 ? (
                      lesson.steps.map((s, i) => (
                        <div key={i} className="lesson__step">
                          <span className="n num">{toArabicDigits(i + 1)}</span>
                          <span>
                            <b style={{ fontWeight: 500 }}>{s.title}</b>
                            {s.desc ? ` — ${s.desc}` : ''}
                            {s.detail && (
                              <span className="muted" style={{ display: 'block', fontSize: 11.5 }}>
                                {s.detail}
                              </span>
                            )}
                          </span>
                        </div>
                      ))
                    ) : (
                      <p className="muted" style={{ fontSize: 12 }}>
                        التفاصيل في جدول الركعات.
                      </p>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      <Quiz />
    </div>
  )
}

function Quiz() {
  const [round, setRound] = useState(0)
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [best, setBest] = useState(() => {
    try {
      return Number(localStorage.getItem('zikr.quiz.best') ?? '0')
    } catch {
      return 0
    }
  })

  const questions = useState(() => [...quizQuestions].sort(() => Math.random() - 0.5).slice(0, 10))[0]
  const q = questions[index]
  const finished = index >= questions.length

  const choose = (i: number) => {
    if (picked !== null) return
    setPicked(i)
    if (i === q.correct) setScore(s => s + 1)
    window.setTimeout(() => {
      setPicked(null)
      setIndex(n => n + 1)
    }, 750)
  }

  const restart = () => {
    const finalScore = score
    if (finalScore > best) {
      setBest(finalScore)
      try {
        localStorage.setItem('zikr.quiz.best', String(finalScore))
      } catch {
        /* ignore */
      }
    }
    setRound(r => r + 1)
    setIndex(0)
    setScore(0)
    setPicked(null)
  }

  return (
    <section style={{ marginTop: 44 }}>
      <div className="band__head" style={{ marginBottom: 18 }}>
        <h2 className="band__title">مسابقة سريعة</h2>
        <span className="band__meta">
          أفضل نتيجة {toArabicDigits(best)} / {toArabicDigits(10)}
        </span>
      </div>

      <div className="quiz">
        {finished ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'flex-start' }}>
            <p className="quiz__q" style={{ marginBottom: 0 }}>
              نتيجتك {toArabicDigits(score)} من {toArabicDigits(10)}
            </p>
            <p className="muted" style={{ fontSize: 13 }}>
              {score >= 8 ? 'ما شاء الله، علم نافع.' : score >= 5 ? 'جيد، والمراجعة خير.' : 'لا بأس، أعد المحاولة.'}
            </p>
            <button className="btn btn--solid" onClick={restart}>
              جولة جديدة
            </button>
          </div>
        ) : (
          <>
            <p className="quiz__q">{q.q}</p>
            <div className="quiz__opts">
              {q.options.map((opt, i) => {
                const state =
                  picked === null ? '' : i === q.correct ? ' is-right' : i === picked ? ' is-wrong' : ''
                return (
                  <button key={i} className={`quiz__opt${state}`} onClick={() => choose(i)}>
                    <span className="k num">{toArabicDigits(i + 1)}</span>
                    <span>{opt}</span>
                  </button>
                )
              })}
            </div>
            <div className="quiz__foot">
              <span>
                سؤال {toArabicDigits(index + 1)} من {toArabicDigits(questions.length)} · جولة {toArabicDigits(round + 1)}
              </span>
              <span className="num">النتيجة {toArabicDigits(score)}</span>
            </div>
          </>
        )}
      </div>
    </section>
  )
}
