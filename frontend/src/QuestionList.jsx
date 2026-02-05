import { useEffect, useState } from "react";
import axios from "axios";
import { BlockMath } from "react-katex";

export default function QuestionList() {
  const [questions, setQuestions] = useState([]);

  useEffect(() => {
    axios.get("http://localhost:5000/questions")
      .then(res => setQuestions(res.data));
  }, []);

  return (
    <div>
      <h2>Exam Questions</h2>

      {questions.map(q => (
        <div key={q.id} style={{ marginBottom: 30 }}>
          <p>{q.question_text}</p>
          <BlockMath math={q.formula} />
        </div>
      ))}
    </div>
  );
}
