import { useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

// 画面へ移るときに渡された指示（location.state の key）を1回だけ受け取るフック（2026-12-23）。
// 機能検索（components/FeatureSearch.jsx・lib/featureIndex.js）から「廃棄物の年度集計」
// 「備品を出庫」のように、画面を開いたうえでタブを切り替える・入力を開くために使う。
// 受け取ったら state を消す（戻る・再読み込みでもう一度開かないように）。
// 同じ画面にいるまま検索から同じ指示が来ても動くよう、location.key（移動のたびに変わる）で見る。
export default function useNavStateAction(key, onValue, ready = true) {
  const location = useLocation()
  const navigate = useNavigate()
  const handler = useRef(onValue)
  handler.current = onValue
  const value = location.state?.[key]

  useEffect(() => {
    if (value == null || !ready) return
    const { [key]: _omit, ...rest } = location.state || {}
    navigate(`${location.pathname}${location.search}`, {
      replace: true,
      state: Object.keys(rest).length ? rest : null,
    })
    handler.current(value)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 移動のたびに1回だけ見る（上の説明）
  }, [location.key, ready])
}
