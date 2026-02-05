import AddQuestion from "./AddQuestion";
import QuestionList from "./QuestionList";

export default function App() {
  return (
    <div style={{ padding: 20 }}>
      <h1>Math Exam Portal (Prototype)</h1>
      <AddQuestion />
      <hr />
      <QuestionList />
    </div>
  );
}
