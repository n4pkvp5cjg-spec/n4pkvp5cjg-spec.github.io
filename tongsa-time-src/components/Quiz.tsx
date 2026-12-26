"use client";
import type { Quiz as Q } from "@/content/posts";
import { actions, useStore } from "@/lib/store";
import { Rich } from "./Rich";

export function Quiz({ id, quiz }: { id: string; quiz: Q }) {
  const picked = useStore().answers[id];
  const done = picked !== undefined;
  const ok = picked === quiz.answer;
  return (
    <div className="quiz">
      <ol>
        {quiz.options.map((o, i) => {
          const state = !done ? "" : i === quiz.answer ? "right" : i === picked ? "wrong" : "rest";
          return (
            <li key={i}>
              <button type="button" className={`opt ${state}`} disabled={done} onClick={() => actions.answer(id, i)}>
                <span className="num">{i + 1}
                  {state === "right" && <svg viewBox="0 0 40 40" aria-hidden="true"><path d="M27 5C15 1 4 10 5 22c1 11 15 16 25 10 9-6 8-22-6-27" /></svg>}
                  {state === "wrong" && <svg viewBox="0 0 40 40" aria-hidden="true"><path d="M32 6 8 34" /></svg>}
                </span>
                <span>{o}</span>
                {state === "right" && <span className="sr">정답</span>}
                {state === "wrong" && <span className="sr">내가 고른 오답</span>}
              </button>
            </li>
          );
        })}
      </ol>
      <div aria-live="polite">
        {done && (
          <div className="why">
            <b>{ok ? "맞았어요" : `정답은 ${quiz.answer + 1}번`}</b>
            <p><Rich>{quiz.why}</Rich></p>
            <button type="button" className="text-btn" onClick={() => actions.retry(id)}>다시 풀기</button>
          </div>
        )}
      </div>
    </div>
  );
}
