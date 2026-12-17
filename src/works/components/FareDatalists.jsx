// 交通費・補足の入力欄の候補（そのスタッフの過去の入力。lib/fare.js の usePastFares）
//   金額は list="<id>-fees"、補足は list="<id>-notes" の欄で使う
export default function FareDatalists({ id, past }) {
  return (
    <>
      <datalist id={`${id}-fees`}>
        {past.fees.map((v) => <option key={v} value={v} />)}
      </datalist>
      <datalist id={`${id}-notes`}>
        {past.notes.map((v) => <option key={v} value={v} />)}
      </datalist>
    </>
  )
}
